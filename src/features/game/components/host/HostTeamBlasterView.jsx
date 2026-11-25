import React, { useState, useEffect, useRef, useMemo } from "react";
import { safeUpdateDoc } from "../../../../shared/utils/firebaseUtils";
import { doc, deleteField } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import { Swords, X } from "lucide-react";
import { playLaserShot, playBossHit } from "../../utils/bossAudio";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";

export default function HostTeamBlasterView({
  sessionId,
  sessionData,
  players = [],
  handleKickPlayer,
  setShowManageStudents,
  renderManageModal,
}) {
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
          fort: "🏰🎄",
          color: "#ef4444",
          text: "text-red-400",
          bg: "bg-red-600",
        },
        BLUE: {
          name: "Duendes del Polo",
          emoji: "⛄",
          fort: "🏰⛄",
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
          fort: "🏰🎃",
          color: "#f97316",
          text: "text-orange-400",
          bg: "bg-orange-600",
        },
        BLUE: {
          name: "Legión Fantasmal",
          emoji: "👻",
          fort: "🏰👻",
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
        fort: "🏰🔥",
        color: "#ef4444",
        text: "text-red-400",
        bg: "bg-red-600",
      },
      BLUE: {
        name: "Equipo Hielo",
        emoji: "⚡",
        fort: "🏰⚡",
        color: "#06b6d4",
        text: "text-cyan-400",
        bg: "bg-cyan-600",
      },
    };
  }, [season.isHalloween, season.isChristmas]);

  // Separar jugadores y calcular estadísticas
  const { redPlayers, bluePlayers, redScore, blueScore } = useMemo(() => {
    let rScore = 0;
    let bScore = 0;
    const rList = [];
    const bList = [];

    players.forEach((p) => {
      const score = p.racing_progress || 0;
      if (p.team === "BLUE") {
        bScore += score;
        bList.push(p);
      } else {
        rScore += score;
        rList.push(p);
      }
    });

    rList.sort((a, b) => (b.racing_progress || 0) - (a.racing_progress || 0));
    bList.sort((a, b) => (b.racing_progress || 0) - (a.racing_progress || 0));

    return {
      redPlayers: rList,
      bluePlayers: bList,
      redScore: rScore,
      blueScore: bScore,
    };
  }, [players]);

  // Referencias para Canvas de proyectiles y elementos DOM
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const redCastleRef = useRef(null);
  const blueCastleRef = useRef(null);
  const playerRefs = useRef({});
  const projectilesRef = useRef([]);
  const particlesRef = useRef([]);
  const prevProgressRef = useRef({});
  const [isRedHit, setIsRedHit] = useState(false);
  const [isBlueHit, setIsBlueHit] = useState(false);
  const [attackingHeroIds, setAttackingHeroIds] = useState(new Set());
  const [floatingDamages, setFloatingDamages] = useState([]);

  // 1. Detección de balance de equipos y gestión del Bot de relleno
  useEffect(() => {
    if (!sessionId || !sessionData || sessionData.status !== "RACING") return;

    // Filtrar solo jugadores humanos
    const humanPlayers = players.filter(
      (p) => !p.is_bot && p.id !== "bot_team_blaster",
    );
    const humanRed = humanPlayers.filter((p) => p.team !== "BLUE");
    const humanBlue = humanPlayers.filter((p) => p.team === "BLUE");

    const botPlayer = players.find(
      (p) => p.is_bot || p.id === "bot_team_blaster",
    );

    // Si hay desnivel entre equipos (ej. total de humanos es impar)
    if (humanRed.length !== humanBlue.length) {
      const neededTeam = humanRed.length < humanBlue.length ? "RED" : "BLUE";

      // Si no existe el bot o si está asignado al equipo que ya tiene más
      if (!botPlayer || botPlayer.team !== neededTeam) {
        const botNickname =
          neededTeam === "RED"
            ? season.isChristmas
              ? "🤖 Reno-Bot"
              : season.isHalloween
                ? "🤖 Calabaza-Bot"
                : "🤖 Fuego-Bot"
            : season.isChristmas
              ? "🤖 Duende-Bot"
              : season.isHalloween
                ? "🤖 Fantasma-Bot"
                : "🤖 Hielo-Bot";

        safeUpdateDoc(doc(db, "sessions", sessionId), {
          "players.bot_team_blaster": {
            id: "bot_team_blaster",
            nickname: botNickname,
            is_bot: true,
            team: neededTeam,
            avatar: "🤖",
            avatarConfig: {
              base: "robot",
              head: "antenna",
              face: "cyber_smile",
              color: neededTeam === "RED" ? "#f97316" : "#06b6d4",
            },
            racing_progress: botPlayer?.racing_progress || 0,
            racing_total_attempts: botPlayer?.racing_total_attempts || 0,
            racing_streak: botPlayer?.racing_streak || 0,
            racing_finished: (botPlayer?.racing_progress || 0) >= 10,
            joined_at: botPlayer?.joined_at || new Date().toISOString(),
          },
        });
      }
    } else {
      // Si los equipos humanos están perfectamente nivelados y existe un bot, lo removemos
      if (botPlayer) {
        safeUpdateDoc(doc(db, "sessions", sessionId), {
          "players.bot_team_blaster": deleteField(),
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sessionData is read inside effect but only status/players/theme should trigger it
  }, [
    sessionId,
    sessionData?.status,
    players,
    season.isHalloween,
    season.isChristmas,
  ]);

  // 2. Temporizador de disparo del Bot (1 proyectil cada 45 segundos, máx 10)
  const hasBot = Boolean(
    players.find((p) => p.is_bot || p.id === "bot_team_blaster"),
  );
  const botRacingProgress =
    sessionData?.players?.bot_team_blaster?.racing_progress;
  useEffect(() => {
    if (!sessionId || sessionData?.status !== "RACING") return;

    const bot = players.find((p) => p.is_bot || p.id === "bot_team_blaster");
    if (!bot) return;

    const currentProg = bot.racing_progress || 0;
    if (currentProg >= 10) return;

    const timer = setTimeout(() => {
      const latestBot = sessionData?.players?.bot_team_blaster;
      if (!latestBot) return;

      const p = latestBot.racing_progress || 0;
      if (p < 10) {
        const next = p + 1;
        safeUpdateDoc(doc(db, "sessions", sessionId), {
          "players.bot_team_blaster.racing_progress": next,
          "players.bot_team_blaster.racing_total_attempts": next,
          "players.bot_team_blaster.racing_streak": 1,
          "players.bot_team_blaster.racing_finished": next >= 10,
        });
      }
    }, 45000); // 45 segundos por disparo

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- players and bot_team_blaster are intentionally omitted to avoid resetting the 45s timer
  }, [sessionId, sessionData?.status, hasBot, botRacingProgress]);

  // Detectar nuevos aciertos para disparar proyectiles desde el avatar al castillo enemigo
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const cRect = canvas.getBoundingClientRect();

    players.forEach((p) => {
      const prev = prevProgressRef.current[p.id];
      const curr = p.racing_progress || 0;

      if (prev !== undefined && curr > prev) {
        const isRed = p.team !== "BLUE";
        const playerEl = playerRefs.current[p.id];
        const targetCastleEl = isRed
          ? blueCastleRef.current
          : redCastleRef.current;

        // Posición exacta del avatar que disparó
        let startX = isRed ? cRect.width * 0.25 : cRect.width * 0.75;
        let startY = cRect.height * 0.7;
        if (playerEl) {
          const pRect = playerEl.getBoundingClientRect();
          startX = pRect.left + pRect.width * 0.5 - cRect.left;
          startY = pRect.top + pRect.height * 0.35 - cRect.top;
        }

        // Posición exacta del castillo enemigo
        let targetX = isRed ? cRect.width * 0.75 : cRect.width * 0.25;
        let targetY = cRect.height * 0.3;
        if (targetCastleEl) {
          const tRect = targetCastleEl.getBoundingClientRect();
          targetX = tRect.left + tRect.width * 0.5 - cRect.left;
          targetY = tRect.top + tRect.height * 0.5 - cRect.top;
        }

        // Animación de impulso y retroceso en el avatar
        setAttackingHeroIds((prevSet) => new Set(prevSet).add(p.id));
        setTimeout(() => {
          setAttackingHeroIds((prevSet) => {
            const next = new Set(prevSet);
            next.delete(p.id);
            return next;
          });
        }, 700);

        const streak = p.racing_streak || 0;
        playLaserShot(streak);

        // Lanzar 2 proyectiles rápidos con ligera dispersión
        const bulletCount = 2;
        for (let b = 0; b < bulletCount; b++) {
          setTimeout(() => {
            const spreadX = (Math.random() - 0.5) * 20;
            const spreadY = (Math.random() - 0.5) * 20;
            projectilesRef.current.push({
              x: startX,
              y: startY,
              targetX: targetX + spreadX,
              targetY: targetY + spreadY,
              color: isRed ? "#f97316" : "#06b6d4",
              speed: 19,
              isToBlue: isRed,
              damage: b === 0 ? curr - prev : 0,
              size: streak >= 4 ? 16 : streak >= 2 ? 12 : 9,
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
          }, b * 110);
        }
      }
      prevProgressRef.current[p.id] = curr;
    });
  }, [players, season.isHalloween, season.isChristmas]);

  // Bucle de renderizado del Canvas (60 FPS) con estelas y partículas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const handleResize = () => {
      if (containerRef.current && canvas) {
        canvas.width = containerRef.current.clientWidth;
        canvas.height = containerRef.current.clientHeight;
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
          // Impacto en el castillo enemigo
          playBossHit(2);
          if (p.isToBlue) {
            setIsBlueHit(true);
            setTimeout(() => setIsBlueHit(false), 350);
          } else {
            setIsRedHit(true);
            setTimeout(() => setIsRedHit(false), 350);
          }

          // Partículas de explosión en el castillo
          for (let k = 0; k < 14; k++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = Math.random() * 5 + 2;
            particlesRef.current.push({
              x: p.targetX,
              y: p.targetY,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              color: p.color,
              radius: Math.random() * 3.5 + 1.5,
              life: 22,
              maxLife: 22,
            });
          }

          // Daño flotante sobre el castillo impactado
          if (p.damage > 0) {
            setFloatingDamages((prev) => [
              ...prev,
              {
                id: Math.random(),
                x: p.targetX,
                y: p.targetY - 30,
                text: `+${p.damage}`,
                color: p.color,
              },
            ]);
          }

          projectilesRef.current.splice(i, 1);
        } else {
          // Guardar estela
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          // Dibujar estela brillante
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

          // Avanzar proyectil
          p.x += (dx / dist) * p.speed;
          p.y += (dy / dist) * p.speed;

          // Dibujar emoji del proyectil con brillo
          ctx.save();
          ctx.shadowBlur = 20;
          ctx.shadowColor = p.color;
          ctx.font = `${p.size * 2}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.bulletEmoji, p.x, p.y);
          ctx.restore();
        }
      }

      // 2. Partículas de impacto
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
          ctx.shadowBlur = 10;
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
    <div
      ref={containerRef}
      className={`min-h-screen ${
        season.isChristmas
          ? "bg-gradient-to-b from-[#051a11] via-[#082619] to-[#04120c]"
          : season.isHalloween
            ? "bg-gradient-to-b from-[#06030e] via-[#110722] to-[#18070e]"
            : "bg-[#07060f]"
      } text-white flex flex-col font-sans select-none relative overflow-hidden`}
    >
      {/* HEADER SUPERIOR */}
      <header className="p-4 bg-black/70 backdrop-blur-md border-b border-white/10 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-500/20 border border-yellow-500/40 rounded-xl text-yellow-300">
            <Swords size={22} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black italic uppercase tracking-wider text-white flex items-center gap-2">
              BATALLA POR EQUIPOS
              {season.badge && (
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-black not-italic tracking-widest border ${
                    season.colors?.tagBg ||
                    "bg-orange-500/20 text-orange-400 border-orange-500/40"
                  }`}
                >
                  {season.badge}
                </span>
              )}
            </h1>
            <p className="text-xs text-gray-400 font-bold">
              Cada respuesta correcta dispara munición a la fortaleza rival
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {sessionData?.group_id && (
            <button
              onClick={() => setShowManageStudents(true)}
              className="bg-indigo-600/80 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition"
            >
              👥 Lista
            </button>
          )}

          <button
            onClick={() =>
              safeUpdateDoc(doc(db, "sessions", sessionId), {
                status: "FINISHED",
              })
            }
            className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black px-4 py-1.5 rounded-xl text-xs uppercase tracking-wider shadow-lg transition"
          >
            🛑 Terminar Partida
          </button>
        </div>
      </header>

      {/* MARCADOR GIGANTE CENTRAL */}
      <div className="bg-black/50 border-b border-white/10 py-3 px-6 flex items-center justify-center gap-8 sm:gap-16 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{teamInfo.RED.emoji}</span>
          <div>
            <div className="text-xs uppercase font-black text-red-400 tracking-wider">
              {teamInfo.RED.name}
            </div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-white">
              {redScore} <span className="text-sm text-red-400">pts</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-black text-sm uppercase tracking-widest animate-pulse">
          VS
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs uppercase font-black text-cyan-400 tracking-wider">
              {teamInfo.BLUE.name}
            </div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-white">
              {blueScore} <span className="text-sm text-cyan-400">pts</span>
            </div>
          </div>
          <span className="text-3xl">{teamInfo.BLUE.emoji}</span>
        </div>
      </div>

      {/* ARENA DE COMBATE SPLIT CON CANVAS DE DISPAROS */}
      <div className="flex-1 relative flex items-center justify-between p-6 sm:p-12 overflow-hidden">
        {/* WALLPAPER TEMÁTICO DE TEMPORADA */}
        {season.isChristmas ? (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            {/* Resplandor navideño (Gradientes verde esmeralda y rojo rubí) */}
            <div className="absolute top-0 left-0 w-[550px] h-[550px] bg-red-600/15 rounded-full filter blur-[130px]" />
            <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-emerald-600/15 rounded-full filter blur-[130px]" />
            <div className="absolute bottom-0 left-0 right-0 h-72 bg-gradient-to-t from-emerald-950/40 via-red-950/20 to-transparent" />

            {/* Estrella brillante del Polo Norte */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-cyan-100 via-teal-200 to-emerald-400 shadow-[0_0_90px_rgba(52,211,153,0.35)] opacity-40 filter blur-[0.5px] flex items-center justify-center">
              <span className="text-6xl sm:text-7xl select-none opacity-80 animate-pulse">
                ⭐
              </span>
            </div>

            {/* Íconos navideños flotantes */}
            <div className="absolute top-6 left-6 text-5xl sm:text-6xl opacity-35 select-none drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] animate-bounce">
              ❄️
            </div>
            <div className="absolute top-6 right-6 text-5xl sm:text-6xl opacity-35 select-none drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] animate-bounce">
              🎄
            </div>
          </div>
        ) : season.isHalloween ? (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            {/* Resplandor espectral de fondo (Gradientes naranja y morado) */}
            <div className="absolute top-0 left-0 w-[550px] h-[550px] bg-orange-600/15 rounded-full filter blur-[130px]" />
            <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-purple-600/15 rounded-full filter blur-[130px]" />
            <div className="absolute bottom-0 left-0 right-0 h-72 bg-gradient-to-t from-orange-950/40 via-purple-950/20 to-transparent" />

            {/* Luna llena gigante de Halloween */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-amber-100 via-yellow-200 to-amber-500 shadow-[0_0_90px_rgba(251,191,36,0.35)] opacity-40 filter blur-[0.5px] flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.8),rgba(245,158,11,0.2))] opacity-90" />
            </div>

            {/* Telarañas en las esquinas superiores */}
            <div className="absolute top-6 left-6 text-5xl sm:text-6xl opacity-35 select-none drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
              🕸️
            </div>
            <div className="absolute top-6 right-6 text-5xl sm:text-6xl opacity-35 select-none -scale-x-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
              🕸️
            </div>

            {/* Murciélagos en vuelo nocturno */}
            <div className="absolute top-24 left-[30%] text-2xl sm:text-3xl opacity-40 select-none animate-pulse">
              🦇
            </div>
            <div className="absolute top-16 right-[33%] text-xl sm:text-2xl opacity-35 select-none animate-bounce">
              🦇
            </div>
            <div className="absolute top-32 left-[48%] text-base sm:text-lg opacity-25 select-none">
              🦇
            </div>

            {/* Silueta de horizonte embrujado (colinas oscuras y niebla) */}
            <svg
              className="absolute bottom-0 left-0 right-0 w-full h-32 sm:h-44 opacity-40"
              viewBox="0 0 1440 320"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                fill="#0b0616"
                d="M0,192L48,181.3C96,171,192,149,288,160C384,171,480,213,576,213.3C672,213,768,171,864,165.3C960,160,1056,192,1152,197.3C1248,203,1344,181,1392,170.7L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
              />
            </svg>

            {/* Lápidas y vegetación espectral al pie del campo */}
            <div className="absolute bottom-2 left-8 text-2xl sm:text-3xl opacity-30 select-none">
              🪦 🥀
            </div>
            <div className="absolute bottom-2 right-8 text-2xl sm:text-3xl opacity-30 select-none">
              🥀 🪦
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-red-600/10 rounded-full filter blur-[120px]" />
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full filter blur-[120px]" />
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff_0.5px,transparent_0.5px)] [background-size:24px_24px] opacity-10" />
          </div>
        )}

        {/* Canvas de proyectiles */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-20"
        />

        {/* Daño flotante */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {floatingDamages.map((dmg) => (
            <div
              key={dmg.id}
              style={{
                position: "absolute",
                left: `${dmg.x}px`,
                top: `${dmg.y}px`,
                animation: "floatDmg 1s ease-out forwards",
              }}
              className="text-2xl sm:text-3xl font-black font-mono select-none drop-shadow-[0_0_10px_rgba(0,0,0,0.9)]"
            >
              <span style={{ color: dmg.color }}>{dmg.text}</span>
            </div>
          ))}
        </div>

        {/* LADO IZQUIERDO: BASE Y JUGADORES DEL EQUIPO ROJO */}
        <div className="w-5/12 flex flex-col items-center z-10">
          <div
            ref={redCastleRef}
            className={`text-7xl sm:text-9xl transition-transform duration-200 filter ${
              isRedHit
                ? "scale-90 brightness-200 drop-shadow-[0_0_35px_#ef4444] animate-bounce"
                : "drop-shadow-[0_0_25px_rgba(239,68,68,0.5)]"
            }`}
          >
            {teamInfo.RED.fort}
          </div>
          <div className="mt-2 text-sm sm:text-base font-black uppercase text-red-400 tracking-wider bg-red-950/80 px-4 py-1 rounded-full border border-red-500/40">
            {teamInfo.RED.name} ({redPlayers.length} pilotos)
          </div>

          {/* Roster de jugadores del Equipo Rojo (Nombres anónimos para la pantalla compartida) */}
          <div className="mt-4 flex flex-wrap gap-3 justify-center max-w-md max-h-[35vh] overflow-y-auto p-2">
            {redPlayers.map((p, idx) => (
              <div
                key={p.id}
                ref={(el) => {
                  if (el) playerRefs.current[p.id] = el;
                }}
                className={`flex flex-col items-center bg-black/70 backdrop-blur-md border p-2 rounded-2xl relative shadow-md transition-all duration-200 ${
                  attackingHeroIds.has(p.id)
                    ? "scale-125 -translate-y-3 border-yellow-400 ring-2 ring-yellow-400 bg-yellow-500/30 shadow-[0_0_25px_rgba(250,204,21,0.8)] z-20"
                    : "border-red-500/30"
                }`}
              >
                {handleKickPlayer && !p.is_bot && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleKickPlayer(p.id, p.nickname);
                    }}
                    className="absolute -top-2 -left-2 z-30 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow transition-transform hover:scale-125 active:scale-95 border border-slate-900 cursor-pointer"
                    title={`Eliminar a ${p.nickname}`}
                  >
                    <X size={10} strokeWidth={3} />
                  </button>
                )}
                {idx === 0 && !p.is_bot && (
                  <span
                    className="absolute -top-2 -right-1 text-base animate-bounce"
                    title="Líder del equipo"
                  >
                    👑
                  </span>
                )}
                {p.is_bot ? (
                  <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border-2 border-indigo-400/60 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(99,102,241,0.6)] animate-pulse">
                    🤖
                  </div>
                ) : p.avatarConfig ? (
                  <CustomAvatar config={p.avatarConfig} className="w-12 h-12" />
                ) : (
                  <span className="text-3xl">{p.avatar || "👾"}</span>
                )}
                {p.is_bot && (
                  <span className="text-[9px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/90 px-1.5 py-0.5 rounded-full border border-cyan-500/50 mt-1 shadow">
                    BOT
                  </span>
                )}
                <span className="text-[11px] font-black text-yellow-400 font-mono mt-1">
                  {p.racing_progress || 0} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* LADO DERECHO: BASE Y JUGADORES DEL EQUIPO AZUL */}
        <div className="w-5/12 flex flex-col items-center z-10">
          <div
            ref={blueCastleRef}
            className={`text-7xl sm:text-9xl transition-transform duration-200 filter ${
              isBlueHit
                ? "scale-90 brightness-200 drop-shadow-[0_0_35px_#06b6d4] animate-bounce"
                : "drop-shadow-[0_0_25px_rgba(6,182,212,0.5)]"
            }`}
          >
            {teamInfo.BLUE.fort}
          </div>
          <div className="mt-2 text-sm sm:text-base font-black uppercase text-cyan-400 tracking-wider bg-cyan-950/80 px-4 py-1 rounded-full border border-cyan-500/40">
            {teamInfo.BLUE.name} ({bluePlayers.length} pilotos)
          </div>

          {/* Roster de jugadores del Equipo Azul (Nombres anónimos para la pantalla compartida) */}
          <div className="mt-4 flex flex-wrap gap-3 justify-center max-w-md max-h-[35vh] overflow-y-auto p-2">
            {bluePlayers.map((p, idx) => (
              <div
                key={p.id}
                ref={(el) => {
                  if (el) playerRefs.current[p.id] = el;
                }}
                className={`flex flex-col items-center bg-black/70 backdrop-blur-md border p-2 rounded-2xl relative shadow-md transition-all duration-200 ${
                  attackingHeroIds.has(p.id)
                    ? "scale-125 -translate-y-3 border-yellow-400 ring-2 ring-yellow-400 bg-yellow-500/30 shadow-[0_0_25px_rgba(250,204,21,0.8)] z-20"
                    : "border-cyan-500/30"
                }`}
              >
                {handleKickPlayer && !p.is_bot && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleKickPlayer(p.id, p.nickname);
                    }}
                    className="absolute -top-2 -left-2 z-30 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow transition-transform hover:scale-125 active:scale-95 border border-slate-900 cursor-pointer"
                    title={`Eliminar a ${p.nickname}`}
                  >
                    <X size={10} strokeWidth={3} />
                  </button>
                )}
                {idx === 0 && !p.is_bot && (
                  <span
                    className="absolute -top-2 -right-1 text-base animate-bounce"
                    title="Líder del equipo"
                  >
                    👑
                  </span>
                )}
                {p.is_bot ? (
                  <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border-2 border-indigo-400/60 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(99,102,241,0.6)] animate-pulse">
                    🤖
                  </div>
                ) : p.avatarConfig ? (
                  <CustomAvatar config={p.avatarConfig} className="w-12 h-12" />
                ) : (
                  <span className="text-3xl">{p.avatar || "👾"}</span>
                )}
                {p.is_bot && (
                  <span className="text-[9px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/90 px-1.5 py-0.5 rounded-full border border-cyan-500/50 mt-1 shadow">
                    BOT
                  </span>
                )}
                <span className="text-[11px] font-black text-yellow-400 font-mono mt-1">
                  {p.racing_progress || 0} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {renderManageModal && renderManageModal()}
    </div>
  );
}
