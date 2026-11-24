export const MAX_PENALTY_SECONDS = 8;

export const SUCCESS_PHRASES = [
  "¡Excelente!",
  "¡Muy bien!",
  "¡Perfecto!",
  "¡Eres un genio!",
  "¡Sigue así!",
  "¡Imparable!",
  "¡Qué velocidad!",
  "¡Brillante!",
];

export const SUCCESS_EMOJIS = ["🚀", "🔥", "⭐", "🎉", "🏆", "🧠", "⚡", "✨"];

export const MOTIVATIONAL_PHRASES = [
  "¡No te rindas!",
  "¡Sigue intentando!",
  "¡Casi lo logras!",
  "¡La próxima es tuya!",
  "¡No te desanimes!",
  "¡Concéntrate y verás!",
  "¡Respira y sigue!",
];

export const MOTIVATIONAL_EMOJIS = ["💪", "🧗‍♂️", "🌟", "💡", "🧠", "🎯", "🌱"];

export const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const formatTime = (seconds) => {
  if (seconds === null) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
};

export const formatRhythmTime = (ms) => {
  if (ms == null) return "--";
  const seconds = Math.floor(ms / 1000);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

export const formatAccumulatedTime = (totalSeconds) => {
  if (totalSeconds == null || totalSeconds <= 0 || totalSeconds >= 999999)
    return "--";
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  return `${m}m ${s}s`;
};

export const buildQuestionQueue = (
  rawQueue,
  racingProgress = 0,
  totalQ = 0,
) => {
  if (Array.isArray(rawQueue) && rawQueue.length > 0) {
    return [...rawQueue];
  }
  const start = racingProgress || 0;
  return Array.from(
    { length: Math.max(0, totalQ - start) },
    (_, i) => start + i,
  );
};

export const isServerPenaltyActive = (
  me,
  mode,
  getTimestampMsFn,
  nowMs = Date.now(),
) => {
  if (
    !me?.penalty_start_at ||
    !me?.penalty_duration_ms ||
    (mode !== "RACING" && mode !== "TEAM_BLASTER")
  ) {
    return false;
  }
  const startMs = getTimestampMsFn(me.penalty_start_at);
  if (!startMs) return false;
  const cappedDuration = Math.min(
    me.penalty_duration_ms,
    MAX_PENALTY_SECONDS * 1000,
  );
  const expiresAt = startMs + cappedDuration;
  return Math.abs(startMs - nowMs) < 20000 && expiresAt > nowMs;
};
