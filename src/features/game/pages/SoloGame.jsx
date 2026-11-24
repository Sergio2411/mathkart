import {
  BookOpen,
  CheckCircle2,
  Clock,
  List,
  Play,
  Dices,
  Sparkles,
} from "lucide-react";
import MathRenderer from "../../../shared/components/MathRenderer";
import CustomAvatar, {
  QUIZIZZ_PRESETS,
} from "../../../shared/components/CustomAvatar";
import { generateRandomQuizizzAvatar } from "../../../shared/components/avatar/quizizzAvatarConstants";
import SoloVoxelGame from "../components/solo/SoloVoxelGame";
import { useState, useMemo } from "react";
import { seededShuffle, hashString } from "../../../shared/utils/seededShuffle";
import { useParams } from "react-router-dom";

import { useSoloGame } from "../hooks/useSoloGame";

const AVATARS = [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐯",
  "🦁",
  "🐮",
  "🐷",
  "🐸",
  "🐵",
  "🦄",
  "🐝",
  "🐛",
  "🦋",
  "🐌",
  "🐞",
  "🐜",
  "🦟",
  "🐢",
  "🐍",
  "🦎",
  "🦖",
  "🦕",
  "🐙",
  "🦑",
  "🦐",
  "🦞",
  "🦀",
  "🐡",
  "🐠",
  "🐟",
  "🐬",
  "🐳",
  "🐋",
  "🦈",
  "🐊",
  "🐅",
  "🐆",
  "🦓",
  "🦍",
  "🦧",
  "🐘",
  "🦛",
  "🦏",
  "🐪",
  "🐫",
  "🦒",
  "🦘",
  "🐃",
  "🐂",
  "🐄",
  "🐎",
  "🐖",
  "🐏",
  "🐑",
  "🦙",
  "🐐",
  "🦌",
  "🐕",
  "🐩",
  "🦮",
  "🐕‍🦺",
  "🐈",
  "🐈‍⬛",
  "🐓",
  "🦃",
  "🦚",
  "🦜",
  "🦢",
  "🦩",
  "🕊️",
  "🐇",
  "🦝",
  "🦨",
  "🦡",
  "🦦",
  "🦥",
  "🐁",
  "🐀",
  "🐿️",
  "🦔",
];

export default function SoloGame() {
  const { quizId, difficulty } = useParams();
  const {
    gameState,
    playerId,
    sessionData,
    nickname,
    setNickname,
    selectedAvatarConfig,
    setSelectedAvatarConfig,
    selectedOption,
    qTimeLeft,
    revealTimeLeft,
    resultTab,
    setResultTab,
    handleJoinGame,
    handleRhythmAnswer,
    handleSubmitAnswer,
    handleNextQuestion,
    formatTime,
    formatRhythmTime,
    navigate,
    PLURAL_NAMES,
  } = useSoloGame(quizId, difficulty);

  const [isVoxel3D, setIsVoxel3D] = useState(() => {
    try {
      return localStorage.getItem("mathkart_voxel_mode") !== "false";
    } catch {
      return true;
    }
  });

  const currentQIndex = sessionData?.rhythm_question_index || 0;
  const currentQuestion = sessionData?.quiz_data?.[currentQIndex];

  const currentQuestionText = currentQuestion?.text || "";
  const currentQuestionOptions = currentQuestion?.options;

  const shuffledOptions = useMemo(() => {
    if (!currentQuestionOptions) return [];
    const seed = currentQIndex * 9973 + hashString(currentQuestionText);
    return seededShuffle(currentQuestionOptions, seed);
  }, [currentQIndex, currentQuestionText, currentQuestionOptions]);

  if (gameState === "LOADING")
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center text-white font-black italic animate-pulse">
        CARGANDO...
      </div>
    );

  if (gameState === "JOINING") {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 flex flex-col items-center justify-center">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-2xl italic">
              R
            </div>
            <h1 className="text-3xl font-black tracking-widest italic uppercase">
              MathRacers - Solo
            </h1>
          </div>
          <p className="text-gray-400 font-bold tracking-widest uppercase text-sm">
            Práctica Solitario
          </p>
        </header>

        <form
          onSubmit={handleJoinGame}
          className="w-full max-w-md bg-gray-800 p-8 rounded-2xl shadow-2xl border border-gray-700 animate-fade-in"
        >
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-gray-400 font-bold uppercase text-xs tracking-widest flex items-center gap-1.5">
                <Sparkles size={14} className="text-yellow-400" />
                Tu Avatar (Estilo Quizizz)
              </label>
              <button
                type="button"
                onClick={() => {
                  const rnd = generateRandomQuizizzAvatar();
                  setSelectedAvatarConfig?.(rnd);
                }}
                className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 text-xs font-black px-2.5 py-1 rounded-lg border border-yellow-500/40 flex items-center gap-1 transition active:scale-95"
              >
                <Dices size={13} /> Aleatorio
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-4 bg-gray-900 rounded-2xl border border-gray-700 shadow-inner">
              <CustomAvatar
                config={selectedAvatarConfig}
                seed={nickname}
                className="w-24 h-24 mb-2 animate-bounce"
                animated
                shadow
              />

              <div className="w-full flex items-center justify-center gap-1.5 mt-2 pt-2 border-t border-gray-800 overflow-x-auto">
                {QUIZIZZ_PRESETS.slice(0, 6).map((preset) => {
                  const isSelected =
                    selectedAvatarConfig?.bodyShape ===
                      preset.config.bodyShape &&
                    selectedAvatarConfig?.bodyColor ===
                      preset.config.bodyColor &&
                    selectedAvatarConfig?.eyes === preset.config.eyes;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedAvatarConfig?.(preset.config)}
                      className={`p-1 rounded-xl border transition-all flex flex-col items-center shrink-0 ${
                        isSelected
                          ? "border-yellow-400 bg-yellow-400/20 scale-105"
                          : "border-gray-800 bg-gray-950 hover:border-gray-700"
                      }`}
                      title={preset.name}
                    >
                      <CustomAvatar
                        config={preset.config}
                        className="w-7 h-7"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-gray-400 font-bold mb-3 uppercase text-xs tracking-widest">
              Nombre del Equipo
            </label>
            <div className="relative">
              <select
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full bg-gray-900 text-white p-4 rounded-xl font-black italic border border-gray-700 outline-none focus:border-purple-500 transition-colors appearance-none cursor-pointer"
              >
                {PLURAL_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                <svg
                  className="fill-current h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>

          <button className="w-full bg-violet-600 hover:bg-violet-500 text-white font-black text-xl italic uppercase py-4 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2">
            <Play /> ¡INICIAR PRÁCTICA!
          </button>
        </form>
      </div>
    );
  }

  if (
    (gameState === "RHYTHM_ANSWERING" || gameState === "RHYTHM_WAITING") &&
    sessionData
  ) {
    const qIndex = sessionData.rhythm_question_index || 0;
    const question = sessionData.quiz_data?.[qIndex];
    const totalQ = sessionData.quiz_data?.length || 0;
    const optionLabels = ["A", "B", "C", "D"];
    const baseColors = [
      "from-red-600 to-red-700",
      "from-blue-600 to-blue-700",
      "from-yellow-500 to-yellow-600",
      "from-green-600 to-green-700",
    ];
    const hasSelected = selectedOption !== null;
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <div className="bg-gray-800 px-6 py-4 flex justify-between items-center border-b border-gray-700">
          <div className="flex items-center gap-3">
            <CustomAvatar
              config={selectedAvatarConfig}
              seed={nickname}
              className="w-10 h-10"
            />
            <div>
              <div className="font-black italic uppercase text-sm">
                {nickname}
              </div>
              <div className="text-xs text-violet-400 font-bold">
                🎵 Modo Solitario
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !isVoxel3D;
                setIsVoxel3D(next);
                try {
                  localStorage.setItem("mathkart_voxel_mode", String(next));
                } catch {
                  // ignore
                }
              }}
              className={`px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 border active:scale-95 ${
                isVoxel3D
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  : "bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-600"
              }`}
              title="Cambiar entre modo clásico y modo 3D Minecraft"
            >
              <span>⛏️</span>
              <span>{isVoxel3D ? "3D Minecraft" : "Activar 3D"}</span>
            </button>

            {hasSelected && (
              <button
                onClick={() => handleSubmitAnswer()}
                className="bg-violet-600 hover:bg-violet-500 active:scale-95 text-white font-black italic uppercase px-5 py-2 rounded-xl shadow-lg transition-all flex items-center gap-2 text-sm animate-pulse"
              >
                Finalizar Pregunta ▶
              </button>
            )}
            <div className="bg-violet-700/30 border border-violet-500/40 px-4 py-2 rounded-xl text-center flex items-center gap-4">
              <div>
                <div className="text-xs text-violet-400 font-bold uppercase">
                  Pregunta
                </div>
                <div className="text-xl font-black">
                  {qIndex + 1}{" "}
                  <span className="text-gray-500 font-normal text-sm">
                    / {totalQ}
                  </span>
                </div>
              </div>
              {qTimeLeft !== null &&
                sessionData.rhythm_question_duration_ms > 0 && (
                  <div className="ml-4 border-l border-violet-500/30 pl-4 flex items-center gap-2">
                    <Clock
                      className={
                        qTimeLeft <= 5 ? "text-red-400" : "text-violet-400"
                      }
                    />
                    <span
                      className={`text-2xl font-mono font-black ${qTimeLeft <= 5 ? "text-red-300" : "text-violet-300"}`}
                    >
                      {formatTime(qTimeLeft)}
                    </span>
                  </div>
                )}
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col p-4 md:p-8 gap-6">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg">
            <MathRenderer
              as="p"
              className="text-xl md:text-2xl font-bold text-white leading-relaxed text-center"
              content={question?.text}
            />
          </div>

          {hasSelected && (
            <div className="bg-green-500/15 border border-green-500/40 text-green-300 px-4 py-2 rounded-xl font-bold text-center text-sm">
              ✅ Respuesta seleccionada — puedes cambiarla o esperar al
              finalizar
            </div>
          )}

          <div className="relative flex-1 flex flex-col min-h-0">
            {isVoxel3D ? (
              <SoloVoxelGame
                shuffledOptions={shuffledOptions}
                selectedOption={selectedOption}
                handleRhythmAnswer={handleRhythmAnswer}
                hasSelected={hasSelected}
                selectedAvatarConfig={selectedAvatarConfig}
                nickname={nickname}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                {shuffledOptions.map((optObj, displayIdx) => {
                  const isSelected = selectedOption === optObj.originalIndex;
                  return (
                    <button
                      key={optObj.originalIndex}
                      onClick={() => handleRhythmAnswer(optObj.originalIndex)}
                      className={`bg-gradient-to-br ${baseColors[displayIdx]} text-white font-bold text-lg py-5 px-4 rounded-2xl shadow-lg flex items-center gap-4 transition-all active:scale-95 hover:opacity-90
                      ${
                        isSelected
                          ? "ring-4 ring-white shadow-[0_0_25px_rgba(255,255,255,0.45)] scale-[1.02]"
                          : hasSelected
                            ? "opacity-60"
                            : ""
                      }`}
                    >
                      <span className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center font-black text-xl shrink-0">
                        {optionLabels[displayIdx]}
                      </span>
                      <MathRenderer
                        as="span"
                        className="text-left flex-1"
                        content={optObj.text}
                      />
                      {isSelected && (
                        <span className="text-2xl shrink-0">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "RHYTHM_REVEAL" && sessionData) {
    const qIndex = sessionData.rhythm_question_index || 0;
    const question = sessionData.quiz_data?.[qIndex];
    const me = sessionData.players?.[playerId];
    const myAnswer = me?.rhythm_answers?.find(
      (a) => a.questionIndex === qIndex,
    );
    const optionLabels = ["A", "B", "C", "D"];
    const optionColors = [
      "bg-red-500",
      "bg-blue-500",
      "bg-yellow-500",
      "bg-green-500",
    ];

    const ranked = Object.values(sessionData.players || {}).sort((a, b) => {
      if ((b.rhythm_score || 0) !== (a.rhythm_score || 0)) {
        return (b.rhythm_score || 0) - (a.rhythm_score || 0);
      }
      return (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0);
    });
    const myRank = ranked.findIndex((p) => p.nickname === nickname) + 1;

    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <div className="bg-gray-800 px-6 py-4 flex items-center gap-3 border-b border-gray-700">
          <CustomAvatar
            config={selectedAvatarConfig}
            seed={nickname}
            className="w-10 h-10"
          />
          <div>
            <div className="font-black italic uppercase text-sm">
              {nickname}
            </div>
            <div className="text-xs text-yellow-400 font-bold">
              Respuesta Revelada
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            {revealTimeLeft !== null && (
              <div className="bg-gray-900/50 border border-gray-700 px-3 py-1 rounded-lg flex items-center gap-2">
                <Clock className="text-gray-400" size={16} />
                <span className="text-lg font-mono font-bold text-gray-300">
                  Siguiente en: {revealTimeLeft}s
                </span>
              </div>
            )}
            <button
              onClick={handleNextQuestion}
              className="bg-violet-600 hover:bg-violet-500 active:scale-95 text-white font-black italic uppercase px-5 py-2 rounded-xl shadow-lg transition-all flex items-center gap-2 text-sm"
            >
              Siguiente ▶
            </button>
            <div className="bg-yellow-500/20 border border-yellow-500/40 px-4 py-2 rounded-xl text-center">
              <div className="text-xs text-yellow-400 font-bold uppercase">
                Puesto
              </div>
              <div className="text-xl font-black text-yellow-300">
                #{myRank}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          <div className="flex-1 p-5 overflow-y-auto border-b lg:border-b-0 lg:border-r border-gray-700">
            <MathRenderer
              as="p"
              className="text-lg md:text-xl font-bold text-white mb-5 bg-gray-800 p-4 rounded-xl border border-gray-700 leading-relaxed"
              content={question?.text}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((optObj, displayIdx) => {
                const isCorrect =
                  optObj.originalIndex === question.correctAnswer;
                const isMine =
                  myAnswer?.selectedOption === optObj.originalIndex;
                let classes = "border-2 bg-gray-800 border-gray-700 opacity-50";
                if (isCorrect)
                  classes =
                    "border-2 border-green-400 bg-green-500/20 shadow-[0_0_15px_rgba(74,222,128,0.25)] opacity-100";
                else if (isMine && !isCorrect)
                  classes = "border-2 border-red-400 bg-red-500/15 opacity-100";
                return (
                  <div
                    key={optObj.originalIndex}
                    className={`flex items-center gap-3 p-4 rounded-xl transition-all ${classes}`}
                  >
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-white shrink-0 ${optionColors[displayIdx]}`}
                    >
                      {optionLabels[displayIdx]}
                    </span>
                    <MathRenderer
                      as="span"
                      className={`font-bold flex-1 ${isCorrect ? "text-green-300" : isMine ? "text-red-300" : "text-gray-500"}`}
                      content={optObj.text}
                    />
                    {isCorrect && (
                      <span className="text-green-400 text-xl shrink-0">✓</span>
                    )}
                    {isMine && !isCorrect && (
                      <span className="text-red-400 text-xl shrink-0">✗</span>
                    )}
                  </div>
                );
              })}
            </div>
            {myAnswer && myAnswer.selectedOption !== -1 && (
              <div
                className={`mt-4 p-4 rounded-xl border font-bold text-center text-lg ${myAnswer.correct ? "bg-green-500/20 border-green-500/40 text-green-300" : "bg-red-500/20 border-red-500/40 text-red-300"}`}
              >
                {myAnswer.correct
                  ? "🎉 ¡Tu respuesta fue correcta!"
                  : "😞 Tu respuesta fue incorrecta"}
              </div>
            )}
            {(!myAnswer || myAnswer.selectedOption === -1) && (
              <div className="mt-4 p-4 rounded-xl border border-gray-600 bg-gray-800 text-gray-400 text-center">
                Se agotó el tiempo y no respondiste.
              </div>
            )}
          </div>

          <div className="w-full lg:w-72 p-5 overflow-y-auto">
            <h3 className="text-sm font-black uppercase tracking-widest text-yellow-400 flex items-center gap-2 mb-4">
              🏆 Ranking Parcial
            </h3>
            <div className="space-y-2">
              {ranked.map((p, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${p.nickname === nickname ? "bg-violet-600/20 border-violet-500/50" : idx === 0 ? "bg-yellow-500/10 border-yellow-500/30" : "bg-gray-800 border-gray-700"}`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${idx === 0 ? "bg-yellow-400 text-black" : idx === 1 ? "bg-gray-300 text-black" : idx === 2 ? "bg-orange-400 text-white" : "bg-gray-700 text-gray-400"}`}
                  >
                    {idx + 1}
                  </span>
                  <CustomAvatar
                    config={p.avatarConfig}
                    seed={p.nickname || p.avatar}
                    className="w-7 h-7 shrink-0"
                  />
                  <span className="font-bold text-sm flex-1 truncate">
                    {p.nickname}
                  </span>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-black text-green-400 text-sm">
                      {p.rhythm_score || 0} ✓
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {formatRhythmTime(p.rhythm_total_time)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "FINISHED" && sessionData) {
    const playersList = Object.values(sessionData.players);
    playersList.sort((a, b) => {
      if ((b.rhythm_score || 0) !== (a.rhythm_score || 0)) {
        return (b.rhythm_score || 0) - (a.rhythm_score || 0);
      }
      return (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0);
    });
    const myRank = playersList.findIndex((p) => p.nickname === nickname) + 1;
    const myData = sessionData.players[playerId];
    const myTime = formatRhythmTime(myData?.rhythm_total_time);

    return (
      <div className="min-h-screen bg-gray-900 text-white font-sans">
        <header className="p-6 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-xl italic">
              R
            </div>
            <h1 className="text-xl font-black italic uppercase tracking-widest">
              MathRacers - Solo
            </h1>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-full text-xs font-bold transition-colors"
          >
            SALIR
          </button>
        </header>

        <main className="max-w-4xl mx-auto p-6 animate-fade-in">
          <div className="bg-gray-800 p-8 rounded-3xl border border-gray-700 shadow-2xl mb-8 border-b-8 border-b-purple-600">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-4">
                <CustomAvatar
                  config={selectedAvatarConfig}
                  seed={nickname}
                  className="w-20 h-20 drop-shadow-xl"
                  animated
                />
                <div>
                  <h2 className="text-4xl font-black italic uppercase leading-none">
                    {nickname}
                  </h2>
                  <p className="text-purple-400 font-bold mt-1 tracking-widest">
                    TU POSICIÓN
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700 text-center min-w-[120px]">
                  <div className="text-xs text-gray-500 font-bold mb-1">
                    PUESTO
                  </div>
                  <div className="text-4xl font-black italic text-yellow-400">
                    #{myRank}
                  </div>
                </div>
                <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700 text-center min-w-[120px]">
                  <div className="text-xs text-gray-500 font-bold mb-1">
                    TIEMPO
                  </div>
                  <div className="text-2xl font-black italic text-green-400 mt-1">
                    {myTime}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex bg-gray-800 p-1 rounded-2xl border border-gray-700 mb-6">
            <button
              onClick={() => setResultTab("RANKING")}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-black italic uppercase transition-all ${resultTab === "RANKING" ? "bg-purple-600 text-white shadow-lg scale-[1.02]" : "text-gray-400 hover:text-white"}`}
            >
              <List size={20} /> Ranking
            </button>
            <button
              onClick={() => setResultTab("SOLUTIONS")}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-black italic uppercase transition-all ${resultTab === "SOLUTIONS" ? "bg-purple-600 text-white shadow-lg scale-[1.02]" : "text-gray-400 hover:text-white"}`}
            >
              <BookOpen size={20} /> Soluciones
            </button>
          </div>

          {resultTab === "RANKING" ? (
            <div className="space-y-3">
              {playersList.map((p, idx) => (
                <div
                  key={idx}
                  className={`flex items-center p-4 rounded-2xl border transition-all ${p.nickname === nickname ? "bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)]" : "bg-gray-800 border-gray-700"}`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-black italic text-lg mr-4 ${idx === 0 ? "bg-yellow-400 text-black" : idx === 1 ? "bg-gray-300 text-black" : idx === 2 ? "bg-amber-600 text-white" : "bg-gray-700 text-gray-400"}`}
                  >
                    {idx + 1}
                  </div>
                  <CustomAvatar
                    config={p.avatarConfig}
                    seed={p.nickname || p.avatar}
                    className="w-10 h-10 mr-4 shrink-0"
                  />
                  <div className="flex-1">
                    <div className="font-black italic uppercase text-lg">
                      {p.nickname}
                    </div>
                    <div className="text-xs text-gray-500 font-bold">{`${p.rhythm_score || 0} correctas`}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-black italic font-mono">
                      {formatRhythmTime(p.rhythm_total_time)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {sessionData.quiz_data.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="bg-gray-800 p-6 rounded-2xl border border-gray-700"
                >
                  <div className="text-xs text-purple-400 font-black mb-2 uppercase tracking-widest">
                    Pregunta {qIdx + 1}
                  </div>
                  <MathRenderer
                    as="h3"
                    className="text-xl font-bold mb-4"
                    content={q.text}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-3 rounded-xl border flex items-center justify-between ${oIdx === q.correctAnswer ? "bg-green-500/20 border-green-500 text-green-300" : "bg-gray-900 border-gray-700 text-gray-400"}`}
                      >
                        <MathRenderer
                          as="span"
                          className="font-bold"
                          content={opt}
                        />
                        {oIdx === q.correctAnswer && <CheckCircle2 size={18} />}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  return null;
}
