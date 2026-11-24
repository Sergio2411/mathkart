import { useState, useEffect, useRef } from "react";
import { playBossHit } from "../utils/bossAudio";

export function useBossProjectiles(containerRef, canvasRef) {
  const [isBossHit, setIsBossHit] = useState(false);
  const [isHeroHit, setIsHeroHit] = useState(false);
  const [isRepelled, setIsRepelled] = useState(false);
  const [floatingHits, setFloatingHits] = useState([]);
  const projectilesRef = useRef([]);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    const handleResize = () => {
      if (!containerRef.current || !canvas) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    let resizeObserver = null;
    if (window.ResizeObserver && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(containerRef.current);
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Proyectiles
      const remainingProjectiles = [];
      for (let i = 0; i < projectilesRef.current.length; i++) {
        const p = projectilesRef.current[i];
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= p.config.speed + 4) {
          if (p.fromBoss && p.isRepelable) {
            // REPELE del estudiante al ataque del jefe
            setIsRepelled(true);
            setTimeout(() => setIsRepelled(false), 800);
            if (typeof p.onRepel === "function") {
              p.onRepel();
              p.onRepel = null;
            }

            // Chispas verdes y escudo
            for (let s = 0; s < 16; s++) {
              const angle = Math.random() * Math.PI * 2;
              const force = 3 + Math.random() * 5;
              particlesRef.current.push({
                x: p.targetX,
                y: p.targetY,
                vx: Math.cos(angle) * force,
                vy: Math.sin(angle) * force,
                color: s % 2 === 0 ? "#22c55e" : "#86efac",
                size: 3 + Math.random() * 3,
                alpha: 1,
              });
            }

            const hitId = `boss-repel-${Date.now()}-${Math.random()}`;
            setFloatingHits((prev) => [
              ...prev,
              {
                id: hitId,
                text: "🛡️ ¡REPELIDO!",
                color: "#22c55e",
                x: p.targetX + (Math.random() - 0.5) * 20,
                y: p.targetY - 15,
              },
            ]);
            setTimeout(() => {
              setFloatingHits((prev) => prev.filter((h) => h.id !== hitId));
            }, 1200);
          } else if (p.fromBoss) {
            // Impacto del contraataque del JEFE en el HÉROE (inicia reparación)
            if (typeof p.onHit === "function") {
              p.onHit(p.type);
              p.onHit = null;
            }

            setIsHeroHit(true);
            setTimeout(() => setIsHeroHit(false), 600);

            const particleColor =
              p.type === "FIRE"
                ? "#ef4444"
                : p.type === "ICE"
                  ? "#38bdf8"
                  : "#d97706";

            // Explosión de partículas sobre el héroe
            for (let s = 0; s < 18; s++) {
              const angle = Math.random() * Math.PI * 2;
              const force = 3 + Math.random() * 6;
              particlesRef.current.push({
                x: p.targetX,
                y: p.targetY,
                vx: Math.cos(angle) * force,
                vy: Math.sin(angle) * force,
                color: s % 2 === 0 ? particleColor : "#ffffff",
                size: 3 + Math.random() * 4,
                alpha: 1,
              });
            }

            const hitId = `boss-hit-${Date.now()}-${Math.random()}`;
            const hitLabel =
              p.type === "FIRE"
                ? "🔥 ¡FUEGO! -5s"
                : p.type === "ICE"
                  ? "❄️ ¡CONGELADO! -7s"
                  : "⚡ ¡TERREMOTO! -9s";

            setFloatingHits((prev) => [
              ...prev,
              {
                id: hitId,
                text: hitLabel,
                color: particleColor,
                x: p.targetX + (Math.random() - 0.5) * 20,
                y: p.targetY - 15,
              },
            ]);
            setTimeout(() => {
              setFloatingHits((prev) => prev.filter((h) => h.id !== hitId));
            }, 1200);
          } else {
            // Impacto del héroe en el jefe
            playBossHit(p.config.tier);
            setIsBossHit(true);
            setTimeout(() => setIsBossHit(false), 250);

            // Partículas de impacto
            for (let s = 0; s < 8; s++) {
              const angle = Math.random() * Math.PI * 2;
              const force = 2 + Math.random() * 4;
              particlesRef.current.push({
                x: p.targetX,
                y: p.targetY,
                vx: Math.cos(angle) * force,
                vy: Math.sin(angle) * force,
                color: p.config.glowColor,
                size: 2 + Math.random() * 2,
                alpha: 1,
              });
            }

            if (p.damage > 0) {
              const hitId = `${Date.now()}-${Math.random()}`;
              setFloatingHits((prev) => [
                ...prev,
                {
                  id: hitId,
                  text: `-${p.damage}`,
                  color: p.config.glowColor,
                  x: p.targetX + (Math.random() - 0.5) * 30,
                  y: p.targetY + (Math.random() - 0.5) * 20,
                },
              ]);
              setTimeout(() => {
                setFloatingHits((prev) => prev.filter((h) => h.id !== hitId));
              }, 800);
            }
          }
        } else {
          const angle = Math.atan2(dy, dx);
          p.x += Math.cos(angle) * p.config.speed;
          p.y += Math.sin(angle) * p.config.speed;

          p.trail.unshift({ x: p.x, y: p.y });
          if (p.trail.length > 8) p.trail.pop();

          // Dibujar estela
          for (let t = 0; t < p.trail.length; t++) {
            const pt = p.trail[t];
            const alpha = (1 - t / p.trail.length) * 0.7;
            ctx.beginPath();
            ctx.arc(
              pt.x,
              pt.y,
              Math.max(1, p.config.size * (1 - t / p.trail.length) * 0.8),
              0,
              Math.PI * 2,
            );
            ctx.fillStyle = p.config.glowColor;
            ctx.globalAlpha = alpha;
            ctx.fill();
          }

          // Dibujar núcleo del proyectil
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.config.size * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = p.config.coreColor || "#ffffff";
          ctx.globalAlpha = 1;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.config.glowColor;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Si es proyectil lanzado por el jefe, renderizar emoji grande del ataque
          if (p.fromBoss) {
            ctx.font = `${Math.round(p.config.size * 1.8)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(
              p.isRepelable
                ? "💥"
                : p.type === "FIRE"
                  ? "🔥"
                  : p.type === "ICE"
                    ? "❄️"
                    : "🪨",
              p.x,
              p.y,
            );
          }

          remainingProjectiles.push(p);
        }
      }
      projectilesRef.current = remainingProjectiles;

      // Partículas
      const remainingParticles = [];
      for (let i = 0; i < particlesRef.current.length; i++) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.92;
        pt.vy *= 0.92;
        pt.alpha -= 0.05;

        if (pt.alpha > 0.05) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = pt.alpha;
          ctx.fill();
          remainingParticles.push(pt);
        }
      }
      particlesRef.current = remainingParticles;
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [containerRef, canvasRef]);

  return {
    isBossHit,
    isHeroHit,
    isRepelled,
    floatingHits,
    projectilesRef,
  };
}
