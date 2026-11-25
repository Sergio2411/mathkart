import React, { useMemo, memo } from "react";
import { getTimestampMs } from "../../../../shared/utils/firebaseUtils";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

const ClientRhythmWaiting = memo(function ClientRhythmWaiting({
  feedbackOverlay,
  selectedAvatar,
  nickname,
  timeSaved,
  qTimeLeft,
  formatTime,
  sessionData,
  formatRhythmTime,
}) {
  const getDynamicTotalTime = (p) => {
    let total = p.rhythm_total_time || 0;
    if (p.rhythm_answered_current) {
      if (p.nickname === nickname && timeSaved !== null) {
        total += timeSaved * 1000;
      } else if (
        p.rhythm_last_correct_timestamp &&
        sessionData?.rhythm_question_start
      ) {
        const start = getTimestampMs(sessionData.rhythm_question_start);
        const end = getTimestampMs(p.rhythm_last_correct_timestamp);
        if (start && end && end > start) {
          const diff = end - start;
          const duration = sessionData.rhythm_question_duration_ms || 0;
          total += Math.max(0, duration - diff);
        }
      }
    }
    return total;
  };

  const ranked = useMemo(() => {
    return Object.values(sessionData?.players || {}).sort((a, b) => {
      if ((a.rhythm_total_attempts || 0) !== (b.rhythm_total_attempts || 0)) {
        return (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0);
      }
      return getDynamicTotalTime(b) - getDynamicTotalTime(a);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getDynamicTotalTime depends on the values already listed below
  }, [
    sessionData?.players,
    nickname,
    timeSaved,
    sessionData?.rhythm_question_start,
    sessionData?.rhythm_question_duration_ms,
  ]);

  const answeredCount = Object.values(sessionData?.players || {}).filter(
    (p) => p.rhythm_answered_current,
  ).length;
  const totalPlayers = Object.keys(sessionData?.players || {}).length;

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
          <div className="text-3xl">{selectedAvatar}</div>
          <div>
            <div className="font-black italic uppercase text-sm">
              {nickname}
            </div>
            <div className="text-xs text-green-400 font-bold">
              ¡Respuesta registrada!
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          {timeSaved !== null && (
            <div className="bg-green-500/20 border border-green-500/40 px-4 py-2 rounded-xl text-center flex items-center gap-2">
              <div>
                <div className="text-xs text-green-400 font-bold uppercase">
                  Te sobraron
                </div>
                <div className="text-xl font-black text-green-300">
                  {formatTime(timeSaved)}
                </div>
              </div>
            </div>
          )}
          <div className="bg-yellow-500/20 border border-yellow-500/40 px-4 py-2 rounded-xl text-center flex items-center gap-4">
            <div>
              <div className="text-xs text-yellow-400 font-bold uppercase">
                ⚡ Tiempo Restante
              </div>
              <div className="text-xl font-black text-yellow-300">
                {formatTime(qTimeLeft)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center p-4 md:p-8">
        <h2 className="text-2xl font-black italic uppercase mb-2 text-yellow-400">
          Ranking en Vivo
        </h2>
        <p className="text-gray-400 font-bold mb-6 animate-pulse">
          Esperando a los demás pilotos... ({answeredCount}/{totalPlayers})
        </p>

        <div className="w-full max-w-2xl bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden shadow-2xl">
          <div className="p-4 space-y-2">
            {ranked.map((p, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-3 p-3 rounded-xl border ${p.nickname === nickname ? "bg-purple-600/20 border-purple-500/50 scale-[1.02] shadow-lg" : "bg-gray-900 border-gray-800"}`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${idx === 0 ? "bg-yellow-400 text-black" : idx === 1 ? "bg-gray-300 text-black" : idx === 2 ? "bg-orange-400 text-white" : "bg-gray-700 text-gray-400"}`}
                >
                  {idx + 1}
                </span>
                <CustomAvatar
                  config={p.avatarConfig}
                  seed={p.nickname || p.avatar || "player"}
                  className="w-8 h-8 shrink-0"
                />
                <span className="font-bold text-base flex-1 truncate">
                  {p.nickname}
                </span>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-black text-red-400 text-sm">
                    {p.rhythm_total_attempts || 0} ✖
                  </span>
                  <span className="text-xs text-gray-400 font-mono">
                    {formatRhythmTime(getDynamicTotalTime(p))}
                  </span>
                </div>
                {p.rhythm_answered_current ? (
                  <span
                    className="text-green-400 ml-2 animate-pulse"
                    title="Terminó"
                  >
                    ✓
                  </span>
                ) : (
                  <span className="text-gray-600 ml-2" title="Pensando...">
                    ...
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

export default ClientRhythmWaiting;
