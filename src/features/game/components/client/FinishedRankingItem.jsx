import React from "react";
import { Shield, Sparkles, Target, Zap } from "lucide-react";
import { cn } from "../../../../shared/utils/tailwind";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import {
  getRPGPoints,
  getAccumulatedTime,
} from "../../utils/clientResultHelpers";

export default function FinishedRankingItem({
  player: p,
  index: idx,
  isUnfinished,
  isBoss,
  isDictado,
  isRacing,
  sessionData,
  nickname,
  formatAccumulatedTime,
  formatRhythmTime,
}) {
  const rpg = getRPGPoints(p, isRacing, isBoss, isDictado);
  const streak = p.racing_streak || 0;
  let streakLevel = 0;
  if (streak >= 6) streakLevel = 3;
  else if (streak >= 4) streakLevel = 2;
  else if (streak >= 2) streakLevel = 1;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-stretch sm:items-center p-4 rounded-2xl border transition-all",
        p.nickname === nickname
          ? "bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)] scale-[1.01]"
          : "bg-gray-800 border-gray-700 hover:bg-gray-700/50",
        isUnfinished && "opacity-75 grayscale-[0.2]",
      )}
    >
      <div className="flex items-center flex-1 min-w-0">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center font-black italic text-lg mr-4 shrink-0",
            !isUnfinished && idx === 0 && "bg-yellow-400 text-black",
            !isUnfinished && idx === 1 && "bg-gray-300 text-black",
            !isUnfinished && idx === 2 && "bg-amber-600 text-white",
            (isUnfinished || idx > 2) && "bg-gray-700 text-gray-400",
          )}
        >
          {idx + 1}
        </div>

        {isBoss ? (
          <div className="relative mr-3 sm:mr-4 shrink-0 flex items-center justify-center">
            <div
              className={`relative rounded-full transition-all duration-300 p-0.5 ${
                streakLevel === 3
                  ? "hero-aura-3"
                  : streakLevel === 2
                    ? "hero-aura-2"
                    : streakLevel === 1
                      ? "hero-aura-1"
                      : "filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
              }`}
            >
              {streakLevel === 2 && <div className="aura-heartbeat-ring" />}
              {streakLevel === 3 && (
                <div className="star-sparkle-container">
                  <span className="star-sparkle star-sparkle-1">✨</span>
                  <span className="star-sparkle star-sparkle-2">⭐</span>
                  <span className="star-sparkle star-sparkle-3">✨</span>
                  <span className="star-sparkle star-sparkle-4">🌟</span>
                </div>
              )}
              {p.avatarConfig ? (
                <CustomAvatar
                  config={p.avatarConfig}
                  seed={p.nickname || p.avatar || "player"}
                  className="w-10 h-10 sm:w-12 sm:h-12"
                />
              ) : (
                <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl">
                  {p.avatar || "👾"}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="ml-2 mr-4 shrink-0">
            <CustomAvatar
              config={p.avatarConfig}
              seed={p.nickname || p.avatar || "player"}
              className="w-10 h-10"
            />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="font-black italic uppercase text-lg break-words whitespace-normal leading-tight pr-2">
            {p.nickname}
          </div>
          <div className="flex gap-2 mt-1 flex-wrap">
            {rpg.int > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-blue-300 bg-blue-500/20 px-2 py-0.5 rounded-full">
                <Sparkles size={10} /> +{rpg.int} INT
              </span>
            )}
            {rpg.vel > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-yellow-300 bg-yellow-500/20 px-2 py-0.5 rounded-full">
                <Zap size={10} /> +{rpg.vel} VEL
              </span>
            )}
            {rpg.prec > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-green-300 bg-green-500/20 px-2 py-0.5 rounded-full">
                <Target size={10} /> +{rpg.prec} PREC
              </span>
            )}
            {rpg.str > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-red-300 bg-red-500/20 px-2 py-0.5 rounded-full">
                <Shield size={10} /> +{rpg.str} FZA
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4 sm:gap-6 items-center shrink-0 mt-3 sm:mt-0 justify-end border-t sm:border-t-0 border-gray-700/50 pt-3 sm:pt-0">
        {isBoss ? (
          <>
            <div className="flex flex-col items-center w-16 sm:w-20">
              <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                Daño
              </span>
              <span className="text-red-400 text-lg sm:text-xl font-black drop-shadow-md">
                {`${p.racing_progress || 0} 💥`}
              </span>
              <span className="hidden sm:block text-[9px] text-gray-400 uppercase tracking-widest">
                Daño
              </span>
            </div>
            <div className="flex flex-col items-center w-16 sm:w-20">
              <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                Intentos
              </span>
              <div className="text-yellow-400 font-mono text-sm sm:text-base bg-yellow-400/10 rounded-lg py-1 px-2 text-center w-full">
                {p.rhythm_total_attempts || p.racing_total_attempts || 0} 🎯
              </div>
            </div>
            <div className="flex flex-col items-end w-20 sm:w-24">
              <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                Tiempo
              </span>
              <div className="text-green-400 font-mono font-bold text-sm sm:text-base bg-green-400/10 rounded-lg py-1 px-2 text-right w-full">
                {sessionData?.mode === "BOSS_RHYTHM"
                  ? p.rhythm_total_time && p.rhythm_total_time > 0
                    ? formatRhythmTime(p.rhythm_total_time)
                    : "--"
                  : getAccumulatedTime(p) < 999999
                    ? formatAccumulatedTime(getAccumulatedTime(p))
                    : "--"}
              </div>
            </div>
          </>
        ) : isDictado ? (
          <div className="flex flex-col items-end">
            <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
              Puntos
            </span>
            <div className="text-blue-400 font-black italic font-mono text-lg sm:text-xl w-20 sm:w-24 text-right bg-blue-400/10 rounded-lg py-1 px-2">
              {p.dictado_total_score || 0} pts
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center">
              <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                Intentos
              </span>
              <div className="text-red-400 font-bold text-lg sm:text-xl w-20 sm:w-24 text-center bg-red-400/10 rounded-lg py-1">
                {isRacing
                  ? `${p.racing_total_attempts || 0}`
                  : `${p.rhythm_total_attempts || 0} ✖`}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                Tiempo
              </span>
              <div className="text-green-400 font-black italic font-mono text-lg sm:text-xl w-24 text-right bg-green-400/10 rounded-lg py-1 px-2">
                {isRacing
                  ? formatAccumulatedTime(getAccumulatedTime(p))
                  : formatRhythmTime(p.rhythm_total_time)}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
