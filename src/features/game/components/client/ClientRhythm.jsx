import React, { memo } from "react";
import { Clock } from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  "from-red-600 to-red-700 border-red-500",
  "from-blue-600 to-blue-700 border-blue-500",
  "from-yellow-500 to-yellow-600 border-yellow-400",
  "from-green-600 to-green-700 border-green-500",
];

const ClientRhythm = memo(function ClientRhythm({
  feedbackOverlay,
  sessionData,
  wrongOptions,
  selectedOption,
  handleRhythmAnswer,
  shuffledOptions,
  nickname,
  playerId,
  selectedAvatar,
  qTimeLeft,
  formatTime,
  isLocked,
}) {
  const qIndex = sessionData?.rhythm_question_index || 0;
  const question = sessionData?.quiz_data?.[qIndex];
  const totalQ = sessionData?.quiz_data?.length || 0;
  const me = sessionData?.players?.[playerId];
  const myAnswersForThisQ =
    me?.rhythm_answers?.filter((a) => a.questionIndex === qIndex) || [];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col relative">
      {feedbackOverlay && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center animate-fade-in pointer-events-none p-4 ${feedbackOverlay.type === "CORRECT" ? "bg-green-900/30" : "bg-red-900/30"}`}
        >
          <div
            className={`text-[10rem] animate-bounce drop-shadow-[0_0_50px_rgba(0,0,0,0.5)] ${feedbackOverlay.type === "CORRECT" ? "text-green-500" : "text-red-500"}`}
          >
            {feedbackOverlay.emoji}
          </div>
        </div>
      )}

      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="text-3xl">
            {me?.avatarConfig ? (
              <CustomAvatar config={me.avatarConfig} className="w-12 h-12" />
            ) : (
              selectedAvatar
            )}
          </div>
          <div>
            <div className="font-black italic uppercase text-sm">
              {nickname}
            </div>
            <div className="text-xs text-violet-400 font-bold">
              🎵 Al Ritmo del Profesor
            </div>
          </div>
        </div>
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
            sessionData?.rhythm_question_duration_ms > 0 && (
              <div className="ml-4 border-l border-violet-500/30 pl-4 flex items-center gap-2">
                <Clock className="text-violet-400" />
                <span className="text-2xl font-mono font-black text-violet-300">
                  {formatTime(qTimeLeft)}
                </span>
              </div>
            )}
        </div>
      </div>

      <div
        className={`flex-1 flex flex-col p-4 md:p-8 gap-6 ${isLocked ? "pointer-events-none" : ""}`}
      >
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg">
          <MathRenderer
            as="p"
            className="text-xl md:text-2xl font-bold text-white leading-relaxed text-center"
            content={question?.text}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {shuffledOptions.map((optObj, displayIdx) => {
            const isWrong =
              wrongOptions.includes(optObj.originalIndex) ||
              myAnswersForThisQ.some(
                (a) => a.selectedOption === optObj.originalIndex && !a.correct,
              );
            return (
              <button
                key={optObj.originalIndex}
                onClick={() => handleRhythmAnswer(optObj.originalIndex)}
                disabled={
                  isLocked ||
                  !!selectedOption ||
                  isWrong ||
                  feedbackOverlay !== null
                }
                className={
                  isWrong
                    ? `bg-gray-800 border-gray-600 text-gray-500 font-bold text-lg py-5 px-4 rounded-2xl shadow-inner flex items-center gap-4 opacity-50 cursor-not-allowed`
                    : `bg-gradient-to-br ${OPTION_COLORS[displayIdx % OPTION_COLORS.length]} border text-white font-bold text-lg py-5 px-4 rounded-2xl shadow-lg flex items-center gap-4 transition-all active:scale-95 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed`
                }
              >
                <span className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center font-black text-xl shrink-0">
                  {OPTION_LABELS[displayIdx % OPTION_LABELS.length]}
                </span>
                <MathRenderer
                  as="span"
                  className="text-left"
                  content={optObj.text}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export default ClientRhythm;
