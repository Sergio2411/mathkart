/**
 * clientRateLimiter.js
 *
 * Protección contra sobrecarga de Firebase desde el lado del cliente.
 * Previene que estudiantes (intencionalmente o no) saturen Firestore
 * con escrituras excesivas mediante F5 spam, múltiples pestañas,
 * consola del navegador o clics automatizados.
 *
 * Estrategia: Token bucket + cola de escritura con deduplicación.
 */

// ─── RATE LIMITER POR TOKEN BUCKET ───────────────────────────────────────

class TokenBucket {
  constructor(maxTokens, refillRate) {
    this.maxTokens = maxTokens; // Máximo de tokens (escrituras permitidas en ráfaga)
    this.refillRate = refillRate; // Tokens que se regeneran por segundo
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  consume() {
    this._refill();
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true; // Permitida
    }
    return false; // Rate limited
  }

  _refill() {
    const now = Date.now();
    const elapsed = Math.max(0, (now - this.lastRefill) / 1000);
    this.tokens = Math.min(
      this.maxTokens,
      this.tokens + elapsed * this.refillRate,
    );
    this.lastRefill = now;
  }
}

// Bucket para respuestas: máximo 3 en ráfaga, 1 por segundo de recarga
const answerBucket = new TokenBucket(3, 1);

// Bucket para escrituras generales: máximo 8 en ráfaga, 2 por segundo
const generalBucket = new TokenBucket(8, 2);

// Bucket para joins: máximo 2 en ráfaga, 0.2 por segundo (1 cada 5s)
const joinBucket = new TokenBucket(2, 0.2);

// ─── DEDUPLICADOR DE ESCRITURAS ──────────────────────────────────────────

const recentWrites = new Map(); // key -> timestamp

/**
 * Evita que la misma operación se ejecute dos veces en un intervalo corto.
 * Útil contra doble-click, F5 spam, o múltiples renders de React.
 * @param {string} key - Identificador único de la operación (ej: "answer_q3")
 * @param {number} cooldownMs - Tiempo mínimo entre operaciones iguales
 * @returns {boolean} true si la operación debe ejecutarse
 */
export function dedupeWrite(key, cooldownMs = 1500) {
  const now = Date.now();
  const lastTime = recentWrites.get(key);
  if (lastTime && now - lastTime < cooldownMs) {
    return false; // Duplicada
  }
  recentWrites.set(key, now);

  // Limpiar entradas antiguas cada 50 operaciones para no acumular memoria
  if (recentWrites.size > 50) {
    const cutoff = now - 60000; // Limpiar todo lo mayor a 1 minuto
    for (const [k, t] of recentWrites) {
      if (t < cutoff) recentWrites.delete(k);
    }
  }
  return true;
}

// ─── FUNCIONES PÚBLICAS ──────────────────────────────────────────────────

/**
 * Verifica si se puede enviar una respuesta (Racing o Rhythm).
 * Combina rate limiting + deduplicación.
 */
export function canSubmitAnswer(playerId, questionIndex) {
  const key = `answer_${playerId}_q${questionIndex}`;
  if (!dedupeWrite(key, 1200)) {
    console.warn(`[RateLimiter] Respuesta duplicada bloqueada: ${key}`);
    return false;
  }
  if (!answerBucket.consume()) {
    console.warn(`[RateLimiter] Rate limit alcanzado para respuestas`);
    return false;
  }
  return true;
}

/**
 * Verifica si se puede realizar una escritura general a Firebase.
 * Para operaciones como sync de upgrades, join, etc.
 */
export function canWriteGeneral(operationKey) {
  if (!dedupeWrite(operationKey, 800)) {
    console.warn(
      `[RateLimiter] Escritura general duplicada bloqueada: ${operationKey}`,
    );
    return false;
  }
  if (!generalBucket.consume()) {
    console.warn(
      `[RateLimiter] Rate limit alcanzado para escrituras generales`,
    );
    return false;
  }
  return true;
}

/**
 * Verifica si se puede unir a un juego.
 * Los joins son muy costosos (escriben un objeto grande al doc de sesión).
 */
export function canJoinGame(playerId) {
  const key = `join_${playerId}`;
  if (!dedupeWrite(key, 3000)) {
    console.warn(`[RateLimiter] Join duplicado bloqueado: ${key}`);
    return false;
  }
  if (!joinBucket.consume()) {
    console.warn(`[RateLimiter] Rate limit alcanzado para joins`);
    return false;
  }
  return true;
}

// ─── PROTECCIÓN CONTRA MÚLTIPLES PESTAÑAS ────────────────────────────────

/**
 * Intenta adquirir un "lock" de pestaña para una sesión.
 * Si otra pestaña ya tiene la sesión abierta, bloquea la nueva.
 * Usa BroadcastChannel + localStorage como fallback.
 * @param {string} sessionPin - El PIN de la sesión
 * @returns {{ acquired: boolean, release: () => void }}
 */
export function acquireTabLock(sessionPin) {
  const lockKey = `mathkart_tab_${sessionPin}`;
  const myTabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

  try {
    const existing = localStorage.getItem(lockKey);
    if (existing) {
      const parsed = JSON.parse(existing);
      // Si el lock tiene menos de 10 segundos, otra pestaña lo tiene
      if (Date.now() - parsed.ts < 10000) {
        return { acquired: false, release: () => {} };
      }
    }

    // Adquirir el lock
    localStorage.setItem(
      lockKey,
      JSON.stringify({ tabId: myTabId, ts: Date.now() }),
    );

    // Mantener el lock vivo con un heartbeat cada 5 segundos
    const heartbeat = setInterval(() => {
      try {
        localStorage.setItem(
          lockKey,
          JSON.stringify({ tabId: myTabId, ts: Date.now() }),
        );
      } catch {
        // ignore
      }
    }, 5000);

    const release = () => {
      clearInterval(heartbeat);
      try {
        const current = localStorage.getItem(lockKey);
        if (current) {
          const parsed = JSON.parse(current);
          if (parsed.tabId === myTabId) {
            localStorage.removeItem(lockKey);
          }
        }
      } catch {
        // ignore
      }
    };

    // Limpiar al cerrar la pestaña
    window.addEventListener("beforeunload", release);

    return { acquired: true, release };
  } catch {
    // Si localStorage falla, permitir (mejor experiencia > seguridad perfecta)
    return { acquired: true, release: () => {} };
  }
}

// ─── PROTECCIÓN GLOBAL DE ESCRITURAS ─────────────────────────────────────

let totalWritesThisMinute = 0;
let minuteStart = Date.now();
const MAX_WRITES_PER_MINUTE = 30; // Un estudiante normal no necesita más de ~15

/**
 * Verificación global: ¿estamos escribiendo demasiado rápido en general?
 * Esto es una última línea de defensa contra cualquier exploit no previsto.
 */
export function canWriteGlobal() {
  const now = Date.now();
  if (now - minuteStart > 60000) {
    // Reset del contador cada minuto
    totalWritesThisMinute = 0;
    minuteStart = now;
  }
  totalWritesThisMinute++;
  if (totalWritesThisMinute > MAX_WRITES_PER_MINUTE) {
    console.error(
      `[RateLimiter] ¡ALERTA! Más de ${MAX_WRITES_PER_MINUTE} escrituras/minuto. Posible abuso.`,
    );
    return false;
  }
  return true;
}
