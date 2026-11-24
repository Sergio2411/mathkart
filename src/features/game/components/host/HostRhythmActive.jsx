import React from "react";
import { Timer, Share2, UserX, Flag, Pause, Play } from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import {
  seededShuffle,
  hashString,
} from "../../../../shared/utils/seededShuffle";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function HostRhythmActive({
  sessionId,
  sessionData,
  players,
  qTimeLeft,
  formatTime,
  handleRevealQuestion,
  handleFinishRhythm,
  handleTogglePauseRhythm,
  handleKickPlayer,
  copyInviteLink,
  setShowManageStudents,
  renderManageModal,
}) {
  const qIndex = sessionData.rhythm_question_index || 0;
  const question = sessionData.quiz_data?.[qIndex];
  const totalQ = sessionData.quiz_data?.length || 0;
  const answeredCount = players.filter((p) => p.rhythm_answered_current).length;

  const questionText = question?.text || "";
  const questionOptions = question?.options;

  const shuffledOptions = React.useMemo(() => {
    if (!questionOptions) return [];
    const seed = qIndex * 9973 + hashString(questionText);
    return seededShuffle(questionOptions, seed);
  }, [qIndex, questionText, questionOptions]);

  const optionLabels = ["A", "B", "C", "D"];
  const optionColors = [
    "from-red-600 to-red-700 border-red-500",
    "from-blue-600 to-blue-700 border-blue-500",
    "from-yellow-500 to-yellow-600 border-yellow-400",
    "from-green-600 to-green-700 border-green-500",
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 shadow-md flex justify-between items-center border-b border-gray-700 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="bg-violet-600/20 border border-violet-500/40 px-4 py-2 rounded-xl flex items-center gap-4">
            <div>
              <span className="text-xs text-violet-400 font-bold uppercase">
                Pregunta
              </span>
              <div className="text-2xl font-black text-white">
                {qIndex + 1}{" "}
                <span className="text-gray-500 text-lg font-normal">
                  / {totalQ}
                </span>
              </div>
            </div>
            {qTimeLeft !== null &&
              sessionData.rhythm_question_duration_ms > 0 && (
                <div
                  className={`ml-4 border-l border-violet-500/30 pl-4 flex items-center gap-2 ${sessionData.rhythm_question_paused ? "animate-pulse text-yellow-400" : "text-violet-300"}`}
                >
                  <Timer
                    className={
                      sessionData.rhythm_question_paused
                        ? "text-yellow-400"
                        : "text-violet-400"
                    }
                  />
                  <span className="text-2xl font-mono font-black">
                    {formatTime(qTimeLeft)}
                  </span>
                  {sessionData.rhythm_question_paused && (
                    <span className="text-xs font-bold uppercase ml-1">
                      (Pausado)
                    </span>
                  )}
                </div>
              )}
          </div>
          <div>
            <div className="text-xs text-gray-400 font-bold">RESPONDIERON</div>
            <div className="text-2xl font-black text-green-400">
              {answeredCount}{" "}
              <span className="text-gray-500 text-sm font-normal">
                / {players.length}
              </span>
            </div>
          </div>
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

      {/* Question text & Options */}
      <div className="px-8 py-6 bg-gray-800/50 border-b border-gray-700">
        <MathRenderer
          as="p"
          className="text-2xl font-bold text-center text-white leading-relaxed"
          content={question?.text}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 max-w-4xl mx-auto">
          {shuffledOptions.map((optObj, displayIdx) => (
            <div
              key={optObj.originalIndex}
              className="bg-gray-800 border border-gray-600 text-white font-bold text-lg py-4 px-4 rounded-2xl shadow-lg flex items-center gap-4"
            >
              <span
                className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-white shrink-0 bg-gradient-to-br ${optionColors[displayIdx]}`}
              >
                {optionLabels[displayIdx]}
              </span>
              <MathRenderer
                as="span"
                className="font-bold flex-1"
                content={optObj.text}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Players grid */}
      <div className="flex-1 p-8 overflow-y-auto">
        <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-4 text-center">
          Los emojis se iluminan al responder
        </p>
        {players.length === 0 ? (
          <div className="text-center text-gray-600 py-20">
            Sin jugadores conectados
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-5 justify-items-center">
            {players.map((p) => {
              const answered = p.rhythm_answered_current;
              return (
                <div
                  key={p.id}
                  className={`relative flex flex-col items-center gap-1 transition-all duration-500 group ${
                    answered ? "scale-110" : "opacity-40 grayscale"
                  }`}
                >
                  <button
                    onClick={() => handleKickPlayer(p.id, p.nickname)}
                    className="absolute -top-2 -right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition z-10 bg-gray-900 rounded-full p-1"
                    title="Eliminar participante"
                  >
                    <UserX size={16} />
                  </button>
                  <div
                    className={`text-5xl transition-all duration-500 ${
                      answered
                        ? "drop-shadow-[0_0_16px_rgba(134,239,172,0.9)] animate-pulse"
                        : ""
                    }`}
                  >
                    <CustomAvatar
                      config={p.avatarConfig}
                      seed={p.nickname || p.avatar || "player"}
                      className="w-12 h-12"
                      animated={answered}
                    />
                  </div>
                  <span
                    className={`text-xs font-bold truncate max-w-[64px] text-center ${
                      answered ? "text-green-400" : "text-gray-600"
                    }`}
                  >
                    {p.nickname}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom action */}
      <div className="bg-gray-800 p-6 border-t border-gray-700 flex justify-center gap-4 sticky bottom-0">
        <button
          onClick={handleTogglePauseRhythm}
          className={`${
            sessionData.rhythm_question_paused
              ? "bg-green-600 hover:bg-green-500"
              : "bg-yellow-600 hover:bg-yellow-500"
          } text-white text-xl font-black py-4 px-8 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95`}
        >
          {sessionData.rhythm_question_paused ? (
            <>
              <Play size={24} /> REANUDAR
            </>
          ) : (
            <>
              <Pause size={24} /> PAUSAR TIEMPO
            </>
          )}
        </button>
        <button
          onClick={handleRevealQuestion}
          className="bg-violet-600 hover:bg-violet-500 text-white text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
        >
          <Flag size={24} /> FINALIZAR PREGUNTA
        </button>
      </div>
      {renderManageModal()}
    </div>
  );
}
