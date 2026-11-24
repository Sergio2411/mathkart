// Generador de audio de combate para el modo Jefe (BOSS) usando Web Audio API nativo
let audioCtx = null;

const getAudioContext = () => {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

/**
 * Sonido de disparo láser arcade / proyectil escalado según la racha
 */
export const playLaserShot = (streak = 0) => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Oscilador principal
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const isHighTier = streak >= 4;
    const isMidTier = streak >= 2;

    osc.type = isHighTier ? "sawtooth" : isMidTier ? "square" : "triangle";
    const startFreq = 850 + Math.min(streak * 140, 1100);
    const endFreq = 90;
    const duration = isHighTier ? 0.18 : 0.14;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);

    // Si tiene racha alta, añadir un pulso brillante de armónicos altos
    if (isHighTier) {
      const sparkleOsc = ctx.createOscillator();
      const sparkleGain = ctx.createGain();
      sparkleOsc.type = "sine";
      sparkleOsc.frequency.setValueAtTime(startFreq * 1.5, now);
      sparkleOsc.frequency.exponentialRampToValueAtTime(
        300,
        now + duration * 0.8,
      );
      sparkleGain.gain.setValueAtTime(0.18, now);
      sparkleGain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration * 0.8,
      );

      sparkleOsc.connect(sparkleGain);
      sparkleGain.connect(ctx.destination);
      sparkleOsc.start(now);
      sparkleOsc.stop(now + duration * 0.8);
    }
  } catch {
    // ignorar en navegadores con restricciones de autoplay
  }
};

/**
 * Sonido de impacto y explosión en el cuerpo del dragón con sub-bass y ruido de detonación
 */
export const playBossHit = (tier = 1) => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const intensity = Math.min(Math.max(tier, 1), 4);
    const duration = 0.28 + intensity * 0.05;

    // 1. Golpe sordo / punch de sub-bajo
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    const startFreq = 180 + intensity * 35;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + duration);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);

    // 2. Ruido blanco filtrado para el sonido de estallido / explosión
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(700 + intensity * 250, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + duration);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3 + intensity * 0.08, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + duration);
  } catch {
    // ignorar
  }
};

/**
 * Sonido de fallo / bloqueo al errar la respuesta contra el jefe (escudo metálico que defiende al jefe)
 */
export const playBossWrong = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tono metálico discordante doble
    [140, 95].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.5, now + 0.28);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.04);
      osc.stop(now + 0.28 + idx * 0.04);
    });
  } catch {
    // ignorar
  }
};

/**
 * Rugido amenazante del dragón con modulación profunda y aliento de fuego
 */
export const playDragonRoar = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 0.65;

    // Modulador FM para textura rugosa / gutural
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    mod.type = "sawtooth";
    mod.frequency.setValueAtTime(32, now);
    mod.frequency.linearRampToValueAtTime(18, now + duration);
    modGain.gain.setValueAtTime(80, now);

    // Portador
    const carrier = ctx.createOscillator();
    const carrierGain = ctx.createGain();
    carrier.type = "sawtooth";
    carrier.frequency.setValueAtTime(110, now);
    carrier.frequency.linearRampToValueAtTime(260, now + 0.22);
    carrier.frequency.linearRampToValueAtTime(55, now + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);

    carrierGain.gain.setValueAtTime(0.35, now);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    carrier.connect(carrierGain);
    carrierGain.connect(ctx.destination);

    mod.start(now);
    carrier.start(now);
    mod.stop(now + duration);
    carrier.stop(now + duration);
  } catch {
    // ignorar
  }
};

/**
 * Sonido de congelación y cristal de hielo para ataque de Hielo
 */
export const playIceFreezeSound = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1200, 1600, 2200, 3100].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      osc.frequency.exponentialRampToValueAtTime(
        freq * 1.5,
        now + idx * 0.05 + 0.35,
      );
      gain.gain.setValueAtTime(0.2, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.35);
    });
  } catch {
    // ignorar
  }
};

/**
 * Sonido de terremoto continuo con ruido sordo y temblor
 */
export const playEarthquakeRumble = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(45, now);
    osc.frequency.linearRampToValueAtTime(28, now + 1.2);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  } catch {
    // ignorar
  }
};

/**
 * Efecto de sonido espeluznante para la temática de Halloween (arpegio de misterio en escala menor)
 */
export const playSpookyTheme = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [311.13, 293.66, 246.94, 207.65]; // Acorde tétrico retro

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.18, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.32);
    });
  } catch {
    // ignorar
  }
};

/**
 * Efecto de campanas y villancico festivo para la temática de Navidad (Jingle Bells chime)
 */
export const playChristmasJingle = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Notas navideñas brillantes (E5, E5, E5 - E5, E5, E5 - E5, G5, C5, D5, E5)
    const notes = [
      { f: 659.25, d: 0.16, pause: 0.04 },
      { f: 659.25, d: 0.16, pause: 0.04 },
      { f: 659.25, d: 0.28, pause: 0.08 },
      { f: 659.25, d: 0.16, pause: 0.04 },
      { f: 659.25, d: 0.16, pause: 0.04 },
      { f: 659.25, d: 0.28, pause: 0.08 },
      { f: 659.25, d: 0.16, pause: 0.03 },
      { f: 783.99, d: 0.16, pause: 0.03 },
      { f: 523.25, d: 0.2, pause: 0.03 },
      { f: 587.33, d: 0.16, pause: 0.03 },
      { f: 659.25, d: 0.45, pause: 0.05 },
    ];

    let cursor = 0;
    notes.forEach(({ f, d, pause }) => {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      harmonic.type = "triangle";

      osc.frequency.setValueAtTime(f, now + cursor);
      harmonic.frequency.setValueAtTime(f * 2, now + cursor);

      gain.gain.setValueAtTime(0.2, now + cursor);
      gain.gain.exponentialRampToValueAtTime(0.001, now + cursor + d);

      osc.connect(gain);
      harmonic.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + cursor);
      harmonic.start(now + cursor);
      osc.stop(now + cursor + d);
      harmonic.stop(now + cursor + d);

      cursor += d + pause;
    });
  } catch {
    // ignorar
  }
};

/**
 * Sonido de picar un bloque (estilo pico golpeando piedra en Minecraft)
 */
export const playBlockHit = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  } catch {
    // ignorar
  }
};

/**
 * Sonido de romper un bloque mineral (estilo orbe de experiencia XP de Minecraft)
 */
export const playBlockBreak = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(587.33, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1174.66, now + 0.08);
    osc2.frequency.exponentialRampToValueAtTime(1760, now + 0.25);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.15);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.25);
  } catch {
    // ignorar
  }
};

/**
 * Sonido ligero de campanas / aliento para reacciones de espectadores
 */
export const playCheerSound = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);

      gain.gain.setValueAtTime(0.12, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.22);
    });
  } catch {
    // ignorar
  }
};

/**
 * Sonido ligero de fuegos artificiales / pica pica para espectadores
 */
export const playFireworkSound = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Chisporroteo
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(950, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.28);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.28);
  } catch {
    // ignorar
  }
};
