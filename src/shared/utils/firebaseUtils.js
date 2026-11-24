import { updateDoc } from "firebase/firestore";
import { canWriteGlobal } from "./clientRateLimiter";

/**
 * safeUpdateDoc — updateDoc con reintentos automáticos exponenciales.
 * Perfecto para internet inestable: si falla por red, reintenta hasta 3 veces.
 * Incluye protección global contra abuso (máx 30 escrituras/minuto).
 */
export async function safeUpdateDoc(docRef, data, maxRetries = 3) {
  // Última línea de defensa: bloquear si el cliente está escribiendo demasiado
  if (!canWriteGlobal()) {
    console.error(
      "[safeUpdateDoc] Escritura bloqueada por límite global. Posible abuso.",
    );
    return;
  }
  let lastError;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      await updateDoc(docRef, data);
      return; // éxito
    } catch (err) {
      lastError = err;
      // Solo reintentar en errores de red, no en errores de permisos
      const isNetworkError =
        err?.code === "unavailable" ||
        err?.code === "deadline-exceeded" ||
        err?.message?.includes("network") ||
        err?.message?.includes("offline");

      if (!isNetworkError || attempt === maxRetries - 1) {
        throw err;
      }
      // Espera exponencial: 500ms, 1000ms, 2000ms
      await new Promise((res) => setTimeout(res, 500 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

/**
 * Convierte un Timestamp de Firebase o ISO string a milisegundos reales.
 */
export function getTimestampMs(ts) {
  if (!ts) return null;
  if (typeof ts === "number") return ts;
  if (ts.toMillis) return ts.toMillis();
  if (ts.seconds !== undefined) return ts.seconds * 1000;
  return new Date(ts).getTime();
}
