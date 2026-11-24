/**
 * Detecta si el dispositivo del usuario tiene aceleración por hardware activa.
 * Si WebGL no está disponible o el navegador está usando un renderizador por software
 * (CPU como SwiftShader, llvmpipe, o Mesa), devuelve false.
 */
export const isHardwareAccelerationAvailable = () => {
  if (typeof window === "undefined" || typeof document === "undefined")
    return false;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return false;

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      const renderer = (
        gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
      ).toLowerCase();
      // Si el navegador usa renderizador por software (emulado en CPU)
      if (/swiftshader|llvmpipe|software rasterizer|mesa/i.test(renderer)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Detecta si el dispositivo del usuario es de bajos recursos (memoria, procesador),
 * si carece de aceleración por hardware o si tiene activado el modo ahorro/patata.
 */
export const isPotatoDevice = () => {
  if (typeof window === "undefined" || typeof navigator === "undefined")
    return false;

  // 0. Preferencia manual guardada por el usuario en localStorage
  try {
    const saved = localStorage.getItem("mathkart_potato_mode");
    if (saved !== null) return saved === "true";
  } catch {
    // ignore
  }

  // 1. Falta de aceleración por hardware (o GPU desactivada / software fallback)
  if (!isHardwareAccelerationAvailable()) {
    return true;
  }

  // 2. Preferencia de accesibilidad del sistema operativo: Reducción de movimiento
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return true;
  }

  // 3. Detectar memoria RAM (2GB o menos es patata)
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) {
    return true;
  }

  // 4. Detectar procesador (2 núcleos o menos)
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
    return true;
  }

  // 5. Detectar conexión lenta a internet o ahorro de datos
  const connection =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  if (connection) {
    if (
      connection.effectiveType === "slow-2g" ||
      connection.effectiveType === "2g" ||
      connection.saveData === true
    ) {
      return true;
    }
  }

  // 6. Dispositivos móviles antiguos (iOS <= 12 o Android <= 7)
  const isOldIOS = /OS (7|8|9|10|11|12)_/i.test(navigator.userAgent);
  const isOldAndroid = /Android [2-7]\./i.test(navigator.userAgent);
  if (isOldIOS || isOldAndroid) return true;

  return false;
};

/**
 * Aplica o remueve la clase CSS 'potato-mode' en document.body
 */
export const applyPotatoModeClass = (enabled) => {
  if (typeof document === "undefined") return;
  if (enabled) {
    document.body.classList.add("potato-mode");
  } else {
    document.body.classList.remove("potato-mode");
  }
};

/**
 * Guarda la preferencia del usuario y actualiza la clase en el DOM
 */
export const setPotatoModePreference = (enabled) => {
  try {
    localStorage.setItem("mathkart_potato_mode", String(enabled));
  } catch {
    // Ignorar si localStorage no está disponible (modo privado/SSR)
  }
  applyPotatoModeClass(enabled);
};
