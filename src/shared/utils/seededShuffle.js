/**
 * Genera un shuffle determinístico (siempre el mismo orden para la misma semilla).
 * Usa un generador de números pseudo-aleatorios basado en la semilla,
 * de modo que las opciones no "salten" entre re-renders de Firestore.
 *
 * @param {Array} options - Array de opciones de la pregunta
 * @param {number} seed - Semilla numérica (ej: índice de pregunta * 9973 + hash)
 * @returns {Array} Array de objetos { text, originalIndex } en orden shuffled estable
 */
export function seededShuffle(options, seed) {
  if (!options || options.length === 0) return [];

  // Generador pseudo-aleatorio simple (Mulberry32)
  let s = seed | 0;
  const random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const opts = options.map((text, originalIndex) => ({ text, originalIndex }));

  // Fisher-Yates con el generador seeded
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }

  return opts;
}

/**
 * Genera una semilla numérica a partir de un string (hash simple).
 * @param {string} str
 * @returns {number}
 */
export function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return hash;
}
