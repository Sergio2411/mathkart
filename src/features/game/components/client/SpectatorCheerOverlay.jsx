import React, { useState, useEffect, useRef, memo } from "react";
import { playCheerSound, playFireworkSound } from "../../utils/bossAudio";

const CONFETTI_COLORS = [
  "#ef4444",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#fbbf24",
  "#ffffff",
];

const FIREWORK_COLORS = [
  "#ffed4a",
  "#ff7675",
  "#74b9ff",
  "#55efc4",
  "#a29bfe",
  "#fd79a8",
  "#fab1a0",
  "#ffeaa7",
];

export default memo(function SpectatorCheerOverlay({
  sessionData,
  isHost = false,
}) {
  const [activeCheer, setActiveCheer] = useState(null);
  const lastCheerIdRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animFrameRef = useRef(null);

  // 1. Escuchar cambios en sessionData?.live_cheer
  useEffect(() => {
    const liveCheer = sessionData?.live_cheer;
    if (!liveCheer || !liveCheer.id) return;

    // Si ya procesamos este id, ignorar
    if (liveCheer.id === lastCheerIdRef.current) return;

    // Ignorar si el timestamp es muy viejo (más de 8 segundos)
    const now = Date.now();
    if (liveCheer.timestamp && now - liveCheer.timestamp > 8000) return;

    lastCheerIdRef.current = liveCheer.id;
    setActiveCheer(liveCheer);

    // Audio
    if (liveCheer.type === "FIREWORKS" || liveCheer.type === "CONFETTI") {
      playFireworkSound();
    } else {
      playCheerSound();
    }

    // Disparar partículas visuales
    spawnParticles(liveCheer);

    // Ocultar banner tras 3.6s
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setActiveCheer(null);
    }, 3600);

    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- spawnParticles only uses refs and constants
  }, [sessionData?.live_cheer]);

  // 2. Generador de partículas según el tipo de efecto
  const spawnParticles = (cheer) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width || window.innerWidth;
    const height = canvas.height || window.innerHeight;

    const type = cheer.type || "COMMENT";
    const newParticles = [];

    if (type === "CONFETTI") {
      // Pica Pica: 40 trozos de confeti cayendo desde la parte superior
      const count = 42;
      for (let i = 0; i < count; i++) {
        newParticles.push({
          x: Math.random() * width,
          y: -15 - Math.random() * 30,
          vx: (Math.random() - 0.5) * 4.5,
          vy: 2.2 + Math.random() * 4.2,
          w: 7 + Math.random() * 7,
          h: 10 + Math.random() * 10,
          color:
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 10,
          kind: "confetti",
          life: 1,
          decay: 0.007 + Math.random() * 0.005,
        });
      }
    } else if (type === "FIREWORKS") {
      // Fuegos artificiales: 2 o 3 centros de explosión
      const centers = [
        {
          x: width * 0.3 + (Math.random() - 0.5) * (width * 0.2),
          y: height * 0.28,
        },
        {
          x: width * 0.7 + (Math.random() - 0.5) * (width * 0.2),
          y: height * 0.24,
        },
      ];
      centers.forEach((center) => {
        const sparkCount = 28;
        const color =
          FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        for (let i = 0; i < sparkCount; i++) {
          const angle =
            (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.2;
          const speed = 2.5 + Math.random() * 4.5;
          newParticles.push({
            x: center.x,
            y: center.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2.5 + Math.random() * 2.5,
            color,
            kind: "spark",
            life: 1,
            decay: 0.016 + Math.random() * 0.012,
            gravity: 0.08,
          });
        }
      });
    } else if (type === "STARS") {
      // Lluvia de estrellas flotando hacia arriba
      const count = 18;
      for (let i = 0; i < count; i++) {
        newParticles.push({
          x: Math.random() * width,
          y: height + 10 + Math.random() * 30,
          vx: (Math.random() - 0.5) * 2.5,
          vy: -(2.5 + Math.random() * 3.5),
          emoji: Math.random() > 0.3 ? "⭐" : "✨",
          size: 18 + Math.random() * 12,
          kind: "emoji",
          life: 1,
          decay: 0.012 + Math.random() * 0.008,
        });
      }
    } else if (type === "APPLAUSE") {
      // Aplausos flotando hacia arriba
      const count = 16;
      for (let i = 0; i < count; i++) {
        newParticles.push({
          x: Math.random() * width,
          y: height + 10 + Math.random() * 30,
          vx: (Math.random() - 0.5) * 2.5,
          vy: -(2.2 + Math.random() * 3.2),
          emoji: Math.random() > 0.4 ? "👏" : "🙌",
          size: 22 + Math.random() * 10,
          kind: "emoji",
          life: 1,
          decay: 0.011 + Math.random() * 0.007,
        });
      }
    } else {
      // Comentario estándar: pequeños destellos sutiles
      const count = 14;
      for (let i = 0; i < count; i++) {
        newParticles.push({
          x: width * 0.5 + (Math.random() - 0.5) * Math.min(width * 0.8, 420),
          y: 60 + Math.random() * 40,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3 - 1,
          size: 2 + Math.random() * 3,
          color: "#facc15",
          kind: "spark",
          life: 1,
          decay: 0.02 + Math.random() * 0.015,
          gravity: 0.04,
        });
      }
    }

    particlesRef.current.push(...newParticles);

    // Iniciar loop de animación si no está corriendo
    if (!animFrameRef.current) {
      animFrameRef.current = requestAnimationFrame(animateLoop);
    }
  };

  // 3. Loop de renderizado en Canvas 2D
  const animateLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      animFrameRef.current = null;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      animFrameRef.current = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const particles = particlesRef.current;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      p.x += p.vx;
      p.y += p.vy;

      if (p.gravity) {
        p.vy += p.gravity;
      }

      if (p.life <= 0 || p.y > canvas.height + 50 || p.y < -80) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));

      if (p.kind === "confetti") {
        p.rotation += p.rotSpeed;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.kind === "spark") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "emoji") {
        ctx.font = `${p.size}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.emoji, p.x, p.y);
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      animFrameRef.current = requestAnimationFrame(animateLoop);
    } else {
      animFrameRef.current = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // 4. Ajustar tamaño de canvas a la ventana
  useEffect(() => {
    const resizeCanvas = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <>
      {/* Canvas para partículas ligeras de efectos */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-50 select-none"
      />

      {/* Banner flotante de aliento */}
      {activeCheer && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-50 pointer-events-none select-none transition-all duration-300 animate-bounce-in w-[92%] sm:w-auto min-w-[280px] max-w-lg ${
            isHost ? "top-6" : "top-3"
          }`}
        >
          <div className="bg-gray-950/90 backdrop-blur-md border-2 border-yellow-400/80 shadow-[0_0_30px_rgba(234,179,8,0.45)] rounded-2xl px-4 py-2.5 flex items-center gap-3 text-white">
            <div className="text-3xl shrink-0 drop-shadow animate-pulse">
              {activeCheer.senderAvatar || "📣"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-yellow-300 flex items-center gap-1.5 truncate">
                <span>{activeCheer.senderNickname || "Espectador"}</span>
                {activeCheer.targetNickname && (
                  <>
                    <span className="text-gray-400 font-normal">➔</span>
                    <span className="text-cyan-300 font-extrabold underline truncate">
                      {activeCheer.targetNickname}
                    </span>
                  </>
                )}
              </div>
              <div className="text-sm sm:text-base font-black italic tracking-wide text-white drop-shadow truncate">
                {activeCheer.text}
              </div>
            </div>
            <div className="text-2xl sm:text-3xl shrink-0 animate-bounce">
              {activeCheer.emoji || "✨"}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
