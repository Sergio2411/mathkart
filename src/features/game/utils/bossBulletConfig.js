/**
 * Paleta y configuración de proyectil según la racha del estudiante
 */
export const getBulletConfig = (streak = 0) => {
  if (streak >= 6) {
    return {
      tier: 4,
      name: "Orbe Cósmico",
      icon: "☄️",
      bulletEmoji: "🌟",
      glowColor: "#d946ef",
      tailColor: ["#d946ef", "#ec4899", "#f59e0b"],
      textColor: "text-purple-300",
      coreColor: "#ffffff",
      size: 14,
      speed: 18,
    };
  }
  if (streak >= 4) {
    return {
      tier: 3,
      name: "Rayo Láser",
      icon: "⚡",
      bulletEmoji: "⚡",
      glowColor: "#06b6d4",
      tailColor: ["#06b6d4", "#3b82f6", "#60a5fa"],
      textColor: "text-cyan-300",
      coreColor: "#ffffff",
      size: 11,
      speed: 21,
    };
  }
  if (streak >= 2) {
    return {
      tier: 2,
      name: "Bala Ígnea",
      icon: "🔥",
      bulletEmoji: "🔥",
      glowColor: "#f97316",
      tailColor: ["#ef4444", "#f97316", "#fbbf24"],
      textColor: "text-orange-400",
      coreColor: "#ffffff",
      size: 10,
      speed: 17,
    };
  }
  return {
    tier: 1,
    name: "Bala de Energía",
    icon: "🟡",
    bulletEmoji: "✨",
    glowColor: "#eab308",
    tailColor: ["#eab308", "#facc15", "#fef08a"],
    textColor: "text-yellow-400",
    coreColor: "#ffffff",
    size: 8,
    speed: 15,
  };
};
