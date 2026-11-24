import { useState, useEffect, useRef } from "react";
import { playLaserShot, playBossHit } from "../utils/bossAudio";
import { getBulletConfig } from "../utils/bossBulletConfig";

const BOSS_ATTACK_CONFIGS = {
  FIRE: {
    emoji: "🔥",
    glowColor: "#ef4444",
    coreColor: "#fbbf24",
    tailColor: ["#ef4444", "#f97316", "#fbbf24"],
    size: 14,
    speed: 12,
  },
  ICE: {
    emoji: "❄️",
    glowColor: "#06b6d4",
    coreColor: "#e0f2fe",
    tailColor: ["#06b6d4", "#22d3ee", "#67e8f9"],
    size: 14,
    speed: 10,
  },
  EARTHQUAKE: {
    emoji: "🪨",
    glowColor: "#d97706",
    coreColor: "#fcd34d",
    tailColor: ["#92400e", "#d97706", "#fcd34d"],
    size: 16,
    speed: 9,
  },
};

const REPEL_CONFIG = {
  emoji: "💥",
  glowColor: "#ef4444",
  coreColor: "#fbbf24",
  tailColor: ["#ef4444", "#f97316", "#fbbf24"],
  size: 11,
  speed: 13,
  textColor: "text-red-400",
  tier: 0,
};

function getCombatEndpoints(canvas, bossEl, heroEl, fromBoss) {
  const canvasRect = canvas.getBoundingClientRect();

  const heroX = heroEl
    ? fromBoss
      ? heroEl.getBoundingClientRect().left +
        heroEl.getBoundingClientRect().width * 0.5 -
        canvasRect.left
      : heroEl.getBoundingClientRect().right - canvasRect.left + 5
    : 140;
  const heroY = heroEl
    ? heroEl.getBoundingClientRect().top +
      heroEl.getBoundingClientRect().height * (fromBoss ? 0.5 : 0.45) -
      canvasRect.top
    : canvasRect.height * 0.5;

  const bossX = bossEl
    ? bossEl.getBoundingClientRect().left +
      bossEl.getBoundingClientRect().width * (fromBoss ? 0.3 : 0.5) -
      canvasRect.left
    : canvasRect.width * 0.8;
  const bossY = bossEl
    ? bossEl.getBoundingClientRect().top +
      bossEl.getBoundingClientRect().height * (fromBoss ? 0.5 : 0.52) -
      canvasRect.top
    : canvasRect.height * 0.5;

  return fromBoss
    ? { startX: bossX, startY: bossY, targetX: heroX, targetY: heroY }
    : { startX: heroX, startY: heroY, targetX: bossX, targetY: bossY };
}

function spawnParticles(
  particlesRef,
  x,
  y,
  count,
  colorFn,
  speedMin,
  speedRange,
  sizeMin,
  sizeRange,
) {
  for (let s = 0; s < count; s++) {
    const angle = Math.random() * Math.PI * 2;
    const force = speedMin + Math.random() * speedRange;
    particlesRef.current.push({
      x,
      y,
      vx: Math.cos(angle) * force,
      vy: Math.sin(angle) * force,
      color: colorFn(s),
      size: sizeMin + Math.random() * sizeRange,
      alpha: 1,
    });
  }
}

/**
 * Hook que encapsula el motor Canvas 2D de proyectiles y partículas para HostBossView.
 */
export function useHostBossProjectiles(players) {
  const battlefieldRef = useRef(null);
  const canvasRef = useRef(null);
  const bossSpriteRef = useRef(null);
  const heroRefs = useRef({});
  const prevProgressRef = useRef({});
  const prevBossRepairRef = useRef({});

  const [isBossHit, setIsBossHit] = useState(false);
  const [attackingHeroIds, setAttackingHeroIds] = useState(new Set());
  const [floatingDamages, setFloatingDamages] = useState([]);
  const [repelledHeroIds, setRepelledHeroIds] = useState(new Set());
  const [hitByBossHeroIds, setHitByBossHeroIds] = useState(new Set());

  const projectilesRef = useRef([]);
  const particlesRef = useRef([]);

  const fireSalvo = (player, damage = 1) => {
    if (!battlefieldRef.current || !canvasRef.current) return;
    const { startX, startY, targetX, targetY } = getCombatEndpoints(
      canvasRef.current,
      bossSpriteRef.current,
      heroRefs.current[player.id],
      false,
    );

    const streak = player.racing_streak || 0;
    const config = getBulletConfig(streak);

    setAttackingHeroIds((prev) => new Set(prev).add(player.id));
    setTimeout(() => {
      setAttackingHeroIds((prev) => {
        const next = new Set(prev);
        next.delete(player.id);
        return next;
      });
    }, 600);

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        playLaserShot(streak);
        projectilesRef.current.push({
          x: startX,
          y: startY + (Math.random() - 0.5) * 12,
          targetX: targetX + (Math.random() - 0.5) * 10,
          targetY: targetY + (Math.random() - 0.5) * 20,
          config,
          damage: i === 0 ? damage : 0,
          trail: [],
        });
      }, i * 110);
    }
  };

  const fireBossSalvo = (playerId, attackType) => {
    if (!battlefieldRef.current || !canvasRef.current) return;
    const { startX, startY, targetX, targetY } = getCombatEndpoints(
      canvasRef.current,
      bossSpriteRef.current,
      heroRefs.current[playerId],
      true,
    );

    const config = BOSS_ATTACK_CONFIGS[attackType] || BOSS_ATTACK_CONFIGS.FIRE;

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        projectilesRef.current.push({
          x: startX,
          y: startY + (Math.random() - 0.5) * 20,
          targetX: targetX + (Math.random() - 0.5) * 15,
          targetY: targetY + (Math.random() - 0.5) * 30,
          config: { ...config, textColor: "text-red-400", tier: 0 },
          damage: 0,
          trail: [],
          fromBoss: true,
          targetPlayerId: playerId,
          attackType,
          emoji: config.emoji,
        });
      }, i * 140);
    }
  };

  const fireBossRepelSalvo = (playerId) => {
    if (!battlefieldRef.current || !canvasRef.current) return;
    const { startX, startY, targetX, targetY } = getCombatEndpoints(
      canvasRef.current,
      bossSpriteRef.current,
      heroRefs.current[playerId],
      true,
    );

    for (let i = 0; i < 2; i++) {
      setTimeout(() => {
        projectilesRef.current.push({
          x: startX,
          y: startY + (Math.random() - 0.5) * 15,
          targetX: targetX + (Math.random() - 0.5) * 10,
          targetY: targetY + (Math.random() - 0.5) * 10,
          config: REPEL_CONFIG,
          damage: 0,
          trail: [],
          fromBoss: true,
          targetPlayerId: playerId,
          isRepelable: true,
          emoji: "💥",
        });
      }, i * 120);
    }

    setTimeout(() => {
      setRepelledHeroIds((prev) => new Set(prev).add(playerId));
      setTimeout(() => {
        setRepelledHeroIds((prev) => {
          const next = new Set(prev);
          next.delete(playerId);
          return next;
        });
      }, 800);
    }, 600);
  };

  // Detectar cambios de daño en tiempo real para disparar automáticamente
  useEffect(() => {
    players.forEach((p) => {
      const prevProg = prevProgressRef.current[p.id];
      const currProg = p.racing_progress || 0;

      if (prevProg !== undefined && currProg > prevProg) {
        fireSalvo(p, currProg - prevProg);
        setTimeout(() => {
          fireBossRepelSalvo(p.id);
        }, 500);
      }
      prevProgressRef.current[p.id] = currProg;
    });
  }, [players]);

  // Detectar cuando boss_repair aparece (respuesta incorrecta) → jefe dispara al estudiante
  useEffect(() => {
    players.forEach((p) => {
      const prevRepair = prevBossRepairRef.current[p.id];
      const currRepair = p.boss_repair;

      if (!prevRepair?.active && currRepair?.active) {
        fireBossSalvo(p.id, currRepair.type);
      }
      prevBossRepairRef.current[p.id] = currRepair || null;
    });
  }, [players]);

  // Bucle de Renderizado de Alta Fidelidad en Canvas (60 FPS)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    const pushFloatingDamage = (id, text, config, x, y, durationMs) => {
      setFloatingDamages((prev) => [...prev, { id, text, config, x, y }]);
      setTimeout(
        () => setFloatingDamages((prev) => prev.filter((d) => d.id !== id)),
        durationMs,
      );
    };

    const handleResize = () => {
      if (!battlefieldRef.current || !canvas) return;
      const rect = battlefieldRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    let resizeObserver = null;
    if (window.ResizeObserver && battlefieldRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(battlefieldRef.current);
    }

    const renderLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const remainingProjectiles = [];
      for (let i = 0; i < projectilesRef.current.length; i++) {
        const p = projectilesRef.current[i];
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= p.config.speed + 4) {
          if (p.fromBoss && p.isRepelable) {
            spawnParticles(
              particlesRef,
              p.targetX,
              p.targetY,
              16,
              (s) => (s % 2 === 0 ? "#22c55e" : "#86efac"),
              4,
              7,
              3,
              3,
            );
            pushFloatingDamage(
              `repel-${Date.now()}-${Math.random()}`,
              "🛡️ ¡REPELIDO!",
              { glowColor: "#22c55e", textColor: "text-green-400" },
              p.targetX + (Math.random() - 0.5) * 40,
              p.targetY - 20,
              1200,
            );
          } else if (p.fromBoss) {
            if (p.targetPlayerId) {
              setHitByBossHeroIds((prev) =>
                new Set(prev).add(p.targetPlayerId),
              );
              setTimeout(() => {
                setHitByBossHeroIds((prev) => {
                  const next = new Set(prev);
                  next.delete(p.targetPlayerId);
                  return next;
                });
              }, 800);
            }

            spawnParticles(
              particlesRef,
              p.targetX,
              p.targetY,
              14,
              () => p.config.glowColor,
              3,
              6,
              2,
              4,
            );
            const atkLabel =
              p.attackType === "FIRE"
                ? "🔥 ¡FUEGO!"
                : p.attackType === "ICE"
                  ? "❄️ ¡HIELO!"
                  : p.attackType === "EARTHQUAKE"
                    ? "🪨 ¡SISMO!"
                    : "💥";
            pushFloatingDamage(
              `boss-atk-${Date.now()}-${Math.random()}`,
              atkLabel,
              {
                glowColor: p.config.glowColor,
                textColor: p.config.textColor || "text-red-400",
              },
              p.targetX + (Math.random() - 0.5) * 40,
              p.targetY - 20,
              1200,
            );
          } else {
            playBossHit(p.config.tier);
            setIsBossHit(true);
            setTimeout(() => setIsBossHit(false), 300);

            spawnParticles(
              particlesRef,
              p.targetX,
              p.targetY,
              12,
              () => p.config.glowColor,
              3,
              6,
              2,
              3,
            );

            if (p.damage > 0) {
              pushFloatingDamage(
                `${Date.now()}-${Math.random()}`,
                `-${p.damage}`,
                p.config,
                p.targetX + (Math.random() - 0.5) * 50,
                p.targetY + (Math.random() - 0.5) * 40,
                1000,
              );
            }
          }
        } else {
          const angle = Math.atan2(dy, dx);
          p.x += Math.cos(angle) * p.config.speed;
          p.y += Math.sin(angle) * p.config.speed;

          p.trail.unshift({ x: p.x, y: p.y });
          if (p.trail.length > 8) p.trail.pop();

          if (p.trail.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let t = 1; t < p.trail.length; t++) {
              ctx.lineTo(p.trail[t].x, p.trail[t].y);
            }
            ctx.strokeStyle = p.config.glowColor;
            ctx.lineWidth = p.config.size * 0.9;
            ctx.lineCap = "round";
            ctx.shadowBlur = 18;
            ctx.shadowColor = p.config.glowColor;
            ctx.globalAlpha = 0.7;
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.config.size * 0.75, 0, Math.PI * 2);
          ctx.fillStyle = p.config.coreColor || p.config.glowColor;
          ctx.shadowBlur = 24;
          ctx.shadowColor = p.config.glowColor;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.config.size * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = p.config.glowColor;
          ctx.globalAlpha = 0.5;
          ctx.fill();

          if (p.fromBoss && p.emoji) {
            ctx.globalAlpha = 1;
            ctx.font = `${p.config.size + 6}px serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(p.emoji, p.x, p.y);
          }

          ctx.restore();
          remainingProjectiles.push(p);
        }
      }
      projectilesRef.current = remainingProjectiles;

      const remainingParticles = [];
      for (let j = 0; j < particlesRef.current.length; j++) {
        const pt = particlesRef.current[j];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.92;
        pt.vy *= 0.92;
        pt.alpha -= 0.045;

        if (pt.alpha > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fillStyle = pt.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = pt.color;
          ctx.globalAlpha = pt.alpha;
          ctx.fill();
          ctx.restore();
          remainingParticles.push(pt);
        }
      }
      particlesRef.current = remainingParticles;

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  return {
    battlefieldRef,
    canvasRef,
    bossSpriteRef,
    heroRefs,
    isBossHit,
    attackingHeroIds,
    floatingDamages,
    repelledHeroIds,
    hitByBossHeroIds,
    fireSalvo,
  };
}
