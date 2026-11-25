import React, { useMemo, memo } from "react";
import { Clock } from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-yellow-500",
  "bg-green-500",
];

const ClientRhythmReveal = memo(function ClientRhythmReveal({
  sessionData,
  playerId,
  revealTimeLeft,
  nickname,
  selectedAvatar,
  shuffledOptions,
  formatTime: _formatTime,
  formatRhythmTime,
}) {
  const qIndex = sessionData?.rhythm_question_index || 0;
  const question = sessionData?.quiz_data?.[qIndex];
  const me = sessionData?.players?.[playerId];
  const myAnswer = me?.rhythm_answers?.find((a) => a.questionIndex === qIndex);

  const ranked = useMemo(() => {
    return Object.values(sessionData?.players || {}).sort((a, b) => {
      if ((a.rhythm_total_attempts || 0) !== (b.rhythm_total_attempts || 0)) {
        return (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0);
      }
      return (b.rhythm_total_time || 0) - (a.rhythm_total_time || 0);
    });
  }, [sessionData?.players]);

  const myRank = ranked.findIndex((p) => p.nickname === nickname) + 1;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="bg-gray-800 px-6 py-4 flex items-center gap-3 border-b border-gray-700">
        <div className="text-3xl">{selectedAvatar}</div>
        <div>
          <div className="font-black italic uppercase text-sm">{nickname}</div>
          <div className="text-xs text-yellow-400 font-bold">
            Respuesta del Profesor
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
          <div className="bg-yellow-500/20 border border-yellow-500/40 px-4 py-2 rounded-xl text-center">
            <div className="text-xs text-yellow-400 font-bold uppercase">
              Puesto
            </div>
            <div className="text-xl font-black text-yellow-300">#{myRank}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Question + answers */}
        <div className="flex-1 p-5 overflow-y-auto border-b lg:border-b-0 lg:border-r border-gray-700">
          <MathRenderer
            as="p"
            className="text-lg md:text-xl font-bold text-white mb-5 bg-gray-800 p-4 rounded-xl border border-gray-700 leading-relaxed"
            content={question?.text}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((optObj, displayIdx) => {
              const isCorrect = optObj.originalIndex === question.correctAnswer;
              const isMine = myAnswer?.selectedOption === optObj.originalIndex;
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
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-white shrink-0 ${OPTION_COLORS[displayIdx]}`}
                  >
                    {OPTION_LABELS[displayIdx]}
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
        </div>

        {/* Ranking parcial */}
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
                  seed={p.nickname || p.avatar || "player"}
                  className="w-7 h-7 shrink-0"
                />
                <span className="font-bold text-sm flex-1 truncate">
                  {p.nickname}
                </span>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-black text-red-400 text-sm">
                    {p.rhythm_total_attempts || 0} ✖
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    Total: {formatRhythmTime(p.rhythm_total_time)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

export default ClientRhythmReveal;
