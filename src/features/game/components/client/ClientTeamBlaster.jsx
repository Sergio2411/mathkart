import React, { useMemo, useRef, useState, useEffect } from "react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import { Flame, Trophy, Swords, Sparkles, XCircle } from "lucide-react";
import { playLaserShot, playBossHit } from "../../utils/bossAudio";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  "from-red-600 to-red-700 border-red-500",
  "from-blue-600 to-blue-700 border-blue-500",
  "from-yellow-500 to-yellow-600 border-yellow-400",
  "from-green-600 to-green-700 border-green-500",
];

export default function ClientTeamBlaster({
  feedbackOverlay,
  penaltyTimeLeft,
  isPenaltyActive,
  isLocked,
  sessionData,
  wrongOptions,
  selectedOption,
  handleRacingAnswer,
  shuffledOptions,
  nickname: _nickname,
  playerId,
  allPlayers,
  isFinished,
  question,
}) {
  const me = sessionData?.players?.[playerId];
  const myTeam = me?.team || "RED";
  const season = useMemo(
    () => getSeasonTheme(sessionData?.theme),
    [sessionData?.theme],
  );

  // Nombres y estilos temáticos de equipos
  const teamInfo = useMemo(() => {
    if (season.isChristmas) {
      return {
        RED: {
          name: "Renos de Santa",
          emoji: "🦌",
          color: "#ef4444",
          text: "text-red-400",
          bg: "bg-red-600",
        },
        BLUE: {
          name: "Duendes del Polo",
          emoji: "⛄",
          color: "#10b981",
          text: "text-emerald-400",
          bg: "bg-emerald-600",
        },
      };
    }
    if (season.isHalloween) {
      return {
        RED: {
          name: "Aquelarre Calabaza",
          emoji: "🎃",
          color: "#f97316",
          text: "text-orange-400",
          bg: "bg-orange-600",
        },
        BLUE: {
          name: "Legión Fantasmal",
          emoji: "👻",
          color: "#a855f7",
          text: "text-purple-400",
          bg: "bg-purple-600",
        },
      };
    }
    return {
      RED: {
        name: "Equipo Fuego",
        emoji: "🔥",
        color: "#ef4444",
        text: "text-red-400",
        bg: "bg-red-600",
      },
      BLUE: {
        name: "Equipo Hielo",
        emoji: "⚡",
        color: "#3b82f6",
        text: "text-cyan-400",
        bg: "bg-cyan-600",
      },
    };
  }, [season.isHalloween, season.isChristmas]);

  // Cálculo de puntajes y daño de equipo
  const { redScore, blueScore } = useMemo(() => {
    let rScore = 0;
    let bScore = 0;
    const rPlayers = [];
    const bPlayers = [];

    (allPlayers || []).forEach((p) => {
      const score = p.racing_progress || 0;
      if (p.team === "BLUE") {
        bScore += score;
        bPlayers.push(p);
      } else {
        rScore += score;
        rPlayers.push(p);
      }
    });

    return {
      redScore: rScore,
      blueScore: bScore,
      redPlayers: rPlayers,
      bluePlayers: bPlayers,
    };
  }, [allPlayers]);

  const streak = me?.racing_streak || 0;
  const myProgress = me?.racing_progress || 0;
  const totalQ = sessionData?.quiz_data?.length || 10;

  // Referencias para Canvas de proyectiles en la mini arena
  const miniCanvasRef = useRef(null);
  const arenaRef = useRef(null);
  const myAvatarRef = useRef(null);
  const myBaseRef = useRef(null);
  const enemyBaseRef = useRef(null);
  const projectilesRef = useRef([]);
  const particlesRef = useRef([]);
  const prevProgressRef = useRef(myProgress);
  const prevAllProgressRef = useRef({});

  const [isShooting, setIsShooting] = useState(false);
  const [isEnemyHit, setIsEnemyHit] = useState(false);
  const [isMyBaseHit, setIsMyBaseHit] = useState(false);
  const [floatingDamages, setFloatingDamages] = useState([]);

  // Disparo personal del estudiante al responder bien
  useEffect(() => {
    if (myProgress > prevProgressRef.current) {
      setIsShooting(true);
      const resetShooting = setTimeout(() => setIsShooting(false), 700);

      playLaserShot(streak);

      if (miniCanvasRef.current) {
        const cRect = miniCanvasRef.current.getBoundingClientRect();
        const avatarEl = myAvatarRef.current;
        const enemyEl = enemyBaseRef.current;

        const isRed = myTeam === "RED";
        let startX = isRed ? cRect.width * 0.2 : cRect.width * 0.8;
        let startY = cRect.height * 0.5;
        if (avatarEl) {
          const aRect = avatarEl.getBoundingClientRect();
          startX = aRect.left + aRect.width * 0.5 - cRect.left;
          startY = aRect.top + aRect.height * 0.4 - cRect.top;
        }

        let targetX = isRed ? cRect.width * 0.85 : cRect.width * 0.15;
        let targetY = cRect.height * 0.5;
        if (enemyEl) {
          const eRect = enemyEl.getBoundingClientRect();
          targetX = eRect.left + eRect.width * 0.5 - cRect.left;
          targetY = eRect.top + eRect.height * 0.5 - cRect.top;
        }

        projectilesRef.current.push({
          x: startX,
          y: startY,
          targetX,
          targetY,
          color: isRed ? "#f97316" : "#06b6d4",
          speed: 15,
          isToEnemy: true,
          damage: myProgress - prevProgressRef.current,
          size: streak >= 4 ? 16 : streak >= 2 ? 13 : 10,
          bulletEmoji: isRed
            ? streak >= 4
              ? "☄️"
              : season.isChristmas
                ? "🎁"
                : season.isHalloween
                  ? "🎃"
                  : "🔥"
            : streak >= 4
              ? "⚡"
              : season.isChristmas
                ? "❄️"
                : season.isHalloween
                  ? "👻"
                  : "❄️",
          trail: [],
        });
      }

      return () => clearTimeout(resetShooting);
    }
    prevProgressRef.current = myProgress;
  }, [myProgress, streak, myTeam, season.isHalloween, season.isChristmas]);

  // Proyectiles de compañeros y rivales en tiempo real
  useEffect(() => {
    if (!miniCanvasRef.current) return;
    const cRect = miniCanvasRef.current.getBoundingClientRect();

    (allPlayers || []).forEach((p) => {
      if (p.id === playerId) return; // Ya manejado arriba
      const prev = prevAllProgressRef.current[p.id];
      const curr = p.racing_progress || 0;

      if (prev !== undefined && curr > prev) {
        const isSameTeam = p.team === myTeam;
        const isRed = myTeam === "RED";

        let startX = isSameTeam
          ? isRed
            ? cRect.width * 0.2
            : cRect.width * 0.8
          : isRed
            ? cRect.width * 0.8
            : cRect.width * 0.2;
        let targetX = isSameTeam
          ? isRed
            ? cRect.width * 0.85
            : cRect.width * 0.15
          : isRed
            ? cRect.width * 0.15
            : cRect.width * 0.85;
        let startY = cRect.height * (0.35 + Math.random() * 0.3);
        let targetY = cRect.height * (0.35 + Math.random() * 0.3);

        projectilesRef.current.push({
          x: startX,
          y: startY,
          targetX,
          targetY,
          color: p.team === "RED" ? "#f97316" : "#06b6d4",
          speed: 16,
          isToEnemy: isSameTeam,
          damage: curr - prev,
          size: 8,
          bulletEmoji:
            p.team === "RED"
              ? season.isChristmas
                ? "🎁"
                : season.isHalloween
                  ? "🎃"
                  : "🔥"
              : season.isChristmas
                ? "❄️"
                : season.isHalloween
                  ? "👻"
                  : "⚡",
          trail: [],
        });
      }
      prevAllProgressRef.current[p.id] = curr;
    });
  }, [allPlayers, myTeam, playerId, season.isHalloween, season.isChristmas]);

  // Bucle de animación Canvas en la mini arena (60 FPS)
  useEffect(() => {
    const canvas = miniCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const handleResize = () => {
      if (arenaRef.current && canvas) {
        canvas.width = arenaRef.current.clientWidth;
        canvas.height = arenaRef.current.clientHeight;
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Proyectiles
      for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const p = projectilesRef.current[i];
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= p.speed + 4) {
          playBossHit(2);
          if (p.isToEnemy) {
            setIsEnemyHit(true);
            setTimeout(() => setIsEnemyHit(false), 350);
          } else {
            setIsMyBaseHit(true);
            setTimeout(() => setIsMyBaseHit(false), 350);
          }

          // Partículas de explosión
          for (let k = 0; k < 12; k++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = Math.random() * 4 + 1.5;
            particlesRef.current.push({
              x: p.targetX,
              y: p.targetY,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              color: p.color,
              radius: Math.random() * 3 + 1,
              life: 18,
              maxLife: 18,
            });
          }

          // Daño flotante
          if (p.damage > 0) {
            setFloatingDamages((prev) => [
              ...prev,
              {
                id: Math.random(),
                x: p.targetX,
                y: p.targetY - 20,
                text: `+${p.damage}`,
                color: p.color,
              },
            ]);
          }

          projectilesRef.current.splice(i, 1);
        } else {
          // Estela
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          ctx.save();
          for (let t = 0; t < p.trail.length; t++) {
            const pt = p.trail[t];
            ctx.fillStyle = p.color;
            ctx.globalAlpha = ((t + 1) / p.trail.length) * 0.4;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, p.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          p.x += (dx / dist) * p.speed;
          p.y += (dy / dist) * p.speed;

          ctx.save();
          ctx.shadowBlur = 16;
          ctx.shadowColor = p.color;
          ctx.font = `${p.size * 2}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.bulletEmoji, p.x, p.y);
          ctx.restore();
        }
      }

      // 2. Partículas
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = pt.life / pt.maxLife;
          ctx.fillStyle = pt.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Limpiar daños flotantes
  useEffect(() => {
    if (floatingDamages.length > 0) {
      const timer = setTimeout(() => {
        setFloatingDamages((prev) => prev.slice(1));
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [floatingDamages]);

  return (
    <div className="min-h-screen bg-[#0a0914] text-white flex flex-col font-sans select-none relative overflow-hidden">
      {/* HEADER DE GUERRA DE EQUIPOS */}
      <header className="p-3 bg-black/70 backdrop-blur-md border-b border-white/10 shrink-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          {/* Lado Rojo */}
          <div
            className={`flex items-center gap-2 p-2 rounded-xl transition-all ${myTeam === "RED" ? "bg-red-950/80 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "opacity-75"}`}
          >
            <span className="text-2xl">{teamInfo.RED.emoji}</span>
            <div>
              <div className="text-[10px] font-black uppercase text-red-400 tracking-wider">
                {teamInfo.RED.name}
              </div>
              <div className="text-lg font-black font-mono text-white leading-tight">
                {redScore} <span className="text-xs text-red-400">pts</span>
              </div>
            </div>
          </div>

          {/* VS Central con temática */}
          <div className="flex flex-col items-center">
            <div className="px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-black text-xs uppercase tracking-widest flex items-center gap-1 shadow-lg animate-pulse">
              <Swords size={14} /> VS
            </div>
            {season.badge && (
              <span className="text-[9px] text-orange-400 font-extrabold mt-0.5 tracking-wider">
                {season.badge}
              </span>
            )}
          </div>

          {/* Lado Azul */}
          <div
            className={`flex items-center gap-2 p-2 rounded-xl transition-all ${myTeam === "BLUE" ? "bg-cyan-950/80 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]" : "opacity-75"}`}
          >
            <div className="text-right">
              <div className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                {teamInfo.BLUE.name}
              </div>
              <div className="text-lg font-black font-mono text-white leading-tight">
                {blueScore} <span className="text-xs text-cyan-400">pts</span>
              </div>
            </div>
            <span className="text-2xl">{teamInfo.BLUE.emoji}</span>
          </div>
        </div>

        {/* Mi indicador de escuadrón y racha */}
        <div className="max-w-4xl mx-auto mt-2 flex items-center justify-between text-xs px-1">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 font-bold">Tú juegas en:</span>
            <span
              className={`px-2 py-0.5 rounded-full font-black uppercase text-[11px] ${myTeam === "RED" ? "bg-red-600 text-white" : "bg-cyan-600 text-white"}`}
            >
              {teamInfo[myTeam].emoji} {teamInfo[myTeam].name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {streak >= 2 && (
              <span className="bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                <Flame size={13} /> Racha x{streak}
              </span>
            )}
            <span className="text-gray-400 font-bold">
              Pregunta{" "}
              <span className="text-white font-black">
                {Math.min(myProgress + 1, totalQ)}
              </span>{" "}
              de {totalQ}
            </span>
          </div>
        </div>
      </header>

      {/* MINI ARENA DE DISPAROS INTERACTIVA CON AVATAR Y TRAYECTORIA */}
      <div
        ref={arenaRef}
        className={`w-full h-32 sm:h-36 ${
          season.isChristmas
            ? "bg-gradient-to-b from-[#0b2416] via-[#071910] to-[#040e09]"
            : season.isHalloween
              ? "bg-gradient-to-b from-[#180b2c] via-[#100720] to-[#0a0714]"
              : "bg-gradient-to-b from-[#120f26] to-[#0a0914]"
        } border-b border-white/10 relative overflow-hidden flex items-center justify-between px-4 sm:px-12 shrink-0 select-none`}
      >
        {/* Fondo temático */}
        {season.isChristmas ? (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-cyan-200/20 blur-[2px] opacity-60" />
            <div className="absolute top-3 left-[46%] text-xs opacity-40 select-none animate-pulse">
              ❄️
            </div>
            <div className="absolute top-2 left-2 text-2xl opacity-25 select-none">
              🎄
            </div>
            <div className="absolute top-2 right-2 text-2xl opacity-25 select-none">
              🎁
            </div>
          </div>
        ) : season.isHalloween ? (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            {/* Luna miniatura de fondo */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-amber-200/20 blur-[1px] opacity-60" />
            <div className="absolute top-3 left-[46%] text-xs opacity-40 select-none animate-pulse">
              🦇
            </div>
            <div className="absolute top-2 left-2 text-2xl opacity-25 select-none">
              🕸️
            </div>
            <div className="absolute top-2 right-2 text-2xl opacity-25 select-none -scale-x-100">
              🕸️
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
            <div className="w-full h-full bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>
        )}

        {/* Canvas de proyectiles */}
        <canvas
          ref={miniCanvasRef}
          className="absolute inset-0 pointer-events-none z-20"
        />

        {/* Daño flotante en la mini arena */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {floatingDamages.map((dmg) => (
            <div
              key={dmg.id}
              style={{
                position: "absolute",
                left: `${dmg.x}px`,
                top: `${dmg.y}px`,
                animation: "floatDmg 0.9s ease-out forwards",
              }}
              className="text-xl sm:text-2xl font-black font-mono select-none drop-shadow-[0_0_8px_rgba(0,0,0,0.9)]"
            >
              <span style={{ color: dmg.color }}>{dmg.text}</span>
            </div>
          ))}
        </div>

        {/* LADO IZQUIERDO */}
        {myTeam === "RED" ? (
          /* BASE ROJA (TU BASE) CON EL AVATAR DEL ESTUDIANTE */
          <div className="flex items-center gap-2 sm:gap-3 z-10">
            <div
              ref={myBaseRef}
              className={`relative flex flex-col items-center transition-transform duration-200 ${
                isMyBaseHit
                  ? "scale-90 brightness-200 drop-shadow-[0_0_25px_#ef4444] animate-bounce"
                  : ""
              }`}
            >
              <div className="text-4xl sm:text-5xl select-none filter drop-shadow-[0_0_15px_rgba(239,68,68,0.7)]">
                {season.isChristmas
                  ? "🏰🎄"
                  : season.isHalloween
                    ? "🏰🎃"
                    : "🏰🔥"}
              </div>
              <div className="text-[10px] font-black text-red-400 uppercase mt-0.5">
                {teamInfo.RED.name}
              </div>
              <div className="absolute -top-3 px-2 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-black animate-pulse shadow">
                TU BASE
              </div>
            </div>

            {/* Avatar del estudiante disparando */}
            <div
              ref={myAvatarRef}
              className={`flex flex-col items-center bg-black/60 border border-red-500/50 p-1.5 rounded-2xl relative shadow-lg transition-all duration-200 ${
                isShooting
                  ? "scale-125 -translate-y-2 border-yellow-400 ring-2 ring-yellow-400 bg-yellow-500/30 shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                  : ""
              }`}
            >
              <span
                className="absolute -top-2 -right-1 text-xs animate-bounce"
                title="¡Tú estás aquí!"
              >
                🎯
              </span>
              {me?.avatarConfig ? (
                <CustomAvatar
                  config={me.avatarConfig}
                  className="w-10 h-10 sm:w-12 sm:h-12"
                />
              ) : (
                <span className="text-2xl sm:text-3xl">
                  {me?.avatar || "👾"}
                </span>
              )}
              <span className="text-[9px] font-black uppercase text-yellow-300 truncate max-w-[65px] mt-0.5">
                TÚ
              </span>
            </div>
          </div>
        ) : (
          /* BASE ENEMIGA ROJA */
          <div
            ref={enemyBaseRef}
            className={`relative flex flex-col items-center z-10 transition-transform duration-200 ${
              isEnemyHit
                ? "scale-90 brightness-200 drop-shadow-[0_0_25px_#ef4444] animate-bounce"
                : ""
            }`}
          >
            <div className="text-4xl sm:text-5xl select-none filter drop-shadow-[0_0_15px_rgba(239,68,68,0.7)]">
              {season.isChristmas
                ? "🏰🎄"
                : season.isHalloween
                  ? "🏰🎃"
                  : "🏰🔥"}
            </div>
            <div className="text-[10px] font-black text-red-400 uppercase mt-0.5">
              {teamInfo.RED.name}
            </div>
            <div className="text-[9px] font-bold text-gray-400 uppercase">
              BASE ENEMIGA
            </div>
          </div>
        )}

        {/* LADO DERECHO */}
        {myTeam === "BLUE" ? (
          /* BASE AZUL (TU BASE) CON EL AVATAR DEL ESTUDIANTE */
          <div className="flex items-center gap-2 sm:gap-3 z-10">
            {/* Avatar del estudiante disparando */}
            <div
              ref={myAvatarRef}
              className={`flex flex-col items-center bg-black/60 border border-cyan-500/50 p-1.5 rounded-2xl relative shadow-lg transition-all duration-200 ${
                isShooting
                  ? "scale-125 -translate-y-2 border-yellow-400 ring-2 ring-yellow-400 bg-yellow-500/30 shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                  : ""
              }`}
            >
              <span
                className="absolute -top-2 -left-1 text-xs animate-bounce"
                title="¡Tú estás aquí!"
              >
                🎯
              </span>
              {me?.avatarConfig ? (
                <CustomAvatar
                  config={me.avatarConfig}
                  className="w-10 h-10 sm:w-12 sm:h-12"
                />
              ) : (
                <span className="text-2xl sm:text-3xl">
                  {me?.avatar || "👾"}
                </span>
              )}
              <span className="text-[9px] font-black uppercase text-yellow-300 truncate max-w-[65px] mt-0.5">
                TÚ
              </span>
            </div>

            <div
              ref={myBaseRef}
              className={`relative flex flex-col items-center transition-transform duration-200 ${
                isMyBaseHit
                  ? "scale-90 brightness-200 drop-shadow-[0_0_25px_#06b6d4] animate-bounce"
                  : ""
              }`}
            >
              <div className="text-4xl sm:text-5xl select-none filter drop-shadow-[0_0_15px_rgba(6,182,212,0.7)]">
                {season.isChristmas
                  ? "🏰⛄"
                  : season.isHalloween
                    ? "🏰👻"
                    : "🏰⚡"}
              </div>
              <div className="text-[10px] font-black text-cyan-400 uppercase mt-0.5">
                {teamInfo.BLUE.name}
              </div>
              <div className="absolute -top-3 px-2 py-0.5 rounded-full bg-cyan-600 text-white text-[9px] font-black animate-pulse shadow">
                TU BASE
              </div>
            </div>
          </div>
        ) : (
          /* BASE ENEMIGA AZUL */
          <div
            ref={enemyBaseRef}
            className={`relative flex flex-col items-center z-10 transition-transform duration-200 ${
              isEnemyHit
                ? "scale-90 brightness-200 drop-shadow-[0_0_25px_#06b6d4] animate-bounce"
                : ""
            }`}
          >
            <div className="text-4xl sm:text-5xl select-none filter drop-shadow-[0_0_15px_rgba(6,182,212,0.7)]">
              {season.isChristmas
                ? "🏰⛄"
                : season.isHalloween
                  ? "🏰👻"
                  : "🏰⚡"}
            </div>
            <div className="text-[10px] font-black text-cyan-400 uppercase mt-0.5">
              {teamInfo.BLUE.name}
            </div>
            <div className="text-[9px] font-bold text-gray-400 uppercase">
              BASE ENEMIGA
            </div>
          </div>
        )}
      </div>

      {/* ÁREA DE PREGUNTA Y RESPUESTAS */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col max-w-4xl w-full mx-auto justify-center">
        {isFinished ? (
          <div className="text-center p-8 bg-black/60 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl animate-fade-in my-auto">
            <Trophy
              size={60}
              className="mx-auto text-yellow-400 animate-bounce mb-3"
            />
            <h2 className="text-2xl sm:text-3xl font-black italic uppercase text-white mb-2">
              ¡MUNICIÓN COMPLETADA!
            </h2>
            <p className="text-gray-300 text-sm max-w-md mx-auto mb-4">
              Has disparado todas tus preguntas con éxito y aportaste{" "}
              <span className="font-black text-yellow-400">
                {myProgress} puntos
              </span>{" "}
              a tu equipo.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-900/40 border border-purple-500/40 text-purple-300 font-bold text-xs animate-pulse">
              <Sparkles size={16} /> Apoyando a tu equipo en la batalla...
            </div>
          </div>
        ) : (
          <>
            {/* Texto de la Pregunta */}
            <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 mb-4 text-center shadow-xl">
              <MathRenderer
                as="div"
                className="text-lg sm:text-2xl font-black text-white leading-relaxed"
                content={question?.text}
              />
            </div>

            {/* Opciones de Disparo A, B, C, D */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
              {shuffledOptions.map((opt, displayIdx) => {
                const isSelected = selectedOption === opt.originalIndex;
                const isWrong = wrongOptions?.includes(opt.originalIndex);

                return (
                  <button
                    key={opt.originalIndex}
                    type="button"
                    disabled={isLocked || isWrong || isPenaltyActive}
                    onClick={() => handleRacingAnswer(opt.originalIndex)}
                    className={`relative p-4 rounded-2xl text-left font-bold text-base sm:text-lg flex items-center gap-3 border-2 transition-all duration-150 active:scale-95 shadow-lg ${
                      isWrong
                        ? "opacity-30 bg-gray-900 border-gray-800 cursor-not-allowed"
                        : isSelected
                          ? "bg-green-600 border-green-400 text-white scale-102 shadow-[0_0_20px_rgba(34,197,94,0.6)]"
                          : `bg-gradient-to-r ${OPTION_COLORS[displayIdx]} hover:brightness-110 cursor-pointer`
                    }`}
                  >
                    <span className="w-9 h-9 rounded-xl bg-black/30 border border-white/20 flex items-center justify-center font-black text-sm shrink-0">
                      {OPTION_LABELS[displayIdx]}
                    </span>
                    <MathRenderer
                      as="span"
                      className="flex-1 font-extrabold"
                      content={opt.text}
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* FEEDBACK OVERLAY (Acierto o Penalización) */}
      {feedbackOverlay && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 animate-in fade-in duration-150">
          <span className="text-7xl animate-bounce mb-2">
            {feedbackOverlay.emoji}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black italic uppercase text-green-400 drop-shadow">
            {feedbackOverlay.phrase}
          </h2>
          <span className="mt-2 text-sm text-yellow-300 font-bold bg-yellow-500/20 border border-yellow-500/40 px-3 py-1 rounded-full">
            ¡Disparo certero al enemigo! 💥
          </span>
        </div>
      )}

      {/* PENALTY OVERLAY SI FALLA */}
      {isPenaltyActive && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 animate-in fade-in duration-150">
          <XCircle size={70} className="text-red-400 animate-pulse mb-3" />
          <h2 className="text-3xl sm:text-4xl font-black italic uppercase text-red-400">
            ¡DISPARO FALLIDO!
          </h2>
          <p className="text-yellow-300 font-bold my-1.5 text-xs bg-black/60 px-3.5 py-1 rounded-full border border-yellow-500/30 shadow">
            🔁 Esta pregunta irá al final para darte otra oportunidad
          </p>
          <p className="text-red-200 font-bold text-xs max-w-xs">
            El cañón se recalentó. Espera el enfriamiento:
          </p>
          <span className="mt-4 text-5xl font-mono font-black text-white bg-red-900/60 px-6 py-2 rounded-2xl border border-red-500/50">
            {penaltyTimeLeft}s
          </span>
        </div>
      )}
    </div>
  );
}
