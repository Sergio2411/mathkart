/**
 * Motor de Temporadas y Eventos Especiales de MathKart
 * Detecta la temporada activa según la fecha o configuración de la sesión.
 */

export const SEASONS = {
  HALLOWEEN: "HALLOWEEN",
  CHRISTMAS: "CHRISTMAS",
  DEFAULT: "DEFAULT",
};

/**
 * Determina la temporada según el calendario
 */
export function getActiveCalendarSeason() {
  const now = new Date();
  const month = now.getMonth(); // 9 = Octubre, 10 = Noviembre, 11 = Diciembre, 0 = Enero
  const date = now.getDate();

  // Halloween ha concluido
  // Navidad: Noviembre, Diciembre hasta el 6 de Enero
  if (month === 10 || month === 11 || (month === 0 && date <= 6)) {
    return SEASONS.CHRISTMAS;
  }

  return SEASONS.DEFAULT;
}

/**
 * Obtiene la configuración completa del tema estacional
 * @param {string} themeOverride - 'AUTO', 'HALLOWEEN', 'DEFAULT', etc.
 */
export function getSeasonTheme(themeOverride = "AUTO") {
  let activeSeason = themeOverride;
  if (!themeOverride || themeOverride === "AUTO") {
    activeSeason = getActiveCalendarSeason();
  }

  if (activeSeason === SEASONS.HALLOWEEN) {
    return {
      id: SEASONS.HALLOWEEN,
      isHalloween: true,
      isChristmas: false,
      name: "Especial Noche de Brujas",
      badge: "🎃 HALLOWEEN",
      floatingEmojis: ["🎃", "🦇", "👻", "🕸️", "🍬", "🕷️"],
      boss: {
        name: "El Rey Calabaza",
        title: "Señor de las Sombras Matemáticas",
        emoji: "🎃",
        defeatEmoji: "💥",
        defeatText: "¡CALABAZA APLASTADA!",
        glowClass: "drop-shadow-[0_0_65px_rgba(249,115,22,0.95)]",
        attackLabels: {
          FIRE: {
            title: "¡Llamarada Espectral!",
            desc: "El Rey Calabaza desata fuego fatuo y te ha aturdido.",
            icon: "🎃🔥",
          },
          ICE: {
            title: "¡Niebla Fantasmagórica!",
            desc: "Un frío de ultratumba te ha paralizado.",
            icon: "👻❄️",
          },
          EARTHQUAKE: {
            title: "¡Enjambre de Murciélagos!",
            desc: "¡Murciélagos de pesadilla nublan el campo de batalla!",
            icon: "🦇💨",
          },
        },
      },
      kartSticker: "🎃",
      colors: {
        accent: "from-orange-500 to-amber-600",
        border: "border-orange-500/40",
        tagBg: "bg-orange-950/80 text-orange-300 border-orange-500/30",
        glow: "shadow-[0_0_20px_rgba(249,115,22,0.35)]",
      },
    };
  }

  if (activeSeason === SEASONS.CHRISTMAS) {
    return {
      id: SEASONS.CHRISTMAS,
      isHalloween: false,
      isChristmas: true,
      name: "Especial de Navidad",
      badge: "🎄 NAVIDAD",
      floatingEmojis: ["❄️", "🎄", "⛄", "🎁", "🔔", "⭐", "🦌", "🎅"],
      boss: {
        name: "El Krampus Navideño",
        title: "Señor de la Ventisca Glacial",
        emoji: "👹",
        defeatEmoji: "⭐",
        defeatText: "¡NAVIDAD SALVADA!",
        glowClass: "drop-shadow-[0_0_65px_rgba(34,197,94,0.95)]",
        attackLabels: {
          FIRE: {
            title: "¡Lluvia de Carbón Ardiente!",
            desc: "¡El jefe te ha lanzado carbón ardiente y te ha aturdido!",
            icon: "🎁🔥",
          },
          ICE: {
            title: "¡Ventisca Navideña!",
            desc: "¡Una ventisca helada de nieve te ha congelado las ruedas!",
            icon: "❄️⛄",
          },
          EARTHQUAKE: {
            title: "¡Avalancha de Regalos!",
            desc: "¡Una descomunal avalancha sacude todo el circuito!",
            icon: "🏔️❄️",
          },
        },
      },
      kartSticker: "🎄",
      colors: {
        accent: "from-red-600 via-emerald-600 to-green-700",
        border: "border-emerald-500/40",
        tagBg: "bg-emerald-950/80 text-emerald-300 border-emerald-500/30",
        glow: "shadow-[0_0_20px_rgba(16,185,129,0.35)]",
      },
    };
  }

  // DEFAULT
  return {
    id: SEASONS.DEFAULT,
    isHalloween: false,
    isChristmas: false,
    name: "Clásico",
    badge: null,
    floatingEmojis: [],
    boss: {
      name: "Dragón del Caos",
      title: "Jefe de la Mazmorra",
      emoji: "🐉",
      defeatEmoji: "🏆",
      defeatText: "¡DERROTADO!",
      glowClass: "drop-shadow-[0_0_60px_rgba(239,68,68,0.7)]",
      attackLabels: {
        FIRE: {
          title: "¡Llamarada Aturdidora!",
          desc: "El jefe te ha prendido fuego y te ha aturdido.",
          icon: "🔥",
        },
        ICE: {
          title: "¡Congelación Absoluta!",
          desc: "Estás atrapado en el hielo del jefe.",
          icon: "❄️",
        },
        EARTHQUAKE: {
          title: "¡Terremoto Terrenal!",
          desc: "El suelo tiembla intensamente bajo tus ruedas.",
          icon: "🪨",
        },
      },
    },
    kartSticker: null,
    colors: {
      accent: "from-blue-600 to-indigo-600",
      border: "border-blue-500/30",
      tagBg: "bg-gray-800 text-gray-300 border-gray-700",
      glow: "",
    },
  };
}
