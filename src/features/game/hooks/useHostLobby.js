import { useEffect, useState, useRef, useCallback } from "react";
import {
  doc,
  onSnapshot,
  deleteField,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "../../../shared/config/firebase";
import {
  safeUpdateDoc,
  getTimestampMs,
} from "../../../shared/utils/firebaseUtils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { toast } from "sonner";

export function useHostLobby(sessionId) {
  const navigate = useNavigate();
  const { user, userRole } = useAuth();
  const [sessionData, setSessionData] = useState(null);
  const [players, setPlayers] = useState([]);
  const [view, setView] = useState("LOBBY");
  const [sortMode, setSortMode] = useState("DEFAULT");

  const [qTimerMins, setQTimerMins] = useState(10);
  const [qTimerSecs, setQTimerSecs] = useState(0);
  const [autoAdvanceReveal, setAutoAdvanceReveal] = useState(true);

  const [lobbyStartTimerMins, setLobbyStartTimerMins] = useState(0);
  const [lobbyStartTimerSecs, setLobbyStartTimerSecs] = useState(0);
  const [isLobbyTimerRunning, setIsLobbyTimerRunning] = useState(false);
  const [lobbyTimeLeft, setLobbyTimeLeft] = useState(null);

  const [qTimeLeft, setQTimeLeft] = useState(null);
  const [revealTimeLeft, setRevealTimeLeft] = useState(null);

  const [activeBoosts, setActiveBoosts] = useState({});
  const [hostBossAttack, setHostBossAttack] = useState(null);
  const triggeredBossAttacksRef = useRef(new Set());
  const playerProgressRef = useRef({});
  const hasCheckedAccess = useRef(false);
  const hasWrittenFinished = useRef(false);
  const docNotFoundCount = useRef(0);
  const isRevealingRef = useRef(false);
  const isAdvancingRef = useRef(false);

  const [showManageStudents, setShowManageStudents] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");

  useEffect(() => {
    if (!players || players.length === 0) return;
    players.forEach((p) => {
      const prev = playerProgressRef.current[p.id];
      const newProgress = p.racing_progress || 0;
      if (prev !== undefined && newProgress > prev) {
        setActiveBoosts((prevBoosts) => ({ ...prevBoosts, [p.id]: true }));
        setTimeout(() => {
          setActiveBoosts((prevBoosts) => ({ ...prevBoosts, [p.id]: false }));
        }, 2000);
      }
      playerProgressRef.current[p.id] = newProgress;
    });
  }, [players]);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!newStudentName.trim() || !sessionData?.group_id) return;
    try {
      const studentName = newStudentName.trim();
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        group_students: arrayUnion(studentName),
      });
      await safeUpdateDoc(doc(db, "groups", sessionData.group_id), {
        students: arrayUnion(studentName),
      });
      setNewStudentName("");
    } catch (err) {
      console.error(err);
      toast.error("Error al añadir estudiante.");
    }
  };

  const handleRemoveStudent = async (studentName) => {
    if (!confirm(`¿Eliminar permanentemente a "${studentName}" de este grupo?`))
      return;
    try {
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        group_students: arrayRemove(studentName),
      });
      if (sessionData?.group_id) {
        await safeUpdateDoc(doc(db, "groups", sessionData.group_id), {
          students: arrayRemove(studentName),
        });
      }
      const playerToKick = players.find(
        (p) => p.nickname === studentName.toUpperCase(),
      );
      if (playerToKick) {
        await handleKickPlayer(playerToKick.id, playerToKick.nickname);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error al eliminar estudiante.");
    }
  };

  const handleKickPlayer = useCallback(
    async (playerId, playerNickname) => {
      if (
        !confirm(`¿Estás seguro de eliminar a ${playerNickname} de la carrera?`)
      )
        return;
      try {
        await safeUpdateDoc(doc(db, "sessions", sessionId), {
          [`players.${playerId}`]: deleteField(),
        });
      } catch (e) {
        console.error("Error al expulsar:", e);
      }
    },
    [sessionId],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps -- wrapped/excluded to avoid restarting lobby timer on every render
  const handleStartGame = async () => {
    if (
      user &&
      sessionData?.host_id &&
      user.uid !== sessionData.host_id &&
      userRole !== "SUPER_ADMIN"
    ) {
      toast.error("No tienes permiso para iniciar la partida.");
      return;
    }

    const qDurationMs = (qTimerMins * 60 + qTimerSecs) * 1000;
    const updates = {
      status: "RACING",
      started_at: new Date().toISOString(),
      lobby_timer_expires_at: null,
      lobby_timer_total_seconds: null,
    };

    if (sessionData?.mode === "RHYTHM" || sessionData?.mode === "BOSS_RHYTHM") {
      updates.rhythm_phase = "QUESTION_ACTIVE";
      updates.rhythm_question_index = 0;
      updates.rhythm_question_start = serverTimestamp();
      updates.rhythm_question_start_local = new Date().toISOString();
      updates.rhythm_question_duration_ms = qDurationMs;
      updates.auto_advance_reveal = autoAdvanceReveal;
    }

    if (sessionData?.mode === "BOSS_RHYTHM") {
      players.forEach((p) => {
        updates[`players.${p.id}.racing_progress`] = 0;
        updates[`players.${p.id}.racing_streak`] = 0;
        updates[`players.${p.id}.rhythm_total_attempts`] = 0;
        updates[`players.${p.id}.rhythm_total_time`] = 0;
        updates[`players.${p.id}.rhythm_answered_current`] = false;
        updates[`players.${p.id}.racing_started_at`] = serverTimestamp();
      });
    }

    if (sessionData?.mode === "DICTADO") {
      updates.dictado_phase = "ANSWERING";
      updates.dictado_question_index = 0;
    }

    if (sessionData?.mode === "RACING" || sessionData?.mode === "BOSS") {
      updates.racing_duration_ms = qDurationMs;
      const totalQ = sessionData?.quiz_data?.length || 10;
      const initialQueue = Array.from({ length: totalQ }, (_, i) => i);
      players.forEach((p) => {
        updates[`players.${p.id}.racing_started_at`] = serverTimestamp();
        updates[`players.${p.id}.racing_question_started_at`] =
          serverTimestamp();
        updates[`players.${p.id}.question_queue`] = initialQueue;
      });
    }

    if (sessionData?.mode === "BOSS" || sessionData?.mode === "BOSS_RHYTHM") {
      triggeredBossAttacksRef.current = new Set();
      updates.boss_attacks_triggered = {
        FIRE: false,
        ICE: false,
        EARTHQUAKE: false,
      };
    }

    if (sessionData?.mode === "TEAM_BLASTER") {
      updates.racing_duration_ms = qDurationMs;
      const totalQ = sessionData?.quiz_data?.length || 10;
      const baseHpPerTeam = Math.max(
        10,
        Math.ceil(totalQ * Math.max(1, Math.floor(players.length / 2))),
      );
      updates["teams.RED.hp"] = baseHpPerTeam;
      updates["teams.RED.maxHp"] = baseHpPerTeam;
      updates["teams.RED.score"] = 0;
      updates["teams.BLUE.hp"] = baseHpPerTeam;
      updates["teams.BLUE.maxHp"] = baseHpPerTeam;
      updates["teams.BLUE.score"] = 0;

      players.forEach((p, idx) => {
        updates[`players.${p.id}.racing_started_at`] = serverTimestamp();
        updates[`players.${p.id}.racing_question_started_at`] =
          serverTimestamp();
        updates[`players.${p.id}.racing_progress`] = 0;
        updates[`players.${p.id}.racing_streak`] = 0;
        updates[`players.${p.id}.question_queue`] = Array.from(
          { length: totalQ },
          (_, i) => i,
        );
        const assignedTeam = idx % 2 === 0 ? "RED" : "BLUE";
        updates[`players.${p.id}.team`] = assignedTeam;
      });
    }

    await safeUpdateDoc(doc(db, "sessions", sessionId), updates);
  };

  const handleCancelGame = async () => {
    if (
      confirm(
        "¿Estás seguro de cancelar la sala completamente sin guardar resultados?",
      )
    ) {
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        status: "CANCELLED",
      });
    }
  };

  const handleFinishRhythm = async () => {
    isAdvancingRef.current = false;
    isRevealingRef.current = false;
    await safeUpdateDoc(doc(db, "sessions", sessionId), { status: "FINISHED" });
  };

  const handleNextQuestion = async () => {
    if (isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    try {
      const nextIndex = (sessionData.rhythm_question_index || 0) + 1;
      const playerResets = {};
      players.forEach((p) => {
        playerResets[`players.${p.id}.rhythm_answered_current`] = false;
      });
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        rhythm_question_index: nextIndex,
        rhythm_phase: "QUESTION_ACTIVE",
        rhythm_question_start: serverTimestamp(),
        rhythm_question_start_local: new Date().toISOString(),
        ...playerResets,
      });
    } catch (e) {
      console.error("Error en handleNextQuestion:", e);
    } finally {
      setTimeout(() => {
        isAdvancingRef.current = false;
        isRevealingRef.current = false;
      }, 1000);
    }
  };

  const handleDictadoNextQuestion = async () => {
    const nextIndex = (sessionData.dictado_question_index || 0) + 1;
    const playerResets = {};
    players.forEach((p) => {
      playerResets[`players.${p.id}.dictado_answered_current`] = false;
      playerResets[`players.${p.id}.dictado_current_answer`] = "";
      playerResets[`players.${p.id}.dictado_current_graded`] = false;
      playerResets[`players.${p.id}.dictado_current_score`] = 0;
    });
    await safeUpdateDoc(doc(db, "sessions", sessionId), {
      dictado_question_index: nextIndex,
      dictado_phase: "ANSWERING",
      ...playerResets,
    });
  };

  const handleDictadoGradeStudent = async (playerId, score, textAnswer) => {
    const updates = {};
    updates[`players.${playerId}.dictado_current_graded`] = true;
    updates[`players.${playerId}.dictado_current_score`] = score;
    updates[`players.${playerId}.dictado_total_score`] = increment(score);
    // Guarda en el historial si es necesario
    updates[`players.${playerId}.dictado_answers`] = arrayUnion({
      questionIndex: sessionData.dictado_question_index || 0,
      answer: textAnswer,
      score: score,
    });

    await safeUpdateDoc(doc(db, "sessions", sessionId), updates);
  };

  const handleDictadoEndQuestion = async () => {
    await safeUpdateDoc(doc(db, "sessions", sessionId), {
      dictado_phase: "WAITING",
    });
  };

  const handleDictadoFinish = async () => {
    await safeUpdateDoc(doc(db, "sessions", sessionId), { status: "FINISHED" });
  };

  const handleRevealQuestion = async () => {
    if (isRevealingRef.current) return;
    if (sessionData?.rhythm_phase !== "QUESTION_ACTIVE") return;
    isRevealingRef.current = true;

    try {
      const updates = {};
      const duration = sessionData?.rhythm_question_duration_ms || 30000;
      const startServer =
        getTimestampMs(sessionData?.rhythm_question_start) || Date.now();

      const isBossRhythm = sessionData?.mode === "BOSS_RHYTHM";
      players.forEach((p) => {
        const answered = p.rhythm_answered_current;
        if (answered && p.rhythm_last_correct_timestamp) {
          if (!isBossRhythm) {
            const answerMs = getTimestampMs(p.rhythm_last_correct_timestamp);
            const diff = answerMs - startServer;
            const timeSaved = Math.max(0, duration - diff);
            updates[`players.${p.id}.rhythm_total_time`] = increment(timeSaved);
          }
          // En Boss Rhythm, el cliente ya sumó el tiempo exacto que le tomó llegar a la respuesta correcta
        } else {
          const currentAttempts = p.rhythm_current_attempts || 0;
          const penaltyAttempts = Math.max(0, 4 - currentAttempts);
          updates[`players.${p.id}.rhythm_total_attempts`] =
            increment(penaltyAttempts);
          if (isBossRhythm) {
            updates[`players.${p.id}.rhythm_total_time`] = increment(duration);
          } else {
            updates[`players.${p.id}.rhythm_total_time`] = increment(0);
          }
        }
        updates[`players.${p.id}.rhythm_current_attempts`] = deleteField();
        updates[`players.${p.id}.rhythm_last_correct_timestamp`] =
          deleteField();
      });

      updates["rhythm_phase"] = "QUESTION_REVEALED";
      updates["rhythm_question_revealed_at"] = new Date().toISOString();

      await safeUpdateDoc(doc(db, "sessions", sessionId), updates);
    } catch (e) {
      console.error("Error en handleRevealQuestion:", e);
    } finally {
      setTimeout(() => {
        isRevealingRef.current = false;
      }, 1500);
    }
  };

  const handleBossAttack = async (type, _currentPlayers = players) => {
    if (!sessionId) return;
    triggeredBossAttacksRef.current.add(type);
    setHostBossAttack(type);
    setTimeout(() => setHostBossAttack(null), 2000);

    if (type === "FIRE") {
      toast.error("🔥 ¡El Dragón lanza Llamarada de Fuego!", {
        duration: 3000,
      });
    } else if (type === "ICE") {
      toast.info("❄️ ¡El Dragón lanza Congelación de Hielo!", {
        duration: 3000,
      });
    } else if (type === "EARTHQUAKE") {
      toast.warning("🪨 ¡El Dragón sacude la pista con un Terremoto!", {
        duration: 3000,
      });
    }

    try {
      const updates = {};
      // EARTHQUAKE: solo efecto visual/sonoro, no retrocede preguntas ni aumenta vida
      // (anteriormente restaba 1 de racing_progress a todos los jugadores)
      updates[`boss_attacks_triggered.${type}`] = true;
      updates.boss_attack = {
        type: type,
        timestamp: Date.now(),
        id: Math.random().toString(36).substr(2, 9),
      };
      await safeUpdateDoc(doc(db, "sessions", sessionId), updates);
    } catch (e) {
      console.error("Error al lanzar ataque del jefe:", e);
    }
  };

  const handleTogglePauseRhythm = async () => {
    if (sessionData.rhythm_question_paused) {
      const pausedAt = getTimestampMs(
        sessionData.rhythm_question_paused_at_local,
      );
      const pauseDuration = Date.now() - pausedAt;
      const newDuration =
        (sessionData.rhythm_question_duration_ms || 0) + pauseDuration;

      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        rhythm_question_paused: false,
        rhythm_question_duration_ms: newDuration,
      });
    } else {
      const remainingMs = qTimeLeft !== null ? qTimeLeft * 1000 : 0;
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        rhythm_question_paused: true,
        rhythm_question_paused_at_local: new Date().toISOString(),
        rhythm_question_remaining_ms: remainingMs,
      });
    }
  };

  useEffect(() => {
    let interval;
    if (view === "LOBBY") {
      const expiresAt = sessionData?.lobby_timer_expires_at;
      if (expiresAt) {
        setIsLobbyTimerRunning(true);
        const check = () => {
          const rem = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
          setLobbyTimeLeft(rem);
          if (rem <= 0) {
            clearInterval(interval);
            handleStartGame();
          }
        };
        check();
        interval = setInterval(check, 1000);
      } else {
        setIsLobbyTimerRunning(false);
        setLobbyTimeLeft(null);
      }
    }
    return () => clearInterval(interval);
  }, [view, sessionData?.lobby_timer_expires_at, handleStartGame]);

  const handleStartLobbyTimer = async () => {
    const totalSeconds =
      (lobbyStartTimerMins || 0) * 60 + (lobbyStartTimerSecs || 0);
    if (totalSeconds > 0) {
      setLobbyTimeLeft(totalSeconds);
      setIsLobbyTimerRunning(true);
      const expiresAt = Date.now() + totalSeconds * 1000;
      await safeUpdateDoc(doc(db, "sessions", sessionId), {
        lobby_timer_expires_at: expiresAt,
        lobby_timer_total_seconds: totalSeconds,
      });
    }
  };

  const handleCancelLobbyTimer = async () => {
    setIsLobbyTimerRunning(false);
    setLobbyTimeLeft(null);
    await safeUpdateDoc(doc(db, "sessions", sessionId), {
      lobby_timer_expires_at: null,
      lobby_timer_total_seconds: null,
    });
  };

  // Timers Effect
  useEffect(() => {
    let interval;
    if (view === "RACING") {
      interval = setInterval(() => {
        const now = Date.now();
        if (
          sessionData?.mode === "RHYTHM" ||
          sessionData?.mode === "BOSS_RHYTHM"
        ) {
          if (
            sessionData.rhythm_phase === "QUESTION_ACTIVE" &&
            sessionData.rhythm_question_start_local &&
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
              const start = getTimestampMs(
                sessionData.rhythm_question_start_local,
              );
              const duration = sessionData.rhythm_question_duration_ms;
              const end = start + duration;
              const diff = Math.floor((end - now) / 1000);
              if (diff <= 0) {
                setQTimeLeft(0);
                if (
                  !isRevealingRef.current &&
                  sessionData?.rhythm_phase === "QUESTION_ACTIVE"
                ) {
                  handleRevealQuestion();
                }
              } else {
                setQTimeLeft(diff);
              }
              setRevealTimeLeft(null);
            }
          } else if (
            sessionData.rhythm_phase === "QUESTION_REVEALED" &&
            sessionData.rhythm_question_revealed_at
          ) {
            const shouldAutoAdvance = sessionData.auto_advance_reveal !== false;
            if (shouldAutoAdvance) {
              const start = getTimestampMs(
                sessionData.rhythm_question_revealed_at,
              );
              const duration = 10000;
              const end = start + duration;
              const diff = Math.floor((end - now) / 1000);
              if (diff <= 0) {
                setRevealTimeLeft(0);
                if (
                  !isAdvancingRef.current &&
                  sessionData?.rhythm_phase === "QUESTION_REVEALED"
                ) {
                  const totalQ = sessionData.quiz_data?.length || 0;
                  const qIndex = sessionData.rhythm_question_index || 0;
                  if (qIndex >= totalQ - 1) {
                    handleFinishRhythm();
                  } else {
                    handleNextQuestion();
                  }
                }
              } else {
                setRevealTimeLeft(diff);
              }
            } else {
              setRevealTimeLeft(null);
            }
            setQTimeLeft(null);
          } else {
            setTimeout(() => {
              setQTimeLeft(null);
              setRevealTimeLeft(null);
            }, 0);
          }
        } else if (
          sessionData?.mode === "RACING" ||
          sessionData?.mode === "BOSS"
        ) {
          if (sessionData.racing_duration_ms > 0 && sessionData.started_at) {
            const startMs = new Date(sessionData.started_at).getTime();
            const duration = sessionData.racing_duration_ms;
            const diff = Math.floor((startMs + duration - now) / 1000);
            if (diff <= 0) {
              setQTimeLeft(0);
              if (
                sessionData.status !== "FINISHED" &&
                !hasWrittenFinished.current
              ) {
                hasWrittenFinished.current = true;
                safeUpdateDoc(doc(db, "sessions", sessionId), {
                  status: "FINISHED",
                  time_up: true,
                }).catch((e) => console.error(e));
              }
            } else {
              setQTimeLeft(diff);
            }
          } else {
            setQTimeLeft(null);
          }
        }
      }, 1000);
    } else {
      setTimeout(() => {
        setQTimeLeft(null);
        setRevealTimeLeft(null);
      }, 0);
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- game handlers are stable and should not restart the timer interval
  }, [view, sessionData, sessionId]);

  // Main Snapshot Effect
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "sessions", sessionId),
      (docSnap) => {
        if (docSnap.exists()) {
          docNotFoundCount.current = 0;
          const data = docSnap.data();

          // Solo verificar acceso la primera vez para evitar falsos positivos
          // durante refrescos de token de autenticación bajo alta carga
          if (!hasCheckedAccess.current) {
            hasCheckedAccess.current = true;
            if (
              user &&
              data.host_id &&
              user.uid !== data.host_id &&
              userRole !== "SUPER_ADMIN"
            ) {
              toast.error(
                "Acceso denegado: No eres el anfitrión de esta sala.",
              );
              navigate(`/game/${sessionId}`);
              return;
            }
          }

          setSessionData(data);
          if (data.players) {
            const playerList = Object.entries(data.players).map(
              ([key, val]) => ({ id: key, ...val }),
            );
            if (data.status === "CANCELLED") {
              toast.info("La sala ha sido cancelada por el profesor.");
              navigate("/dashboard");
              return;
            }
            if (data.status === "RACING") {
              if (data.mode === "RHYTHM") {
                playerList.sort((a, b) => {
                  if (
                    (a.rhythm_total_attempts || 0) !==
                    (b.rhythm_total_attempts || 0)
                  ) {
                    return (
                      (a.rhythm_total_attempts || 0) -
                      (b.rhythm_total_attempts || 0)
                    );
                  }
                  return (
                    (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0)
                  );
                });
              }
              setView("RACING");
            } else if (data.status === "FINISHED") {
              if (data.mode === "RHYTHM") {
                playerList.sort((a, b) => {
                  if (
                    (a.rhythm_total_attempts || 0) !==
                    (b.rhythm_total_attempts || 0)
                  ) {
                    return (
                      (a.rhythm_total_attempts || 0) -
                      (b.rhythm_total_attempts || 0)
                    );
                  }
                  return (
                    (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0)
                  );
                });
              }
              setView("PODIUM");
            } else {
              playerList.sort((a, b) =>
                (a.nickname || "").localeCompare(b.nickname || ""),
              );
              setView("LOBBY");
            }

            if (
              data.status === "RACING" &&
              (data.mode === "BOSS" || data.mode === "BOSS_RHYTHM")
            ) {
              if (data.boss_attacks_triggered) {
                Object.keys(data.boss_attacks_triggered).forEach((t) => {
                  if (data.boss_attacks_triggered[t]) {
                    triggeredBossAttacksRef.current.add(t);
                  }
                });
              }

              const humanPlayers = playerList.filter(
                (p) => !p.is_bot && p.id !== "bot_team_blaster",
              );
              const totalQ = data.quiz_data?.length || 10;
              const maxHP = totalQ * Math.max(1, humanPlayers.length);
              const damageDealt = humanPlayers.reduce(
                (sum, p) => sum + Math.min(totalQ, p.racing_progress || 0),
                0,
              );
              const currentHP = Math.max(0, maxHP - damageDealt);

              // Cada usuario tiene su propio jefe. Todos son derrotados cuando cada jugador llega a totalQ
              const allBossesDefeated =
                humanPlayers.length > 0 &&
                humanPlayers.every((p) => (p.racing_progress || 0) >= totalQ);

              if (allBossesDefeated && !hasWrittenFinished.current) {
                hasWrittenFinished.current = true;
                safeUpdateDoc(doc(db, "sessions", sessionId), {
                  status: "FINISHED",
                }).catch((e) => console.error(e));
              } else if (maxHP > 0 && currentHP > 0) {
                // Auto-ataques del dragón (una sola vez por umbral):
                // 1. Menos de 3/4 de vida (< 75%): Fuego
                // 2. Por debajo de 1/2 de vida (< 50%): Hielo
                // 3. Por debajo de 1/4 de vida (< 25%): Terremoto
                const hpRatio = currentHP / maxHP;

                if (
                  hpRatio < 0.75 &&
                  !triggeredBossAttacksRef.current.has("FIRE")
                ) {
                  triggeredBossAttacksRef.current.add("FIRE");
                  handleBossAttack("FIRE", playerList);
                } else if (
                  hpRatio < 0.5 &&
                  !triggeredBossAttacksRef.current.has("ICE")
                ) {
                  triggeredBossAttacksRef.current.add("ICE");
                  handleBossAttack("ICE", playerList);
                } else if (
                  hpRatio < 0.25 &&
                  !triggeredBossAttacksRef.current.has("EARTHQUAKE")
                ) {
                  triggeredBossAttacksRef.current.add("EARTHQUAKE");
                  handleBossAttack("EARTHQUAKE", playerList);
                }
              }
            }
            setPlayers(playerList);
          }
        } else {
          // Tolerar fallos transitorios del caché de Firebase:
          // solo navegar al dashboard tras 3 snapshots consecutivos vacíos
          docNotFoundCount.current += 1;
          console.warn(
            `[HostLobby] Snapshot vacío #${docNotFoundCount.current} para sesión ${sessionId}`,
          );
          if (docNotFoundCount.current >= 3) {
            navigate("/dashboard");
          }
        }
      },
    );
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handleBossAttack is omitted to avoid re-subscribing on every render
  }, [sessionId, navigate, user, userRole]);

  const lastSyncedQuizStr = useRef(null);
  // Quiz Sync Effect
  useEffect(() => {
    if (!sessionData?.quiz_id) return;
    const unsubQuiz = onSnapshot(
      doc(db, "quizzes", sessionData.quiz_id),
      (docSnap) => {
        if (docSnap.exists()) {
          const quiz = docSnap.data();
          const currentStr = JSON.stringify(quiz.questions || []);
          if (
            quiz.questions &&
            sessionData.quiz_data &&
            lastSyncedQuizStr.current !== currentStr &&
            currentStr !== JSON.stringify(sessionData.quiz_data)
          ) {
            lastSyncedQuizStr.current = currentStr;
            safeUpdateDoc(doc(db, "sessions", sessionId), {
              quiz_data: quiz.questions,
            }).catch((e) => console.error("Error syncing quiz data:", e));
          }
        }
      },
    );
    return () => unsubQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sessionData.quiz_data is intentionally excluded to avoid snapshot loop
  }, [sessionData?.quiz_id, sessionId]);

  const formatTime = (seconds) => {
    if (seconds === null) return null;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatRhythmTime = (ms) => {
    if (ms == null) return "--";
    const seconds = Math.floor(ms / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const copyInviteLink = () => {
    const origin = window.location.origin;
    const inviteLink = `${origin}/game/${sessionId}`;
    navigator.clipboard.writeText(inviteLink).then(() => {
      toast.success("¡Enlace copiado al portapapeles!");
    });
  };

  return {
    sessionData,
    players,
    view,
    sortMode,
    setSortMode,
    qTimerMins,
    setQTimerMins,
    qTimerSecs,
    setQTimerSecs,
    autoAdvanceReveal,
    setAutoAdvanceReveal,
    qTimeLeft,
    revealTimeLeft,
    activeBoosts,
    hostBossAttack,
    lobbyStartTimerMins,
    setLobbyStartTimerMins,
    lobbyStartTimerSecs,
    setLobbyStartTimerSecs,
    isLobbyTimerRunning,
    lobbyTimeLeft,
    handleStartLobbyTimer,
    handleCancelLobbyTimer,
    showManageStudents,
    setShowManageStudents,
    newStudentName,
    setNewStudentName,
    handleAddStudent,
    handleRemoveStudent,
    handleKickPlayer,
    handleStartGame,
    handleCancelGame,
    handleFinishRhythm,
    handleNextQuestion,
    handleRevealQuestion,
    handleTogglePauseRhythm,
    handleBossAttack,
    handleDictadoNextQuestion,
    handleDictadoEndQuestion,
    handleDictadoGradeStudent,
    handleDictadoFinish,
    formatTime,
    formatRhythmTime,
    copyInviteLink,
    navigate,
  };
}
