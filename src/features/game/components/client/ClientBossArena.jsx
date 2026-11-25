import React, { useState, useEffect, useRef, useMemo } from "react";
import { getBulletConfig } from "../../utils/bossBulletConfig";
import {
  playLaserShot,
  playDragonRoar,
  playIceFreezeSound,
  playEarthquakeRumble,
} from "../../utils/bossAudio";
import { useBossProjectiles } from "../../hooks/useBossProjectiles";
import BossHeroAvatar from "./BossHeroAvatar";
import BossRenderer from "../boss/BossRenderer";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";
import { getEffectiveBossTime } from "../../utils/clientResultHelpers";

export default function ClientBossArena({
  sessionData,
  playerId,
  feedbackOverlay,
  bossRepair,
  bossIncomingAttack,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const dragonRef = useRef(null);
  const heroRef = useRef(null);

  const [isAttacking, setIsAttacking] = useState(false);
  const prevProgressRef = useRef(0);
  const isRhythmMode = sessionData?.mode === "BOSS_RHYTHM";
  const seasonTheme = useMemo(
    () => getSeasonTheme(sessionData?.theme),
    [sessionData?.theme],
  );

  const { isBossHit, isHeroHit, isRepelled, floatingHits, projectilesRef } =
    useBossProjectiles(containerRef, canvasRef);

  const totalQ = sessionData?.quiz_data?.length || 10;

  // 1. Obtener al estudiante y a los demás héroes de la sala
  const { me, myRank, otherHeroes } = useMemo(() => {
    const playersMap = sessionData?.players || {};
    const myPlayer = playersMap[playerId] || {
      nickname: "Tú",
      racing_progress: 0,
    };
    const all = Object.entries(playersMap)
      .map(([id, p]) => ({
        id,
        ...p,
        isMe: id === playerId,
      }))
      .sort((a, b) => {
        const dmgA = a.racing_progress || 0;
        const dmgB = b.racing_progress || 0;
        if (dmgB !== dmgA) return dmgB - dmgA;

        const attA =
          a.rhythm_total_attempts ?? a.racing_total_attempts ?? 999999;
        const attB =
          b.rhythm_total_attempts ?? b.racing_total_attempts ?? 999999;
        if (attA !== attB) return attA - attB;

        const mode =
          sessionData?.mode || (isRhythmMode ? "BOSS_RHYTHM" : "BOSS");
        const timeA = getEffectiveBossTime(a, mode);
        const timeB = getEffectiveBossTime(b, mode);
        return timeA - timeB;
      });

    const rank = all.findIndex((p) => p.isMe) + 1;
    const others = all.filter(
      (p) => !p.isMe && !p.is_bot && p.id !== "bot_team_blaster",
    );
    return { me: myPlayer, myRank: rank, otherHeroes: others };
  }, [sessionData?.players, playerId, sessionData?.mode, isRhythmMode]);

  // Vida del jefe personal del estudiante
  const myProgress = me?.racing_progress || 0;
  const bossMaxHp = totalQ;
  const bossCurrentHp = Math.max(0, bossMaxHp - myProgress);
  const bossHpPercent = Math.max(
    0,
    Math.min(100, (bossCurrentHp / bossMaxHp) * 100),
  );
  const isBossDefeated = bossCurrentHp === 0;
  const isBossTired = bossHpPercent < 25 && !isBossDefeated;

  // 2. Disparar ráfaga desde el estudiante hacia SU propio jefe
  const launchAttack = (damageAmount = 1) => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const heroEl = heroRef.current;
    const bossEl = dragonRef.current;

    let startX = 60;
    let startY = canvasRect.height * 0.45;

    if (heroEl) {
      const hRect = heroEl.getBoundingClientRect();
      startX = hRect.right - canvasRect.left + 4;
      startY = hRect.top + hRect.height * 0.5 - canvasRect.top;
    }

    let targetX = canvasRect.width - 60;
    let targetY = canvasRect.height * 0.45;

    if (bossEl) {
      const bRect = bossEl.getBoundingClientRect();
      targetX = bRect.left + bRect.width * 0.5 - canvasRect.left;
      targetY = bRect.top + bRect.height * 0.5 - canvasRect.top;
    }

    const streak = me?.racing_streak || 0;
    const config = getBulletConfig(streak);

    // Animación de impulso y retroceso en el avatar
    setIsAttacking(true);
    setTimeout(() => {
      setIsAttacking(false);
    }, 450);

    // Disparo de ráfaga
    const count = 2;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        playLaserShot(streak);
        projectilesRef.current.push({
          x: startX,
          y: startY + (Math.random() - 0.5) * 8,
          targetX: targetX + (Math.random() - 0.5) * 16,
          targetY: targetY + (Math.random() - 0.5) * 20,
          config,
          damage: i === 0 ? damageAmount : 0,
          trail: [],
        });
      }, i * 120);
    }
  };

  // 3. Disparar contraataque visual con proyectiles desde el JEFE hacia el ESTUDIANTE
  const launchBossCounterAttack = (type = "FIRE", onHit = null) => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const heroEl = heroRef.current;
    const bossEl = dragonRef.current;

    let startX = canvasRect.width - 60;
    let startY = canvasRect.height * 0.45;

    if (bossEl) {
      const bRect = bossEl.getBoundingClientRect();
      startX = bRect.left + bRect.width * 0.25 - canvasRect.left;
      startY = bRect.top + bRect.height * 0.5 - canvasRect.top;
    }

    let targetX = 60;
    let targetY = canvasRect.height * 0.45;

    if (heroEl) {
      const hRect = heroEl.getBoundingClientRect();
      targetX = hRect.left + hRect.width * 0.5 - canvasRect.left;
      targetY = hRect.top + hRect.height * 0.5 - canvasRect.top;
    }

    // Sonido al disparar (rugido feroz del jefe y efectos elementales)
    playDragonRoar();
    if (type === "ICE") {
      playIceFreezeSound();
    } else if (type === "EARTHQUAKE") {
      playEarthquakeRumble();
    }

    // Velocidad medida (7.5px/frame) para que el proyectil tarde ~0.55s y sea claramente visible
    const bulletSpeed = 7.5;
    const count = type === "FIRE" ? 3 : type === "ICE" ? 4 : 2;

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        projectilesRef.current.push({
          fromBoss: true,
          type,
          x: startX,
          y: startY + (Math.random() - 0.5) * 16,
          targetX: targetX + (Math.random() - 0.5) * 12,
          targetY: targetY + (Math.random() - 0.5) * 16,
          onHit: i === 0 ? onHit : null, // El primer impacto activa la penalización y efecto
          config: {
            speed: bulletSpeed,
            size: type === "EARTHQUAKE" ? 22 : type === "FIRE" ? 18 : 16,
            glowColor:
              type === "FIRE"
                ? "#ef4444"
                : type === "ICE"
                  ? "#38bdf8"
                  : "#d97706",
            coreColor:
              type === "FIRE"
                ? "#fef08a"
                : type === "ICE"
                  ? "#ffffff"
                  : "#78350f",
          },
          trail: [],
        });
      }, i * 140);
    }
  };

  // 3b. Cuando el estudiante acierta, el jefe dispara pero el estudiante lo REPELE con escudo
  const launchBossRepelAttack = () => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const heroEl = heroRef.current;
    const bossEl = dragonRef.current;

    let startX = canvasRect.width - 60;
    let startY = canvasRect.height * 0.45;

    if (bossEl) {
      const bRect = bossEl.getBoundingClientRect();
      startX = bRect.left + bRect.width * 0.25 - canvasRect.left;
      startY = bRect.top + bRect.height * 0.5 - canvasRect.top;
    }

    let targetX = 60;
    let targetY = canvasRect.height * 0.45;

    if (heroEl) {
      const hRect = heroEl.getBoundingClientRect();
      targetX = hRect.left + hRect.width * 0.5 - canvasRect.left;
      targetY = hRect.top + hRect.height * 0.5 - canvasRect.top;
    }

    const count = 2;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        projectilesRef.current.push({
          fromBoss: true,
          isRepelable: true,
          type: "FIRE",
          x: startX,
          y: startY + (Math.random() - 0.5) * 12,
          targetX: targetX + (Math.random() - 0.5) * 10,
          targetY: targetY + (Math.random() - 0.5) * 10,
          config: {
            speed: 8.5,
            size: 14,
            glowColor: "#ef4444",
            coreColor: "#fbbf24",
          },
          trail: [],
        });
      }, i * 120);
    }
  };

  // Disparar contraataque cuando se reciba bossIncomingAttack
  const lastIncomingAttackRef = useRef(null);
  useEffect(() => {
    if (
      bossIncomingAttack?.id &&
      lastIncomingAttackRef.current !== bossIncomingAttack.id
    ) {
      lastIncomingAttackRef.current = bossIncomingAttack.id;
      launchBossCounterAttack(
        bossIncomingAttack.type,
        bossIncomingAttack.onHit,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- launchBossCounterAttack is stable and should not trigger re-runs
  }, [bossIncomingAttack]);

  const animatedProgressRef = useRef(me?.racing_progress || 0);

  // 4. Detectar aciertos del estudiante (sincronización con Firebase o cambios externos)
  useEffect(() => {
    const currProg = me?.racing_progress || 0;
    const animProg = animatedProgressRef.current;

    // Solo disparar si el progreso en Firestore superó lo que ya animamos de inmediato
    if (currProg > animProg) {
      const diff = currProg - animProg;
      launchAttack(diff);
      setTimeout(() => {
        launchBossRepelAttack();
      }, 550);
    }
    animatedProgressRef.current = Math.max(animProg, currProg);
    prevProgressRef.current = currProg;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- launchAttack/launchBossRepelAttack are stable functions from refs
  }, [me?.racing_progress]);

  // Si el estudiante recibe feedback correcto inmediato, disparar de inmediato sin esperar 1.5s
  const lastOverlayRef = useRef(null);
  useEffect(() => {
    if (
      feedbackOverlay?.type === "CORRECT" &&
      lastOverlayRef.current !== "CORRECT"
    ) {
      animatedProgressRef.current = Math.max(
        animatedProgressRef.current,
        (me?.racing_progress || 0) + 1,
      );
      launchAttack(1);
      setTimeout(() => {
        launchBossRepelAttack();
      }, 550);
    }
    lastOverlayRef.current = feedbackOverlay?.type;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- launchAttack/launchBossRepelAttack are stable functions from refs
  }, [feedbackOverlay, me?.racing_progress]);

  const streak = me?.racing_streak || 0;
  const config = getBulletConfig(streak);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative flex flex-col justify-between p-3 select-none overflow-hidden ${
        seasonTheme.isChristmas
          ? "bg-gradient-to-r from-slate-950 via-zinc-900 to-emerald-950/90 border-b-2 border-emerald-500/40"
          : seasonTheme.isHalloween
            ? "bg-gradient-to-r from-slate-950 via-zinc-900 to-orange-950/90 border-b-2 border-orange-500/40"
            : "bg-gradient-to-r from-slate-950 via-zinc-900 to-red-950/90 border-b-2 border-red-500/40"
      }`}
    >
      {/* Canvas 2D para proyectiles balísticos en tiempo real */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-20"
      />

      {/* Números flotantes de daño sobre el jefe */}
      {floatingHits.map((hit) => (
        <div
          key={hit.id}
          style={{ left: hit.x, top: hit.y }}
          className="absolute z-30 pointer-events-none font-black text-lg animate-float-fade"
        >
          <span
            style={{ color: hit.color, textShadow: "0 0 10px rgba(0,0,0,0.9)" }}
            className="tracking-tighter"
          >
            {hit.text}
          </span>
        </div>
      ))}

      {/* ZONA DE DUELO PRINCIPAL: HÉROE VS SU JEFE */}
      <div className="flex-1 w-full flex items-center justify-between px-2 sm:px-8 z-10">
        {/* LADO IZQUIERDO: EL HÉROE DEL ESTUDIANTE */}
        <div className="flex flex-col items-center justify-center">
          <BossHeroAvatar
            hero={{ ...me, id: playerId, isMe: true }}
            idx={Math.max(0, myRank - 1)}
            isMe={true}
            isAttacking={isAttacking}
            isHeroHit={isHeroHit}
            isRepelled={isRepelled}
            bossRepair={bossRepair}
            config={config}
            streak={streak}
            isRhythmMode={isRhythmMode}
            heroRef={heroRef}
          />
        </div>

        {/* LADO DERECHO: EL JEFE PERSONAL DEL ESTUDIANTE CON SU BARRA DE VIDA */}
        <div className="flex flex-col items-center justify-center max-w-[210px] sm:max-w-xs w-full">
          {/* BARRA DE VIDA DEL JEFE */}
          <div className="w-full flex items-center justify-between text-[10px] sm:text-xs font-black mb-1 px-1">
            <span className="text-red-400 uppercase tracking-wider flex items-center gap-1 font-bold">
              <span>{seasonTheme.boss.emoji}</span>
              <span className="truncate max-w-[90px] sm:max-w-[130px]">
                {seasonTheme.boss.name}
              </span>
            </span>
            <span className="text-yellow-400 font-mono text-[11px] sm:text-xs font-bold">
              {bossCurrentHp}/{bossMaxHp} HP
            </span>
          </div>
          <div className="w-full h-3 sm:h-3.5 bg-gray-950 rounded-full overflow-hidden border border-red-500/50 relative shadow-inner p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out shadow-[0_0_10px_rgba(239,68,68,0.8)] ${
                seasonTheme.isChristmas
                  ? "bg-gradient-to-r from-red-600 via-emerald-500 to-green-400"
                  : "bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400"
              }`}
              style={{ width: `${bossHpPercent}%` }}
            />
          </div>

          {/* SPRITE DEL JEFE (RENDERIZADO CON SVG DINÁMICO) */}
          <div
            ref={dragonRef}
            className={`relative transition-transform duration-200 cursor-pointer mt-1 ${
              isBossHit
                ? "scale-110 brightness-150 filter drop-shadow-[0_0_20px_rgba(239,68,68,0.9)]"
                : isBossDefeated
                  ? "grayscale opacity-30 scale-90"
                  : bossRepair?.active
                    ? "scale-105 filter drop-shadow-[0_0_25px_rgba(239,68,68,0.95)]"
                    : isBossTired
                      ? "filter drop-shadow-[0_0_15px_rgba(234,179,8,0.6)]"
                      : `filter ${
                          seasonTheme.isChristmas
                            ? "drop-shadow-[0_0_18px_rgba(34,197,94,0.85)]"
                            : seasonTheme.isHalloween
                              ? "drop-shadow-[0_0_18px_rgba(249,115,22,0.8)]"
                              : "drop-shadow-[0_0_18px_rgba(220,38,38,0.6)]"
                        }`
            }`}
          >
            <BossRenderer
              hpPercent={bossHpPercent}
              isTired={isBossTired}
              isHit={isBossHit}
              isDefeated={isBossDefeated}
              isAttacking={bossRepair?.active ? bossRepair.type : null}
              theme={seasonTheme}
              className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32"
            />
            {isBossHit && !isBossDefeated && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-2xl animate-ping">
                💥
              </div>
            )}
            {isBossDefeated && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-3xl sm:text-4xl animate-bounce">
                  {seasonTheme.boss.defeatEmoji}
                </span>
              </div>
            )}
          </div>

          <div
            className={`mt-1 px-2.5 py-0.5 rounded-full bg-black/80 border text-[9px] sm:text-[10px] font-black tracking-wider flex items-center gap-1 ${
              isBossDefeated
                ? "border-green-500/60 text-green-300"
                : isBossTired
                  ? "border-yellow-500/60 text-yellow-300 animate-pulse"
                  : bossRepair?.active
                    ? "border-red-500 text-red-300 animate-bounce"
                    : seasonTheme.colors?.border ||
                      "border-orange-500/40 text-orange-300"
            }`}
          >
            {isBossDefeated ? (
              "¡JEFE DERROTADO!"
            ) : isBossTired ? (
              <span>😫 JEFE CANSADO (&lt;25%)</span>
            ) : bossRepair?.active ? (
              bossRepair.type === "FIRE" ? (
                <span>🔥 ¡LANZANDO FUEGO!</span>
              ) : bossRepair.type === "ICE" ? (
                <span>❄️ ¡CONGELANDO!</span>
              ) : (
                <span>⚡ ¡TERREMOTO!</span>
              )
            ) : (
              "TU JEFE"
            )}
          </div>
        </div>
      </div>

      {/* COMPAÑEROS DE SALA (TICKER EN VIVO DE SUS JEFES) */}
      {otherHeroes.length > 0 && (
        <div className="w-full flex items-center gap-1.5 overflow-x-auto custom-scrollbar py-0.5 px-1 z-20 pointer-events-auto bg-black/50 backdrop-blur-xs rounded-xl border border-white/10 shrink-0">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider shrink-0 pl-1">
            Compañeros:
          </span>
          {otherHeroes.map((h) => {
            const hProgress = h.racing_progress || 0;
            const hDefeated = hProgress >= totalQ;
            return (
              <div
                key={h.id}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[9px] font-bold shrink-0 transition-all ${
                  hDefeated
                    ? "bg-green-950/80 border-green-500/50 text-green-300"
                    : "bg-gray-900/80 border-gray-700/60 text-gray-300"
                }`}
              >
                <span>{h.avatar || "👾"}</span>
                <span className="max-w-[65px] truncate">{h.nickname}</span>
                <span className="font-mono text-yellow-400 font-extrabold">
                  {hDefeated ? "👑 Derrotado" : `${hProgress}/${totalQ}`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
