import React from "react";
import {
  CheckCircle2,
  Timer,
  Share2,
  UserX,
  ChevronRight,
  Trophy,
} from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import {
  seededShuffle,
  hashString,
} from "../../../../shared/utils/seededShuffle";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
export default function HostRhythmReveal({
  sessionId,
  sessionData,
  players,
  revealTimeLeft,
  formatTime,
  formatRhythmTime,
  handleNextQuestion,
  handleFinishRhythm,
  handleKickPlayer,
  copyInviteLink,
  setShowManageStudents,
  renderManageModal,
}) {
  const qIndex = sessionData.rhythm_question_index || 0;
  const question = sessionData.quiz_data?.[qIndex];
  const totalQ = sessionData.quiz_data?.length || 0;
  const isLastQuestion = qIndex >= totalQ - 1;

  const ranked = [...players].sort((a, b) => {
    if ((a.rhythm_total_attempts || 0) !== (b.rhythm_total_attempts || 0)) {
      return (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0);
    }
    return (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0);
  });

  const optionLabels = ["A", "B", "C", "D"];
  const optionColors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-yellow-500",
    "bg-green-500",
  ];

  const questionText = question?.text || "";
  const questionOptions = question?.options;

  const shuffledOptions = React.useMemo(() => {
    if (!questionOptions) return [];
    const seed = qIndex * 9973 + hashString(questionText);
    return seededShuffle(questionOptions, seed);
  }, [qIndex, questionText, questionOptions]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 shadow-md flex justify-between items-center border-b border-gray-700 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="text-green-400" size={28} />
          <div>
            <div className="text-xs text-gray-400 uppercase font-bold">
              Pregunta {qIndex + 1} de {totalQ}
            </div>
            <div className="text-lg font-black text-white">
              Respuesta Revelada
            </div>
          </div>
          {revealTimeLeft !== null && (
            <div className="ml-4 bg-gray-900/50 border border-gray-700 px-3 py-1 rounded-lg flex items-center gap-2">
              <Timer className="text-gray-400" size={16} />
              <span className="text-lg font-mono font-bold text-gray-300">
                {formatTime(revealTimeLeft)}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col items-center hidden sm:flex">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            PIN DE ACCESO
          </span>
          <div
            className="text-2xl font-black text-yellow-400 cursor-pointer hover:scale-105 transition flex items-center gap-2 group"
            onClick={copyInviteLink}
            title="Copiar enlace"
          >
            {sessionId}{" "}
            <Share2
              className="text-white/20 group-hover:text-white transition"
              size={16}
            />
          </div>
        </div>
        <div className="flex gap-2">
          {sessionData?.group_id && (
            <button
              onClick={() => setShowManageStudents(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
              title="Añadir/Eliminar Estudiantes"
            >
              👥 Gestionar Lista
            </button>
          )}
          <button
            onClick={() =>
              window.open(`/edit/${sessionData?.quiz_id}`, "_blank")
            }
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
            title="Añadir o editar preguntas"
          >
            ✏️ Editar Examen
          </button>
          <button
            onClick={handleFinishRhythm}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
          >
            🛑 Terminar Juego
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Left: Question + answers */}
        <div className="flex-1 p-6 overflow-y-auto border-b lg:border-b-0 lg:border-r border-gray-700">
          <MathRenderer
            as="p"
            className="text-xl font-bold text-white mb-6 leading-relaxed bg-gray-800 p-4 rounded-xl border border-gray-700"
            content={question?.text}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((optObj, displayIdx) => {
              const isCorrect = optObj.originalIndex === question.correctAnswer;
              return (
                <div
                  key={optObj.originalIndex}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    isCorrect
                      ? "border-green-400 bg-green-500/20 shadow-[0_0_20px_rgba(74,222,128,0.3)]"
                      : "border-gray-700 bg-gray-800 opacity-50"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-white shrink-0 ${optionColors[displayIdx]}`}
                  >
                    {optionLabels[displayIdx]}
                  </span>
                  <MathRenderer
                    as="span"
                    className={`font-bold ${isCorrect ? "text-green-300" : "text-gray-400"}`}
                    content={optObj.text}
                  />
                  {isCorrect && (
                    <CheckCircle2
                      size={20}
                      className="text-green-400 ml-auto shrink-0"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Ranking */}
        <div className="w-full lg:w-80 p-6 overflow-y-auto">
          <h3 className="text-sm font-black uppercase tracking-widest text-yellow-400 flex items-center gap-2 mb-4">
            <Trophy size={18} /> Ranking Parcial
          </h3>
          <div className="space-y-2">
            {ranked.map((p, idx) => (
              <div
                key={p.id}
                className={`relative group flex items-center gap-3 p-3 rounded-xl border ${
                  idx === 0
                    ? "bg-yellow-500/15 border-yellow-500/40"
                    : "bg-gray-800 border-gray-700"
                }`}
              >
                <button
                  onClick={() => handleKickPlayer(p.id, p.nickname)}
                  className="absolute top-1 right-1 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition z-10 bg-gray-900 rounded-full p-1"
                  title="Eliminar participante"
                >
                  <UserX size={14} />
                </button>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                    idx === 0
                      ? "bg-yellow-400 text-black"
                      : idx === 1
                        ? "bg-gray-300 text-black"
                        : idx === 2
                          ? "bg-orange-400 text-white"
                          : "bg-gray-700 text-gray-400"
                  }`}
                >
                  {idx + 1}
                </span>
                <CustomAvatar
                  config={p.avatarConfig}
                  seed={p.nickname || p.avatar || "player"}
                  className="w-7 h-7 shrink-0"
                />
                <span className="font-bold text-sm flex-1 truncate">
                  {p.nickname}
                </span>
                <div className="flex flex-col items-end shrink-0 pr-4">
                  <span className="font-black text-red-400 text-sm">
                    {p.rhythm_total_attempts || 0} ✖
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

      {/* Bottom */}
      <div className="bg-gray-800 p-5 border-t border-gray-700 flex flex-col items-center gap-3 sticky bottom-0">
        {sessionData.auto_advance_reveal === false && (
          <p className="text-xs text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1">
            ⚠️ Avance manual activado — solo tú controlas cuándo pasa la
            siguiente pregunta
          </p>
        )}
        <div className="flex justify-center gap-4">
          {isLastQuestion ? (
            <button
              onClick={handleFinishRhythm}
              className="bg-yellow-500 hover:bg-yellow-400 text-black text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
            >
              <Trophy size={24} /> VER RESULTADOS FINALES{" "}
              {revealTimeLeft !== null && `(${revealTimeLeft}s)`}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="bg-violet-600 hover:bg-violet-500 text-white text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
            >
              SIGUIENTE PREGUNTA{" "}
              {revealTimeLeft !== null && `(${revealTimeLeft}s)`}{" "}
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      </div>
      {renderManageModal()}
    </div>
  );
}
