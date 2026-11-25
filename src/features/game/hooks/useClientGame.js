import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../../shared/config/firebase";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  getDoc,
  increment,
} from "firebase/firestore";
import {
  safeUpdateDoc,
  getTimestampMs,
} from "../../../shared/utils/firebaseUtils";
import { useAuth } from "../../auth/context/AuthContext";
import { toast } from "sonner";
import {
  canSubmitAnswer,
  canJoinGame,
  canWriteGeneral,
  acquireTabLock,
} from "../../../shared/utils/clientRateLimiter";
import { getQuizizzAvatarFromSeed } from "../../../shared/components/avatar/quizizzAvatarConstants";
import {
  playLaserShot,
  playBossHit,
  playBossWrong,
  playDragonRoar,
} from "../utils/bossAudio";
import {
  MAX_PENALTY_SECONDS,
  SUCCESS_PHRASES,
  SUCCESS_EMOJIS,
  MOTIVATIONAL_PHRASES,
  MOTIVATIONAL_EMOJIS,
  formatTime,
  formatRhythmTime,
  formatAccumulatedTime,
  buildQuestionQueue,
  isServerPenaltyActive,
} from "../utils/clientGameHelpers";

export function useClientGame(pin) {
  const navigate = useNavigate();
  const { user, userRole } = useAuth();

  const [gameState, setGameState] = useState("LOADING");
  const [playerId, setPlayerId] = useState("");
  const [sessionData, setSessionData] = useState(null);

  const [nickname, setNickname] = useState(user ? user.displayName : "");
  const [selectedAvatar, setSelectedAvatar] = useState("🐶");
  const [selectedAvatarConfig, setSelectedAvatarConfig] = useState(() => {
    if (user?.avatarConfig) return user.avatarConfig;
    return getQuizizzAvatarFromSeed(user?.displayName || "player");
  });

  useEffect(() => {
    if (user?.avatarConfig) {
      setSelectedAvatarConfig(user.avatarConfig);
    } else if (user?.displayName) {
      setSelectedAvatarConfig(getQuizizzAvatarFromSeed(user.displayName));
    }
  }, [user]);

  const [selectedOption, setSelectedOption] = useState(null);
  const [wrongOptions, setWrongOptions] = useState([]);
  const [feedbackOverlay, setFeedbackOverlay] = useState(null);
  const [timeSaved, setTimeSaved] = useState(null);
  const isProcessingAnswer = useRef(false);
  const [activeBossAttack, setActiveBossAttack] = useState(null);
  const [bossRepair, setBossRepair] = useState(null);
  const [bossIncomingAttack, setBossIncomingAttack] = useState(null);
  const bossRepairRef = useRef(null);
  useEffect(() => {
    bossRepairRef.current = bossRepair;
  }, [bossRepair]);
  const lastProcessedAttackId = useRef(null);

  const [qTimeLeft, setQTimeLeft] = useState(null);
  const [revealTimeLeft, setRevealTimeLeft] = useState(null);

  const notifyAudio = useRef(null);
  const accelAudio = useRef(null);
  const brakeAudio = useRef(null);

  const [resultTab, setResultTab] = useState("RANKING");
  const [timeLeft, setTimeLeft] = useState(null);
  const [penaltyTimeLeft, setPenaltyTimeLeft] = useState(0);
  const [localPenaltyExpiresAt, setLocalPenaltyExpiresAt] = useState(0);

  // Lobby auto-start countdown timer sync
  useEffect(() => {
    const expiresAt = sessionData?.lobby_timer_expires_at;
    if (!expiresAt || gameState !== "WAITING") {
      setTimeLeft(null);
      return;
    }
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 500);
    return () => clearInterval(interval);
  }, [sessionData?.lobby_timer_expires_at, gameState]);

  // Explicit locking mechanism
  const [isLocked, setIsLocked] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    const lockUntil = parseInt(
      localStorage.getItem(`mathkart_lock_${pin}`) || "0",
      10,
    );
    const delay = Math.max(800, lockUntil - Date.now());
    const t = setTimeout(() => setIsInitialLoad(false), delay);
    return () => clearTimeout(t);
  }, [pin]);

  useEffect(() => {
    let firebaseExpiresAt = 0;
    const me = sessionData?.players?.[playerId];

    if (
      me?.penalty_start_at &&
      me?.penalty_duration_ms &&
      (sessionData?.mode === "RACING" || sessionData?.mode === "TEAM_BLASTER")
    ) {
      const startMs = getTimestampMs(me.penalty_start_at);
      if (startMs) {
        const clockDiff = Math.abs(startMs - Date.now());
        if (clockDiff < 20000) {
          const cappedDuration = Math.min(
            me.penalty_duration_ms,
            MAX_PENALTY_SECONDS * 1000,
          );
          firebaseExpiresAt = startMs + cappedDuration;
        }
      }
    }

    const maxExpiresAt = Math.max(localPenaltyExpiresAt, firebaseExpiresAt);
    const now = Date.now();

    if (maxExpiresAt > now) {
      const updatePenalty = () => {
        const currentNow = Date.now();
        const rawLeft = Math.ceil((maxExpiresAt - currentNow) / 1000);
        const left = Math.max(0, Math.min(rawLeft, MAX_PENALTY_SECONDS));
        if (left > 0) {
          setPenaltyTimeLeft((prev) => (prev !== left ? left : prev));
          setIsLocked(true);
        } else {
          setPenaltyTimeLeft(0);
          isProcessingAnswer.current = false;
          if (!isInitialLoad) {
            setIsLocked(false);
          }
          setFeedbackOverlay((prev) => {
            if (prev?.type === "WRONG") {
              setWrongOptions([]);
              return null;
            }
            return prev;
          });
        }
      };

      updatePenalty();
      const interval = setInterval(updatePenalty, 200);
      return () => clearInterval(interval);
    } else {
      setPenaltyTimeLeft((prev) => (prev !== 0 ? 0 : prev));
      isProcessingAnswer.current = false;
      if (!isInitialLoad) {
        setIsLocked(false);
      }
      setFeedbackOverlay((prev) => {
        if (prev?.type === "WRONG") {
          setWrongOptions([]);
          return null;
        }
        return prev;
      });
    }
  }, [sessionData, playerId, localPenaltyExpiresAt, isInitialLoad]);

  const localRhythmStartRef = useRef(null);

  const playAudio = (ref, src) => {
    try {
      if (!ref.current) ref.current = new Audio(src);
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {});
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  // Countdown timer before game starts
  useEffect(() => {
    let interval;
    if (
      sessionData?.countdown_end &&
      (gameState === "WAITING" || gameState === "READY")
    ) {
      interval = setInterval(() => {
        const end = new Date(sessionData.countdown_end).getTime();
        const now = Date.now();
        const diff = Math.floor((end - now) / 1000);
        setTimeLeft(diff > 0 ? diff : 0);
      }, 1000);
    } else {
      setTimeLeft(null);
    }
    return () => clearInterval(interval);
  }, [sessionData?.countdown_end, gameState]);

  // Timers for RHYTHM mode
  useEffect(() => {
    let interval;
    if (sessionData?.mode === "RHYTHM" && sessionData?.status === "RACING") {
      interval = setInterval(() => {
        const now = Date.now();
        if (
          sessionData.rhythm_phase === "QUESTION_ACTIVE" &&
          sessionData.rhythm_question_start &&
          sessionData.rhythm_question_duration_ms > 0
        ) {
          if (sessionData.rhythm_question_paused) {
            setQTimeLeft(
              Math.floor(
                (sessionData.rhythm_question_remaining_ms || 0) / 1000,
              ),
            );
            setRevealTimeLeft(null);
          } else {
            const start = localRhythmStartRef.current || Date.now();
            const duration = sessionData.rhythm_question_duration_ms;
            const elapsed = Date.now() - start;
            const diff = Math.floor((duration - elapsed) / 1000);
            setQTimeLeft(diff > 0 ? diff : 0);
            setRevealTimeLeft(null);
          }
        } else if (
          sessionData.rhythm_phase === "QUESTION_REVEALED" &&
          sessionData.rhythm_question_revealed_at
        ) {
          const start = new Date(
            sessionData.rhythm_question_revealed_at,
          ).getTime();
          const duration = 10000;
          const end = start + duration;
          const diff = Math.floor((end - now) / 1000);
          setRevealTimeLeft(diff > 0 ? diff : 0);
          setQTimeLeft(null);
        } else {
          setQTimeLeft(null);
          setRevealTimeLeft(null);
        }
      }, 1000);
    } else {
      setQTimeLeft(null);
      setRevealTimeLeft(null);
    }
    return () => clearInterval(interval);
  }, [sessionData, gameState]);

  // Tab lock: evitar múltiples pestañas del mismo estudiante en la misma sala
  const tabLockRef = useRef(null);
  useEffect(() => {
    const lock = acquireTabLock(pin);
    tabLockRef.current = lock;
    if (!lock.acquired) {
      toast.warning(
        "Ya tienes esta sala abierta en otra pestaña. Cierra esta pestaña y usa la otra.",
      );
    }
    return () => lock.release();
  }, [pin]);

  // Ref para evitar escrituras de sync de upgrades repetidas
  const lastUpgradeSyncRef = useRef(null);

  // Session Subscription
  useEffect(() => {
    let localId = user ? user.uid : null;
    try {
      if (!localId) localId = localStorage.getItem(`mathkart_pid_${pin}`);
      if (!localId) {
        localId =
          "guest_" + Date.now() + Math.random().toString(36).substr(2, 5);
        localStorage.setItem(`mathkart_pid_${pin}`, localId);
      }
    } catch {
      if (!localId)
        localId =
          "guest_" + Date.now() + Math.random().toString(36).substr(2, 5);
    }

    setPlayerId(localId);

    const unsubscribe = onSnapshot(doc(db, "sessions", pin), (docSnap) => {
      if (!docSnap.exists()) {
        toast.error("Sala cerrada.");
        navigate("/");
        return;
      }
      const data = docSnap.data();
      setSessionData(data);

      const me = data.players?.[localId];
      if (me) {
        setNickname(me.nickname);
        setSelectedAvatar(me.avatar);
        if (me.avatarConfig) {
          setSelectedAvatarConfig(me.avatarConfig);
        }

        // Sync upgrades if they bought them in the meantime (rate limited)
        if (user && user.equipped_pieces) {
          const userUpgradesStr = JSON.stringify(user.equipped_pieces || {});
          const myUpgradesStr = JSON.stringify(me.equipped_pieces || {});
          if (
            myUpgradesStr !== userUpgradesStr &&
            lastUpgradeSyncRef.current !== userUpgradesStr
          ) {
            lastUpgradeSyncRef.current = userUpgradesStr;
            if (canWriteGeneral(`sync_upgrades_${localId}`)) {
              safeUpdateDoc(doc(db, "sessions", pin), {
                [`players.${localId}.equipped_pieces`]: user.equipped_pieces,
              }).catch((e) => console.error("Error syncing upgrades:", e));
            }
          }
        }

        if (data.status === "CANCELLED") {
          toast.info("El profesor ha cancelado la sala.");
          navigate("/dashboard");
          return;
        }

        if (data.status === "FINISHED") {
          if (data.time_up && !window.hasNotifiedTimeUp) {
            window.hasNotifiedTimeUp = true;
            try {
              if (notifyAudio.current) {
                notifyAudio.current.currentTime = 0;
                notifyAudio.current.play().catch(() => {});
              }
            } catch {
              // ignore
            }
            setTimeout(() => toast.info("¡Tiempo Límite Terminado!"), 100);
          }
          setGameState("FINISHED");
        } else if (data.status === "RACING") {
          if (
            data.mode === "RACING" ||
            data.mode === "BOSS" ||
            data.mode === "TEAM_BLASTER"
          ) {
            setGameState(
              me.racing_finished && data.mode !== "TEAM_BLASTER"
                ? "RACING_FINISHED"
                : "RACING_ANSWERING",
            );
          } else if (data.mode === "DICTADO") {
            if (data.dictado_phase === "WAITING") {
              setGameState("DICTADO_WAITING");
            } else {
              setGameState(
                me.dictado_answered_current
                  ? "DICTADO_WAITING"
                  : "DICTADO_ANSWERING",
              );
            }
          } else {
            if (data.rhythm_phase === "QUESTION_REVEALED") {
              setGameState("RHYTHM_REVEAL");
            } else {
              setGameState(
                me.rhythm_answered_current
                  ? "RHYTHM_WAITING"
                  : "RHYTHM_ANSWERING",
              );
            }
          }
        } else {
          setGameState("WAITING");
        }
      } else {
        setGameState("JOINING");
      }
    });

    return () => unsubscribe();
  }, [pin, navigate, user]);

  // Option reset & Notification
  const myRacingProgress = sessionData?.players?.[playerId]?.racing_progress;
  useEffect(() => {
    setSelectedOption(null);
    setWrongOptions([]);
    setFeedbackOverlay(null);
    setTimeSaved(null);
    if (gameState === "RHYTHM_ANSWERING" || gameState === "RACING_ANSWERING") {
      localRhythmStartRef.current = Date.now();
      try {
        playAudio(notifyAudio, "/sounds/notification.mp3");
        if (
          "Notification" in window &&
          Notification.permission === "granted" &&
          document.hidden
        ) {
          new Notification("¡Nueva pregunta!", {
            body: "El profesor ha lanzado una nueva pregunta. ¡Vuelve al juego!",
            icon: "/vite.svg",
          });
        }
      } catch {
        // ignore
      }
    }
  }, [
    sessionData?.rhythm_question_index,
    myRacingProgress,
    gameState,
    playerId,
  ]);

  // Boss Attack Effects
  useEffect(() => {
    const attack = sessionData?.boss_attack;
    if (!attack || !attack.id) return;

    if (attack.id !== lastProcessedAttackId.current) {
      lastProcessedAttackId.current = attack.id;
      let duration = 5;
      if (attack.type === "ICE") duration = 7;
      if (attack.type === "EARTHQUAKE") duration = 3;
      setActiveBossAttack({ type: attack.type, durationLeft: duration });

      if (attack.type === "ICE") playAudio(accelAudio, "/sounds/freeze.webm");
      else if (attack.type === "EARTHQUAKE")
        playAudio(brakeAudio, "/sounds/shield_break.webm");
      else if (attack.type === "FIRE") playDragonRoar();
    }
  }, [sessionData?.boss_attack]);

  useEffect(() => {
    if (!activeBossAttack) return;
    const interval = setInterval(() => {
      setActiveBossAttack((prev) => {
        if (!prev) return null;
        if (prev.durationLeft <= 1) {
          clearInterval(interval);
          return null;
        }
        return { ...prev, durationLeft: prev.durationLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeBossAttack]);

  // Boss Repair Timer for individual BOSS mode
  useEffect(() => {
    if (!bossRepair?.active) return;

    const interval = setInterval(() => {
      const current = bossRepairRef.current;
      if (!current || !current.active) {
        clearInterval(interval);
        return;
      }

      const remainingMs = current.expiresAt - Date.now();
      const secondsLeft = Math.ceil(remainingMs / 1000);

      if (secondsLeft <= 0) {
        clearInterval(interval);
        if (typeof current.onComplete === "function") {
          current.onComplete();
        }
      } else {
        setBossRepair((prev) =>
          prev ? { ...prev, timeLeft: secondsLeft } : null,
        );
      }
    }, 250);

    return () => clearInterval(interval);
  }, [bossRepair?.active]);

  // Boss Repair: restauración de estado desde Firebase (anti-recargas de página)
  const myBossRepair = sessionData?.players?.[playerId]?.boss_repair;
  const sessionMode = sessionData?.mode;
  const sessionPlayers = sessionData?.players;
  useEffect(() => {
    if (sessionMode !== "BOSS") return;
    const me = sessionPlayers?.[playerId];
    const repair = me?.boss_repair;
    if (!repair?.active || !repair?.expires_at) return;

    // Si ya tenemos bossRepair activo en memoria, no interferir
    if (bossRepairRef.current?.active) return;

    const remainingMs = repair.expires_at - Date.now();
    const secondsLeft = Math.ceil(remainingMs / 1000);

    if (secondsLeft > 0) {
      setIsLocked(true);
      const currentQueue = me.question_queue || [];
      const failedQ = currentQueue[0];
      const nextQueue =
        currentQueue.length > 1
          ? [...currentQueue.slice(1), failedQ]
          : [failedQ];

      setBossRepair({
        active: true,
        type: repair.type,
        timeLeft: secondsLeft,
        totalDuration: repair.duration,
        expiresAt: repair.expires_at,
        title:
          repair.type === "FIRE"
            ? "¡Llamarada de Fuego!"
            : repair.type === "ICE"
              ? "¡Congelación Glacial!"
              : "¡Terremoto Terrenal!",
        desc:
          repair.type === "FIRE"
            ? "El Jefe ha lanzado bolas de fuego. Reparando kart..."
            : repair.type === "ICE"
              ? "El Jefe ha congelado tus ruedas. Descongelando sistemas..."
              : "Sacudida sísmica continua. Calibrando suspensión...",
        onComplete: async () => {
          try {
            await safeUpdateDoc(doc(db, "sessions", pin), {
              [`players.${playerId}.question_queue`]: nextQueue,
              [`players.${playerId}.boss_repair`]: null,
              [`players.${playerId}.racing_question_started_at`]:
                serverTimestamp(),
            });
          } catch (e) {
            console.error("Error clearing repair from Firebase:", e);
          }
          setWrongOptions([]);
          setFeedbackOverlay(null);
          setBossRepair(null);
          isProcessingAnswer.current = false;
          setIsLocked(false);
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sessionMode and sessionPlayers are intentionally excluded to avoid re-triggering repair loop
  }, [myBossRepair, pin, playerId]);

  // RPG Points distribution
  useEffect(() => {
    const checkAndAwardRPG = async () => {
      if (
        (gameState === "FINISHED" || gameState === "RACING_FINISHED") &&
        user &&
        userRole === "STUDENT"
      ) {
        const me = sessionData?.players?.[playerId];
        if (me && !me.rpg_awarded) {
          try {
            await safeUpdateDoc(doc(db, "sessions", pin), {
              [`players.${playerId}.rpg_awarded`]: true,
            });
            const points = {
              inteligencia: Math.floor(Math.random() * 5) + 1,
              velocidad: Math.floor(Math.random() * 5) + 1,
              precision: Math.floor(Math.random() * 5) + 1,
              suerte: Math.floor(Math.random() * 5) + 1,
              fuerza: Math.floor(Math.random() * 5) + 1,
            };
            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              const userData = userSnap.data();
              const currentStats = userData.rpg_stats || {
                inteligencia: 0,
                velocidad: 0,
                precision: 0,
                suerte: 0,
                fuerza: 0,
              };
              const currentMonedas = userData.monedas || 0;
              const earnedMonedas = Math.floor(Math.random() * 50) + 20;

              const newStats = {
                inteligencia: currentStats.inteligencia + points.inteligencia,
                velocidad: currentStats.velocidad + points.velocidad,
                precision: currentStats.precision + points.precision,
                suerte: currentStats.suerte + points.suerte,
                fuerza: currentStats.fuerza + points.fuerza,
              };
              await safeUpdateDoc(userRef, {
                rpg_stats: newStats,
                monedas: currentMonedas + earnedMonedas,
              });
              const localUserStr = localStorage.getItem("mathkart_logged_user");
              if (localUserStr) {
                const localUser = JSON.parse(localUserStr);
                localUser.rpg_stats = newStats;
                localUser.monedas = currentMonedas + earnedMonedas;
                localStorage.setItem(
                  "mathkart_logged_user",
                  JSON.stringify(localUser),
                );
              }
            }
          } catch {
            // ignore
          }
        }
      }
    };
    checkAndAwardRPG();
  }, [gameState, user, userRole, sessionData, playerId, pin]);

  const handleJoinGame = async (
    e,
    overridePlayerId = null,
    overrideUser = null,
  ) => {
    e.preventDefault();
    const cleanNick = nickname.trim().toUpperCase();
    if (!cleanNick) return;

    const targetPid = overridePlayerId || playerId;
    if (!canJoinGame(targetPid)) {
      console.warn("[RateLimiter] Join bloqueado por rate limit");
      return;
    }

    const targetPlayerId = overridePlayerId || playerId;
    const targetUser = overrideUser || user;

    if (sessionData?.banned_names?.includes(cleanNick)) {
      toast.error(
        "Este nombre ha sido vetado de esta sesión por el profesor. Debes elegir otro nombre.",
      );
      return;
    }

    const isNameTaken = Object.entries(sessionData?.players || {}).some(
      ([key, p]) => p.nickname === cleanNick && key !== targetPlayerId,
    );

    if (isNameTaken) {
      toast.warning("Este nombre ya está en uso en esta partida.");
      return;
    }

    try {
      const existingPlayer = sessionData?.players?.[targetPlayerId];
      let playerData;

      if (existingPlayer) {
        playerData = {
          ...existingPlayer,
          avatar: selectedAvatar,
          equipped_pieces: targetUser?.equipped_pieces || {},
          avatarConfig:
            selectedAvatarConfig ||
            targetUser?.avatarConfig ||
            getQuizizzAvatarFromSeed(cleanNick),
        };
      } else {
        let penaltyAttempts = 0;
        let penaltyTime = 0;
        let defaultAnswers = [];
        let answeredCurrent = false;

        if (
          sessionData?.status === "RACING" &&
          sessionData?.mode === "RHYTHM"
        ) {
          const qIndex = sessionData.rhythm_question_index || 0;
          const isRevealed = sessionData.rhythm_phase === "QUESTION_REVEALED";
          const missedCount = isRevealed ? qIndex + 1 : qIndex;

          if (missedCount > 0) {
            penaltyAttempts = missedCount * 4;
            for (let i = 0; i < missedCount; i++) {
              defaultAnswers.push({
                questionIndex: i,
                selectedOption: null,
                correct: false,
                missed: true,
              });
            }
          }
          answeredCurrent = isRevealed;
        }

        let racingStartedAt = null;
        if (
          sessionData?.status === "RACING" &&
          (sessionData?.mode === "RACING" ||
            sessionData?.mode === "BOSS" ||
            sessionData?.mode === "BOSS_RHYTHM" ||
            sessionData?.mode === "TEAM_BLASTER")
        ) {
          racingStartedAt = sessionData?.started_at
            ? new Date(sessionData.started_at)
            : serverTimestamp();
        }

        let assignedTeam = null;
        if (sessionData?.mode === "TEAM_BLASTER") {
          const playersEntries = Object.entries(sessionData?.players || {});
          let redCount = 0;
          let blueCount = 0;
          playersEntries.forEach(([_, p]) => {
            if (p.is_bot || p.id === "bot_team_blaster") return;
            if (p.team === "BLUE") blueCount++;
            else if (p.team === "RED") redCount++;
          });
          assignedTeam = redCount <= blueCount ? "RED" : "BLUE";
        }

        playerData = {
          nickname: cleanNick,
          avatar: selectedAvatar,
          equipped_pieces: targetUser?.equipped_pieces || {},
          avatarConfig:
            selectedAvatarConfig ||
            targetUser?.avatarConfig ||
            getQuizizzAvatarFromSeed(cleanNick),
          joined_at: new Date().toISOString(),
          team: assignedTeam || "RED",
          uid: targetUser ? targetUser.uid : null,
          rhythm_score: 0,
          rhythm_answers: defaultAnswers,
          rhythm_answered_current: answeredCurrent,
          rhythm_current_attempts: penaltyAttempts,
          rhythm_total_attempts: penaltyAttempts,
          rhythm_total_time: penaltyTime,
          racing_progress: 0,
          racing_total_attempts: 0,
          racing_started_at: racingStartedAt,
          racing_finished: false,
        };
      }

      const updatePayload = { [`players.${targetPlayerId}`]: playerData };
      if (
        targetUser &&
        targetUser.uid &&
        !sessionData?.player_uids?.includes(targetUser.uid)
      ) {
        updatePayload.player_uids = arrayUnion(targetUser.uid);
      }

      await safeUpdateDoc(doc(db, "sessions", pin), updatePayload);
      setNickname(cleanNick);
    } catch {
      // ignore
    }
  };

  const handleRacingAnswer = async (selectedOptionIndex) => {
    if (
      isLocked ||
      isProcessingAnswer.current ||
      penaltyTimeLeft > 0 ||
      activeBossAttack ||
      bossRepair?.active
    )
      return;

    const me = sessionData?.players?.[playerId];
    if (isServerPenaltyActive(me, sessionData?.mode, getTimestampMs)) {
      return;
    }

    // Rate limit: evitar ráfaga de respuestas
    const racingQIdx = me?.racing_attempts_count ?? (me?.racing_progress || 0);
    if (!canSubmitAnswer(playerId, racingQIdx)) return;

    isProcessingAnswer.current = true;
    setIsLocked(true);
    localStorage.setItem(`mathkart_lock_${pin}`, Date.now() + 1500);

    const totalQ = sessionData.quiz_data?.length || 0;
    const isBossMode = sessionData.mode === "BOSS";
    const isTeamBlaster = sessionData.mode === "TEAM_BLASTER";

    const attemptsCount =
      me?.racing_attempts_count ?? (me?.racing_progress || 0);
    const failedQuestions = me?.racing_failed_questions || [];

    // Fila/cola de preguntas del estudiante (si falla una, pasa al final)
    const currentQueue = buildQuestionQueue(
      me?.question_queue,
      me?.racing_progress,
      totalQ,
    );

    const qIndex =
      currentQueue.length > 0 ? currentQueue[0] : me?.racing_progress || 0;

    const question = sessionData?.quiz_data?.[qIndex];
    if (!question) {
      isProcessingAnswer.current = false;
      setIsLocked(false);
      return;
    }

    const isCorrect = selectedOptionIndex === question.correctAnswer;
    const newTotalAttempts = (me?.racing_total_attempts || 0) + 1;

    try {
      if (isCorrect) {
        if (isBossMode || isTeamBlaster) {
          playLaserShot(me?.racing_streak || 0);
          setTimeout(
            () =>
              playBossHit(
                Math.min(4, Math.floor(((me?.racing_streak || 0) + 1) / 2)),
              ),
            300,
          );
        } else {
          playAudio(accelAudio, "/sounds/acelerando.webm");
        }
        setSelectedOption(selectedOptionIndex);
        setFeedbackOverlay({
          type: "CORRECT",
          phrase:
            SUCCESS_PHRASES[Math.floor(Math.random() * SUCCESS_PHRASES.length)],
          emoji:
            SUCCESS_EMOJIS[Math.floor(Math.random() * SUCCESS_EMOJIS.length)],
        });

        const nextProgress = (me.racing_progress || 0) + 1;
        const nextStreak = (me.racing_streak || 0) + 1;
        const newAttemptsCount = attemptsCount + 1;
        const nextQueue = currentQueue.slice(1);
        const isFinished = nextProgress >= totalQ || nextQueue.length === 0;

        setTimeout(async () => {
          await safeUpdateDoc(doc(db, "sessions", pin), {
            [`players.${playerId}.question_queue`]: nextQueue,
            [`players.${playerId}.racing_progress`]: nextProgress,
            [`players.${playerId}.racing_streak`]: nextStreak,
            [`players.${playerId}.racing_attempts_count`]: newAttemptsCount,
            [`players.${playerId}.racing_total_attempts`]: newTotalAttempts,
            [`players.${playerId}.racing_finished`]: isFinished,
            [`players.${playerId}.racing_finished_at`]: isFinished
              ? serverTimestamp()
              : null,
            [`players.${playerId}.racing_last_correct_at`]: serverTimestamp(),
            [`players.${playerId}.racing_question_started_at`]:
              serverTimestamp(),
            [`players.${playerId}.penalty_errors`]: 0,
          });
          setWrongOptions([]);
          setSelectedOption(null);
          setFeedbackOverlay(null);
          isProcessingAnswer.current = false;
          setIsLocked(false);
        }, 1500);
      } else {
        if (isBossMode) {
          const myProgress = me?.racing_progress || 0;
          const bossMaxHp = totalQ;
          const bossCurrentHp = Math.max(0, bossMaxHp - myProgress);
          const bossHpPercent =
            totalQ > 0 ? (bossCurrentHp / bossMaxHp) * 100 : 0;

          setWrongOptions((prev) => [...prev, selectedOptionIndex]);

          const newAttemptsCount = attemptsCount + 1;
          const newFailedQuestions = [...failedQuestions, qIndex];
          const newProg = me?.racing_progress || 0;

          const failedQ = currentQueue[0];
          const nextQueue =
            currentQueue.length > 1
              ? [...currentQueue.slice(1), failedQ]
              : [failedQ];

          const advanceAfterRepair = async () => {
            try {
              await safeUpdateDoc(doc(db, "sessions", pin), {
                [`players.${playerId}.question_queue`]: nextQueue,
                [`players.${playerId}.racing_progress`]: newProg,
                [`players.${playerId}.racing_streak`]: 0,
                [`players.${playerId}.boss_repair`]: null,
                [`players.${playerId}.racing_attempts_count`]: newAttemptsCount,
                [`players.${playerId}.racing_failed_questions`]:
                  newFailedQuestions,
                [`players.${playerId}.racing_total_attempts`]: newTotalAttempts,
                [`players.${playerId}.racing_question_started_at`]:
                  serverTimestamp(),
              });
            } catch (e) {
              console.error("Error advancing question queue after repair:", e);
            }
            setWrongOptions([]);
            setFeedbackOverlay(null);
            setBossRepair(null);
            isProcessingAnswer.current = false;
            setIsLocked(false);
          };

          let repairConfig = null;
          if (bossHpPercent > 75) {
            repairConfig = {
              type: "FIRE",
              duration: 5,
              title: "¡Llamarada de Fuego!",
              desc: "El Jefe ha lanzado bolas de fuego. Reparando kart...",
            };
          } else if (bossHpPercent >= 50) {
            repairConfig = {
              type: "ICE",
              duration: 7,
              title: "¡Congelación Glacial!",
              desc: "El Jefe ha congelado tus ruedas. Descongelando sistemas...",
            };
          } else if (bossHpPercent >= 25) {
            repairConfig = {
              type: "EARTHQUAKE",
              duration: 9,
              title: "¡Terremoto Terrenal!",
              desc: "Sacudida sísmica continua. Calibrando suspensión...",
            };
          }

          if (repairConfig) {
            // Activar proyectil del jefe primero (la bala vuela hacia el estudiante)
            // La penalización y el efecto visual iniciarán ÚNICAMENTE cuando la bala impacte
            let hitTriggered = false;
            const onHitCallback = () => {
              if (hitTriggered) return;
              hitTriggered = true;

              const expiresAt = Date.now() + repairConfig.duration * 1000;

              // 1. Guardar inmediatamente en Firebase Firestore tras impacto
              safeUpdateDoc(doc(db, "sessions", pin), {
                [`players.${playerId}.boss_repair`]: {
                  active: true,
                  type: repairConfig.type,
                  duration: repairConfig.duration,
                  expires_at: expiresAt,
                },
                [`players.${playerId}.racing_streak`]: 0,
                [`players.${playerId}.racing_attempts_count`]: newAttemptsCount,
                [`players.${playerId}.racing_failed_questions`]:
                  newFailedQuestions,
                [`players.${playerId}.racing_total_attempts`]: newTotalAttempts,
              }).catch((err) =>
                console.error("Error setting boss_repair in Firebase:", err),
              );

              // 2. Iniciar el conteo de penalización de 5s/7s/9s
              setBossRepair({
                active: true,
                type: repairConfig.type,
                timeLeft: repairConfig.duration,
                totalDuration: repairConfig.duration,
                expiresAt,
                title: repairConfig.title,
                desc: repairConfig.desc,
                onComplete: advanceAfterRepair,
              });

              setBossIncomingAttack(null);
            };

            setBossIncomingAttack({
              id: Date.now(),
              type: repairConfig.type,
              onHit: onHitCallback,
            });

            // Fallback de seguridad (1.4s) si el canvas no dispara onHit
            setTimeout(() => {
              onHitCallback();
            }, 1400);
          } else {
            // MENOS DE 25%: JEFE CANSADO, YA NO ATACA
            playBossWrong();
            setFeedbackOverlay({
              type: "WRONG_TIRED",
              emoji: "😫",
              title: "¡Respuesta Incorrecta!",
              desc: "El Jefe tiene menos del 25% de vida y está demasiado cansado para atacar.",
            });
            setTimeout(() => {
              advanceAfterRepair();
            }, 1500);
          }
          return;
        }

        playAudio(brakeAudio, "/sounds/frenada.webm");
        setWrongOptions((prev) => [...prev, selectedOptionIndex]);

        const newAttemptsCount = attemptsCount + 1;
        const newFailedQuestions = [...failedQuestions, qIndex];
        const newProg = me.racing_progress || 0;

        // Mover la pregunta fallada al final de la fila para darle otra oportunidad
        const failedQ = currentQueue[0];
        const nextQueue =
          currentQueue.length > 1
            ? [...currentQueue.slice(1), failedQ]
            : [failedQ];

        const currentErrors = me.penalty_errors || 0;
        const newErrors = currentErrors + 1;
        // Tope de seguridad de penalización: máximo 8 segundos
        const penaltyDuration = Math.min(
          newErrors * 1000,
          MAX_PENALTY_SECONDS * 1000,
        );
        const penaltySeconds = Math.ceil(penaltyDuration / 1000);

        // Set BOTH states synchronously in the same render cycle — no gap
        setPenaltyTimeLeft(penaltySeconds);
        setFeedbackOverlay({ type: "WRONG", emoji: "💥" });
        setLocalPenaltyExpiresAt(Date.now() + penaltyDuration);

        const updateData = {
          [`players.${playerId}.question_queue`]: nextQueue,
          [`players.${playerId}.racing_progress`]: newProg,
          [`players.${playerId}.racing_streak`]: 0,
          [`players.${playerId}.racing_attempts_count`]: newAttemptsCount,
          [`players.${playerId}.racing_failed_questions`]: newFailedQuestions,
          [`players.${playerId}.racing_total_attempts`]: newTotalAttempts,
          [`players.${playerId}.racing_question_started_at`]: serverTimestamp(),
          [`players.${playerId}.penalty_errors`]: newErrors,
          [`players.${playerId}.penalty_start_at`]: serverTimestamp(),
          [`players.${playerId}.penalty_duration_ms`]: penaltyDuration,
        };

        safeUpdateDoc(doc(db, "sessions", pin), updateData).catch((e) => {
          console.error("Error updating penalty:", e);
        });
      }
    } catch (e) {
      console.error("Error en handleRacingAnswer:", e);
      isProcessingAnswer.current = false;
      setIsLocked(false);
    }
  };

  const handleRhythmAnswer = async (selectedOptionIndex) => {
    if (isLocked || isProcessingAnswer.current) return;

    // Rate limit: evitar ráfaga de respuestas en modo rítmico
    const rhythmQIdx = sessionData?.rhythm_question_index || 0;
    if (!canSubmitAnswer(playerId, `rhythm_${rhythmQIdx}`)) return;

    isProcessingAnswer.current = true;
    setIsLocked(true);
    localStorage.setItem(`mathkart_lock_${pin}`, Date.now() + 1500);

    const qIndex = sessionData?.rhythm_question_index || 0;
    const question = sessionData?.quiz_data?.[qIndex];
    if (!question) {
      isProcessingAnswer.current = false;
      setIsLocked(false);
      return;
    }
    const isCorrect = selectedOptionIndex === question.correctAnswer;
    const me = sessionData?.players?.[playerId];
    const prevAnswers = me?.rhythm_answers || [];
    const newAnswers = [
      ...prevAnswers,
      {
        questionIndex: qIndex,
        selectedOption: selectedOptionIndex,
        correct: isCorrect,
      },
    ];
    const currentAttempts = (me?.rhythm_current_attempts || 0) + 1;
    const newTotalAttempts = (me?.rhythm_total_attempts || 0) + 1;

    try {
      const isBossRhythm = sessionData?.mode === "BOSS_RHYTHM";
      if (isCorrect) {
        if (isBossRhythm) {
          playLaserShot(me?.racing_streak || 0);
          setTimeout(
            () =>
              playBossHit(
                Math.min(4, Math.floor(((me?.racing_streak || 0) + 1) / 2)),
              ),
            300,
          );
        } else {
          playAudio(accelAudio, "/sounds/acelerando.webm");
        }
        setSelectedOption(selectedOptionIndex);
        setFeedbackOverlay({
          type: "CORRECT",
          phrase:
            SUCCESS_PHRASES[Math.floor(Math.random() * SUCCESS_PHRASES.length)],
          emoji:
            SUCCESS_EMOJIS[Math.floor(Math.random() * SUCCESS_EMOJIS.length)],
        });
        setTimeSaved(qTimeLeft);
        const nextStreak = (me?.racing_streak || 0) + 1;

        const qStartMs = sessionData?.rhythm_question_start?.toMillis
          ? sessionData.rhythm_question_start.toMillis()
          : sessionData?.rhythm_question_start?.seconds
            ? sessionData.rhythm_question_start.seconds * 1000
            : sessionData?.rhythm_question_start_local
              ? new Date(sessionData.rhythm_question_start_local).getTime()
              : Date.now();
        const timeToCorrectMs = Math.max(100, Date.now() - qStartMs);

        const updates = {
          [`players.${playerId}.racing_streak`]: nextStreak,
          [`players.${playerId}.rhythm_answers`]: newAnswers,
          [`players.${playerId}.rhythm_answered_current`]: true,
          [`players.${playerId}.rhythm_current_attempts`]: currentAttempts,
          [`players.${playerId}.rhythm_total_attempts`]: newTotalAttempts,
          [`players.${playerId}.rhythm_total_time`]: increment(timeToCorrectMs),
          [`players.${playerId}.rhythm_last_correct_timestamp`]:
            serverTimestamp(),
        };
        if (isBossRhythm) {
          updates[`players.${playerId}.racing_progress`] =
            (me?.racing_progress || 0) + 1;
        }
        await safeUpdateDoc(doc(db, "sessions", pin), updates);
        setTimeout(() => {
          setFeedbackOverlay(null);
          isProcessingAnswer.current = false;
          setIsLocked(false);
        }, 1500);
      } else {
        playAudio(brakeAudio, "/sounds/frenada.webm");
        setWrongOptions((prev) => [...prev, selectedOptionIndex]);
        setFeedbackOverlay({
          type: "WRONG",
          phrase:
            MOTIVATIONAL_PHRASES[
              Math.floor(Math.random() * MOTIVATIONAL_PHRASES.length)
            ],
          emoji:
            MOTIVATIONAL_EMOJIS[
              Math.floor(Math.random() * MOTIVATIONAL_EMOJIS.length)
            ],
        });
        await safeUpdateDoc(doc(db, "sessions", pin), {
          [`players.${playerId}.racing_streak`]: 0,
          [`players.${playerId}.rhythm_answers`]: newAnswers,
          [`players.${playerId}.rhythm_current_attempts`]: currentAttempts,
          [`players.${playerId}.rhythm_total_attempts`]: newTotalAttempts,
        });
        setTimeout(() => {
          setWrongOptions([]);
          setFeedbackOverlay(null);
          isProcessingAnswer.current = false;
          setIsLocked(false);
        }, 1500);
      }
    } catch (e) {
      console.error("Error en handleRhythmAnswer:", e);
      isProcessingAnswer.current = false;
      setIsLocked(false);
    }
  };

  const handleDictadoSubmit = async (textAnswer) => {
    if (isLocked || isProcessingAnswer.current) return;
    if (!textAnswer || !textAnswer.trim()) return;

    isProcessingAnswer.current = true;
    setIsLocked(true);
    localStorage.setItem(`mathkart_lock_${pin}`, Date.now() + 1500);

    try {
      await safeUpdateDoc(doc(db, "sessions", pin), {
        [`players.${playerId}.dictado_answered_current`]: true,
        [`players.${playerId}.dictado_current_answer`]: textAnswer.trim(),
      });
      setTimeout(() => {
        isProcessingAnswer.current = false;
        setIsLocked(false);
      }, 500);
    } catch {
      isProcessingAnswer.current = false;
      setIsLocked(false);
    }
  };

  const isPenaltyActive = penaltyTimeLeft > 0;

  return {
    gameState,
    setGameState,
    playerId,
    sessionData,
    nickname,
    setNickname,
    selectedAvatar,
    setSelectedAvatar,
    selectedAvatarConfig,
    setSelectedAvatarConfig,
    selectedOption,
    wrongOptions,
    feedbackOverlay,
    timeSaved,
    activeBossAttack,
    bossRepair,
    bossIncomingAttack,
    setBossRepair,
    qTimeLeft,
    revealTimeLeft,
    resultTab,
    setResultTab,
    timeLeft,
    penaltyTimeLeft,
    isPenaltyActive,
    isLocked,
    handleJoinGame,
    handleRacingAnswer,
    handleRhythmAnswer,
    handleDictadoSubmit,
    formatTime,
    formatRhythmTime,
    formatAccumulatedTime,
    user,
    navigate,
  };
}
