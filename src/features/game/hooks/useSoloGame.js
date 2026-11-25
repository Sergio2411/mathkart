import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../../shared/config/firebase";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { useAuth } from "../../auth/context/AuthContext";
import { toast } from "sonner";
import { getQuizizzAvatarFromSeed } from "../../../shared/components/avatar/quizizzAvatarConstants";

const PLURAL_NAMES = [
  "Los Genios",
  "Las Mentes Maestras",
  "Los Cerebritos",
  "Los Destructores",
  "Los Imparables",
  "Los Titanes",
  "Los Campeones",
  "Los Einstein",
  "Las Leyendas",
  "Los Invencibles",
  "Los Iluminados",
  "Los Sabelotodo",
  "Los Velocistas",
  "Los Sabios",
  "Los Conquistadores",
];

export function useSoloGame(quizId, difficulty) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [gameState, setGameState] = useState("LOADING");
  const [playerId] = useState(() => (user ? user.uid : "guest_" + Date.now()));
  const [sessionData, setSessionData] = useState(null);

  const [nickname, setNickname] = useState(
    () => PLURAL_NAMES[Math.floor(Math.random() * PLURAL_NAMES.length)],
  );
  const [selectedAvatar, setSelectedAvatar] = useState("🐶");
  const [selectedAvatarConfig, setSelectedAvatarConfig] = useState(() => {
    if (user?.avatarConfig) return user.avatarConfig;
    return getQuizizzAvatarFromSeed(user?.displayName || "player");
  });

  const [selectedOption, setSelectedOption] = useState(null);
  const selectedOptionRef = useRef(null);
  const isProcessingAnswer = useRef(false);

  const [qTimeLeft, setQTimeLeft] = useState(null);
  const [revealTimeLeft, setRevealTimeLeft] = useState(null);

  const [resultTab, setResultTab] = useState("RANKING");
  const [penaltyTimeLeft, _setPenaltyTimeLeft] = useState(0);

  const handleLocalUpdate = (updates) => {
    setSessionData((prev) => {
      if (!prev) return prev;
      let newData = JSON.parse(JSON.stringify(prev));
      for (const key in updates) {
        const parts = key.split(".");
        let current = newData;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]]) current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = updates[key];
      }
      return newData;
    });
  };

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const qSnap = await getDoc(doc(db, "quizzes", quizId));
        if (!qSnap.exists()) {
          toast.error("Examen no encontrado.");
          navigate("/");
          return;
        }
        const qData = qSnap.data();

        const bots = {
          bot1: {
            nickname: "BOT ALPHA",
            avatar: "🤖",
            avatarConfig: getQuizizzAvatarFromSeed("BOT ALPHA"),
            rhythm_score: 0,
            rhythm_answers: [],
            rhythm_total_time: 0,
            isBot: true,
          },
          bot2: {
            nickname: "BOT BETA",
            avatar: "👾",
            avatarConfig: getQuizizzAvatarFromSeed("BOT BETA"),
            rhythm_score: 0,
            rhythm_answers: [],
            rhythm_total_time: 0,
            isBot: true,
          },
          bot3: {
            nickname: "BOT GAMMA",
            avatar: "👽",
            avatarConfig: getQuizizzAvatarFromSeed("BOT GAMMA"),
            rhythm_score: 0,
            rhythm_answers: [],
            rhythm_total_time: 0,
            isBot: true,
          },
        };

        const initialData = {
          status: "JOINING",
          quiz_data: qData.questions,
          players: bots,
          mode: "RHYTHM",
          rhythm_phase: "QUESTION_ACTIVE",
          rhythm_question_index: 0,
          rhythm_question_duration_ms:
            difficulty === "Hard"
              ? 15000
              : difficulty === "Easy"
                ? 45000
                : 30000,
          started_at: Date.now(),
        };

        setSessionData(initialData);
        setGameState("JOINING");
      } catch (err) {
        console.error(err);
      }
    };
    loadQuiz();
  }, [quizId, navigate, user, difficulty]);

  useEffect(() => {
    let interval;
    if (
      gameState === "RHYTHM_ANSWERING" ||
      gameState === "RHYTHM_WAITING" ||
      gameState === "RHYTHM_REVEAL"
    ) {
      interval = setInterval(() => {
        setSessionData((prev) => {
          if (!prev) return prev;
          const now = Date.now();
          let newData = { ...prev };

          if (
            prev.rhythm_phase === "QUESTION_ACTIVE" &&
            prev.rhythm_question_start
          ) {
            const timeElapsed = now - prev.rhythm_question_start;

            if (timeElapsed >= prev.rhythm_question_duration_ms) {
              newData.rhythm_phase = "QUESTION_REVEALED";
              newData.rhythm_question_revealed_at = now;

              Object.keys(newData.players).forEach((id) => {
                if (newData.players[id].isBot) {
                  const bot = newData.players[id];
                  const q = newData.quiz_data[prev.rhythm_question_index];
                  const guess = Math.floor(Math.random() * q.options.length);
                  const correct = guess === q.correctAnswer;
                  bot.rhythm_answers.push({
                    questionIndex: prev.rhythm_question_index,
                    selectedOption: guess,
                    correct,
                    timeTaken: timeElapsed / 2,
                  });
                  if (correct) bot.rhythm_score++;
                  bot.rhythm_total_time += Math.max(
                    0,
                    prev.rhythm_question_duration_ms - timeElapsed / 2,
                  );
                }
              });

              const updatedMe = newData.players[playerId];
              const pendingSelection = selectedOptionRef.current;
              if (!updatedMe.rhythm_answered_current) {
                if (pendingSelection !== null) {
                  const q = newData.quiz_data[prev.rhythm_question_index];
                  const isCorrect = pendingSelection === q.correctAnswer;
                  const timeTaken = prev.rhythm_question_duration_ms;
                  updatedMe.rhythm_answers.push({
                    questionIndex: prev.rhythm_question_index,
                    selectedOption: pendingSelection,
                    correct: isCorrect,
                    timeTaken,
                  });
                  if (isCorrect) updatedMe.rhythm_score++;
                  if (isCorrect)
                    updatedMe.rhythm_total_time += Math.max(
                      0,
                      prev.rhythm_question_duration_ms - timeTaken,
                    );
                } else {
                  updatedMe.rhythm_answers.push({
                    questionIndex: prev.rhythm_question_index,
                    selectedOption: -1,
                    correct: false,
                    timeTaken: prev.rhythm_question_duration_ms,
                  });
                }
              }
              updatedMe.rhythm_answered_current = false;
            }
          }
          return newData;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [gameState, playerId]);

  useEffect(() => {
    if (sessionData && sessionData.status !== "JOINING") {
      const me = sessionData.players[playerId];
      if (sessionData.status === "FINISHED") {
        setTimeout(() => setGameState("FINISHED"), 0);
        if (user && !sessionData.saved_to_db) {
          addDoc(collection(db, "sessions"), {
            ...sessionData,
            status: "FINISHED",
            mode: "SOLO",
            player_uids: [user.uid],
            created_at: serverTimestamp(),
          }).catch((e) => console.error(e));
          setTimeout(() => handleLocalUpdate({ saved_to_db: true }), 0);
        }
      } else if (sessionData.rhythm_phase === "QUESTION_REVEALED") {
        setGameState("RHYTHM_REVEAL");
      } else {
        setGameState(
          me?.rhythm_answered_current ? "RHYTHM_WAITING" : "RHYTHM_ANSWERING",
        );
      }
    }
  }, [sessionData, playerId, user]);

  useEffect(() => {
    let interval;
    if (sessionData?.mode === "RHYTHM") {
      interval = setInterval(() => {
        const now = Date.now();
        if (
          sessionData.rhythm_phase === "QUESTION_ACTIVE" &&
          sessionData.rhythm_question_start
        ) {
          const start = sessionData.rhythm_question_start;
          const duration = sessionData.rhythm_question_duration_ms;
          const end = start + duration;
          const diff = Math.floor((end - now) / 1000);
          setQTimeLeft(diff > 0 ? diff : 0);
          setRevealTimeLeft(null);
        } else {
          setQTimeLeft(null);
          setRevealTimeLeft(null);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [
    sessionData?.rhythm_phase,
    sessionData?.rhythm_question_start,
    sessionData?.rhythm_question_revealed_at,
    sessionData?.rhythm_question_duration_ms,
    sessionData?.mode,
  ]);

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

  const handleJoinGame = async (e) => {
    e.preventDefault();
    const cleanNick = nickname.trim().toUpperCase();
    if (!cleanNick) return;

    try {
      const playerData = {
        nickname: cleanNick,
        avatar: selectedAvatar,
        avatarConfig:
          selectedAvatarConfig ||
          user?.avatarConfig ||
          getQuizizzAvatarFromSeed(cleanNick),
        joined_at: new Date().toISOString(),
        uid: user ? user.uid : null,
        rhythm_score: 0,
        rhythm_answers: [],
        rhythm_answered_current: false,
        rhythm_total_time: 0,
        isBot: false,
      };

      handleLocalUpdate({
        [`players.${playerId}`]: playerData,
        rhythm_question_start: Date.now(),
        status: "RACING",
      });
      setNickname(cleanNick);
      setGameState("RHYTHM_ANSWERING");
    } catch (error) {
      console.error(error);
    }
  };

  const handleRhythmAnswer = (selectedOptionIndex) => {
    if (isProcessingAnswer.current || penaltyTimeLeft > 0) return;
    setSelectedOption(selectedOptionIndex);
    selectedOptionRef.current = selectedOptionIndex;
    isProcessingAnswer.current = false;
  };

  const handleSubmitAnswer = (forcedOptionIndex) => {
    const chosenOption =
      forcedOptionIndex !== undefined ? forcedOptionIndex : selectedOption;

    const qIndex = sessionData.rhythm_question_index || 0;
    const question = sessionData.quiz_data[qIndex];
    const isCorrect =
      chosenOption !== null && chosenOption === question.correctAnswer;

    const me = sessionData.players[playerId];
    const prevAnswers = me.rhythm_answers || [];

    const start = sessionData.rhythm_question_start || Date.now();
    const timeTaken = Date.now() - start;
    const prevTotalTime = me.rhythm_total_time || 0;
    const newTotalTime =
      prevTotalTime +
      (isCorrect
        ? Math.max(0, sessionData.rhythm_question_duration_ms - timeTaken)
        : 0);

    const selectedIdx = chosenOption !== null ? chosenOption : -1;
    const newAnswers = [
      ...prevAnswers,
      {
        questionIndex: qIndex,
        selectedOption: selectedIdx,
        correct: isCorrect,
        timeTaken,
      },
    ];
    const newScore = newAnswers.filter((a) => a.correct).length;

    setSessionData((prev) => {
      if (!prev) return prev;
      const newData = JSON.parse(JSON.stringify(prev));
      const now = Date.now();
      newData.rhythm_phase = "QUESTION_REVEALED";
      newData.rhythm_question_revealed_at = now;

      Object.keys(newData.players).forEach((id) => {
        if (newData.players[id].isBot) {
          const bot = newData.players[id];
          const q = newData.quiz_data[qIndex];
          const guess = Math.floor(Math.random() * q.options.length);
          const correct = guess === q.correctAnswer;
          const elapsed = now - (prev.rhythm_question_start || now);
          bot.rhythm_answers.push({
            questionIndex: qIndex,
            selectedOption: guess,
            correct,
            timeTaken: elapsed / 2,
          });
          if (correct) {
            bot.rhythm_score++;
            bot.racing_streak = (bot.racing_streak || 0) + 1;
          } else {
            bot.racing_streak = 0;
          }
          bot.rhythm_total_time += Math.max(
            0,
            prev.rhythm_question_duration_ms - elapsed / 2,
          );
        }
      });

      newData.players[playerId].rhythm_answers = newAnswers;
      newData.players[playerId].rhythm_score = newScore;
      if (isCorrect) {
        newData.players[playerId].racing_streak =
          (newData.players[playerId].racing_streak || 0) + 1;
      } else {
        newData.players[playerId].racing_streak = 0;
      }
      newData.players[playerId].rhythm_answered_current = true;
      newData.players[playerId].rhythm_total_time = newTotalTime;
      newData.players[playerId].rhythm_answered_current = false;

      return newData;
    });
  };

  const handleNextQuestion = () => {
    setSessionData((prev) => {
      if (!prev) return prev;
      const newData = JSON.parse(JSON.stringify(prev));
      if (prev.rhythm_question_index + 1 < prev.quiz_data.length) {
        newData.rhythm_phase = "QUESTION_ACTIVE";
        newData.rhythm_question_index = prev.rhythm_question_index + 1;
        newData.rhythm_question_start = Date.now();
      } else {
        newData.status = "FINISHED";
      }
      return newData;
    });
    setSelectedOption(null);
  };

  return {
    gameState,
    playerId,
    sessionData,
    nickname,
    setNickname,
    selectedAvatar,
    setSelectedAvatar,
    selectedAvatarConfig,
    setSelectedAvatarConfig,
    selectedOption,
    qTimeLeft,
    revealTimeLeft,
    resultTab,
    setResultTab,
    penaltyTimeLeft,
    handleJoinGame,
    handleRhythmAnswer,
    handleSubmitAnswer,
    handleNextQuestion,
    formatTime,
    formatRhythmTime,
    navigate,
    PLURAL_NAMES,
  };
}
