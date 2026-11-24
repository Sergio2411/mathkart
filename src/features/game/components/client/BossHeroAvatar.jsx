import React from "react";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function BossHeroAvatar({
  hero,
  idx,
  isMe,
  isAttacking,
  isHeroHit = false,
  isRepelled = false,
  bossRepair = null,
  config,
  streak,
  isRhythmMode,
  heroRef,
}) {
  const progress = hero.racing_progress || 0;

  let streakLevel = 0;
  if (streak >= 6) streakLevel = 3;
  else if (streak >= 4) streakLevel = 2;
  else if (streak >= 2) streakLevel = 1;

  const isUnderAttack = isMe && bossRepair?.active;

  return (
    <div
      ref={heroRef}
      className={`relative flex flex-col items-center group transition-transform duration-150 ${
        isAttacking
          ? "scale-110 translate-x-2"
          : isHeroHit
            ? "scale-90 -translate-x-3 brightness-150 filter drop-shadow-[0_0_25px_rgba(239,68,68,0.95)]"
            : isRepelled
              ? "scale-110 brightness-125"
              : isUnderAttack && bossRepair.type === "EARTHQUAKE"
                ? "animate-screen-quake filter drop-shadow-[0_0_20px_rgba(245,158,11,0.9)]"
                : isUnderAttack && bossRepair.type === "ICE"
                  ? "filter brightness-125 saturate-50 hue-rotate-180 drop-shadow-[0_0_20px_rgba(6,182,212,0.9)]"
                  : isUnderAttack && bossRepair.type === "FIRE"
                    ? "animate-pulse filter drop-shadow-[0_0_25px_rgba(239,68,68,1)]"
                    : ""
      }`}
    >
      {/* Insignia Compacta de Daño en la Cabeza */}
      <div className="mb-1 flex items-center gap-1 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/10 shadow-md text-[10px] font-black text-white">
        {idx === 0 && <span title="1er Lugar">🥇</span>}
        {idx === 1 && <span title="2do Lugar">🥈</span>}
        {idx === 2 && <span title="3er Lugar">🥉</span>}
        <span className="text-yellow-400">{progress} 💥</span>
        {streak >= 2 && (
          <span className={`text-[9px] font-bold ${config.textColor}`}>
            {config.icon}x{streak}
          </span>
        )}
        {isRhythmMode && (
          <span
            className={`ml-1 text-[8px] px-1 py-0.2 rounded-full font-bold ${
              hero.rhythm_answered_current
                ? "bg-emerald-500 text-black animate-pulse"
                : "bg-gray-800 text-gray-400"
            }`}
          >
            {hero.rhythm_answered_current ? "✓ Listo" : "..."}
          </span>
        )}
      </div>

      {/* Avatar con Aura según Racha */}
      <div
        className={`relative rounded-full transition-all duration-300 ${
          streakLevel === 3
            ? "hero-aura-3"
            : streakLevel === 2
              ? "hero-aura-2"
              : streakLevel === 1
                ? "hero-aura-1"
                : "filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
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

        {hero.avatarConfig ? (
          <CustomAvatar
            config={hero.avatarConfig}
            seed={hero.avatar || hero.id}
            className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform ${
              isAttacking ? "rotate-6 scale-110" : ""
            }`}
          />
        ) : (
          <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl">
            {hero.avatar || "👾"}
          </div>
        )}

        {/* Escudo de repele */}
        {isRepelled && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="w-full h-full rounded-full border-4 border-green-400 bg-green-400/20 animate-ping" />
            <span className="absolute text-2xl sm:text-3xl animate-bounce">
              🛡️
            </span>
          </div>
        )}

        {/* Overlay de estado de ataque sobre el héroe (sólo activo tras impacto de bala) */}
        {isUnderAttack && bossRepair.type === "ICE" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none rounded-full bg-cyan-400/50 border-2 border-cyan-300 backdrop-blur-[2px] shadow-[0_0_20px_rgba(6,182,212,0.9)] animate-pulse">
            <span className="text-2xl sm:text-3xl select-none">🧊</span>
          </div>
        )}
        {isUnderAttack && bossRepair.type === "FIRE" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="absolute inset-0 rounded-full bg-red-600/30 border-2 border-red-500 animate-ping opacity-75" />
            <span className="text-2xl sm:text-3xl drop-shadow-[0_0_15px_rgba(239,68,68,1)] animate-bounce select-none">
              🔥
            </span>
          </div>
        )}
        {isUnderAttack && bossRepair.type === "EARTHQUAKE" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <span className="text-xl sm:text-2xl select-none animate-bounce">
              ⚡
            </span>
            <span className="absolute -bottom-1 text-base select-none">🪨</span>
          </div>
        )}
      </div>

      {/* Identificador exclusivo "TÚ" con nombre integrado para evitar etiquetas duplicadas */}
      {isMe ? (
        <div className="mt-1 px-2.5 py-0.5 rounded-full bg-yellow-400 text-black text-[10px] font-black uppercase tracking-wider shadow-[0_1px_4px_rgba(0,0,0,0.8)] leading-tight select-none flex items-center gap-1">
          <span className="bg-black text-yellow-300 px-1 py-0.2 rounded-full text-[8px] font-extrabold">
            TÚ
          </span>
          <span className="truncate max-w-[85px] sm:max-w-[110px]">
            {hero.nickname || "Héroe"}
          </span>
        </div>
      ) : (
        hero.nickname && (
          <div className="mt-1 px-2 py-0.5 rounded-full bg-black/80 border border-white/10 text-gray-300 text-[10px] font-bold truncate max-w-[90px]">
            {hero.nickname}
          </div>
        )
      )}
    </div>
  );
}
