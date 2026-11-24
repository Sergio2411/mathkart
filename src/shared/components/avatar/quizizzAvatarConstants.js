export const QUIZIZZ_COLORS = [
  {
    id: "purple",
    name: "Púrpura Galáctico",
    base: "#8B5CF6",
    light: "#A78BFA",
    dark: "#6D28D9",
    contrast: "#FFFFFF",
  },
  {
    id: "cyan",
    name: "Cyan Neón",
    base: "#06B6D4",
    light: "#22D3EE",
    dark: "#0891B2",
    contrast: "#FFFFFF",
  },
  {
    id: "lime",
    name: "Verde Alien",
    base: "#10B981",
    light: "#34D399",
    dark: "#059669",
    contrast: "#FFFFFF",
  },
  {
    id: "emerald",
    name: "Esmeralda",
    base: "#22C55E",
    light: "#4ADE80",
    dark: "#16A34A",
    contrast: "#FFFFFF",
  },
  {
    id: "yellow",
    name: "Amarillo Rayo",
    base: "#FACC15",
    light: "#FDE047",
    dark: "#D97706",
    contrast: "#78350F",
  },
  {
    id: "orange",
    name: "Naranja Fuego",
    base: "#F97316",
    light: "#FB923C",
    dark: "#EA580C",
    contrast: "#FFFFFF",
  },
  {
    id: "pink",
    name: "Rosa Chicle",
    base: "#EC4899",
    light: "#F472B6",
    dark: "#DB2777",
    contrast: "#FFFFFF",
  },
  {
    id: "magenta",
    name: "Magenta Cósmico",
    base: "#D946EF",
    light: "#E879F9",
    dark: "#A21CAF",
    contrast: "#FFFFFF",
  },
  {
    id: "red",
    name: "Rojo Pasión",
    base: "#EF4444",
    light: "#F87171",
    dark: "#DC2626",
    contrast: "#FFFFFF",
  },
  {
    id: "blue",
    name: "Azul Eléctrico",
    base: "#3B82F6",
    light: "#60A5FA",
    dark: "#1D4ED8",
    contrast: "#FFFFFF",
  },
  {
    id: "slate",
    name: "Gris Titanio",
    base: "#64748B",
    light: "#94A3B8",
    dark: "#334155",
    contrast: "#FFFFFF",
  },
  {
    id: "mint",
    name: "Menta Fresca",
    base: "#14B8A6",
    light: "#2DD4BF",
    dark: "#0F766E",
    contrast: "#FFFFFF",
  },
  {
    id: "amber",
    name: "Dorado Solar",
    base: "#D97706",
    light: "#F59E0B",
    dark: "#B45309",
    contrast: "#FFFFFF",
  },
  {
    id: "coral",
    name: "Coral Neón",
    base: "#FB7185",
    light: "#FDA4AF",
    dark: "#E11D48",
    contrast: "#FFFFFF",
  },
  {
    id: "indigo",
    name: "Índigo Profundo",
    base: "#6366F1",
    light: "#818CF8",
    dark: "#4338CA",
    contrast: "#FFFFFF",
  },
  {
    id: "teal",
    name: "Turquesa Marino",
    base: "#0D9488",
    light: "#14B8A6",
    dark: "#0F766E",
    contrast: "#FFFFFF",
  },
  {
    id: "dark-void",
    name: "Obsidiana / Sombra",
    base: "#1E293B",
    light: "#334155",
    dark: "#0F172A",
    contrast: "#FFFFFF",
  },
];

export const COLOR_MAP = QUIZIZZ_COLORS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

export const SHAPES = [
  { id: "blob", name: "Slime / Blob", icon: "💧" },
  { id: "bean", name: "Frijolito", icon: "💊" },
  { id: "cyclops", name: "Cónico", icon: "🍐" },
  { id: "squircle", name: "Cubito", icon: "🧊" },
  { id: "ghost", name: "Fantasmita", icon: "👻" },
  { id: "dino", name: "Dino / Spiky", icon: "🦖" },
  { id: "star", name: "Estrella Espacial", icon: "⭐" },
  { id: "egg", name: "Huevito / Oval", icon: "🥚" },
  { id: "triangle", name: "Piramidal / Triángulo", icon: "📐" },
  { id: "cat", name: "Gatito / Michi", icon: "🐱" },
];

export const PATTERNS = [
  { id: "none", name: "Liso" },
  { id: "belly", name: "Pancita" },
  { id: "spots", name: "Manchas" },
  { id: "stripes", name: "Rayas" },
  { id: "star", name: "Estrella" },
  { id: "heart", name: "Corazón" },
  { id: "lightning", name: "Rayo" },
  { id: "scales", name: "Escamas Dragón" },
  { id: "tie-dye", name: "Remolino" },
];

export const EYES = [
  { id: "cyclops", name: "Cíclope Gigante" },
  { id: "sparkle", name: "Doble Ojo Tierno" },
  { id: "happy", name: "Ojos Felices (^ ^)" },
  { id: "wink", name: "Guiño (; -)" },
  { id: "cool-shades", name: "Gafas de Sol" },
  { id: "nerd-glasses", name: "Lentes Redondos" },
  { id: "dizzy", name: "Espirales (@ @)" },
  { id: "stars", name: "Estrellas (★ ★)" },
  { id: "sleepy", name: "Relajado / Chill" },
  { id: "laser", name: "Visor Cyborg Láser" },
  { id: "hearts", name: "Ojos Enamorados (♥ ♥)" },
  { id: "pirate-patch", name: "Parche Pirata" },
  { id: "cute-big", name: "Ojazos Kawaii" },
  { id: "crying-laughing", name: "Risa Feliz (XD)" },
];

export const MOUTHS = [
  { id: "toothy-grin", name: "Dientitos de Monstruo" },
  { id: "silly-tongue", name: "Lengua Traviesa" },
  { id: "fangs", name: "Colmillitos" },
  { id: "big-smile", name: "Gran Sonrisa" },
  { id: "cute-cat", name: "Boquita :3" },
  { id: "surprised", name: "Sorprendido 'O'" },
  { id: "smirk", name: "Sonrisita Pícara" },
  { id: "bubblegum", name: "Chicle Rosa 🫧" },
  { id: "mustache", name: "Bigote Elegante 🥸" },
  { id: "open-laugh", name: "Carcajada Abierta :D" },
  { id: "whistle", name: "Silbidito 😗" },
  { id: "pacifier", name: "Chupón Bebé 👶" },
];

export const HORNS = [
  { id: "none", name: "Sin Cuernos" },
  { id: "antennae", name: "Antenas Alien" },
  { id: "horns", name: "Cuernitos" },
  { id: "cat-ears", name: "Orejas de Gato" },
  { id: "round-ears", name: "Orejas de Oso" },
  { id: "unicorn", name: "Cuerno de Unicornio" },
  { id: "tuft", name: "Cresta de Pelo" },
  { id: "dragon-horns", name: "Cuernos de Dragón 🐉" },
  { id: "bunny-ears", name: "Orejas de Conejo 🐰" },
  { id: "sprout", name: "Brote / Plantita 🌱" },
  { id: "bat-wings", name: "Alitas de Murciélago 🦇" },
  { id: "viking", name: "Casco Vikingo 🪖" },
];

export const ACCESSORIES = [
  { id: "none", name: "Ninguno" },
  { id: "party-hat", name: "Gorro de Fiesta" },
  { id: "cap", name: "Gorra Deportiva" },
  { id: "headphones", name: "Audífonos Gamer" },
  { id: "crown", name: "Corona Real" },
  { id: "bow-tie", name: "Moño Elegante" },
  { id: "halo", name: "Halo Celestial" },
  { id: "flower", name: "Flor Tropical" },
  { id: "wizard-hat", name: "Sombrero de Mago 🧙" },
  { id: "pirate-hat", name: "Sombrero Pirata 🏴‍☠️" },
  { id: "chef-hat", name: "Gorro de Chef 👨‍🍳" },
  { id: "bandana", name: "Bandana Ninja 🥷" },
  { id: "golden-chain", name: "Cadena de Oro 💰" },
  { id: "coffee-mug", name: "Taza de Café ☕" },
];

export const QUIZIZZ_PRESETS = [
  {
    id: "spooky_jack",
    name: "Calabacita 🎃",
    config: {
      bodyShape: "squircle",
      bodyColor: "orange",
      bodyPattern: "belly",
      eyes: "stars",
      mouth: "toothy-grin",
      horns: "tuft",
      accessory: "crown",
    },
  },
  {
    id: "spooky_ghost",
    name: "Fantasmín 👻",
    config: {
      bodyShape: "ghost",
      bodyColor: "purple",
      bodyPattern: "none",
      eyes: "dizzy",
      mouth: "surprised",
      horns: "none",
      accessory: "party-hat",
    },
  },
  {
    id: "spooky_bat",
    name: "Vampirito 🦇",
    config: {
      bodyShape: "cyclops",
      bodyColor: "red",
      bodyPattern: "stripes",
      eyes: "cool-shades",
      mouth: "fangs",
      horns: "horns",
      accessory: "bow-tie",
    },
  },
  {
    id: "bloop",
    name: "Bloop",
    config: {
      bodyShape: "blob",
      bodyColor: "purple",
      bodyPattern: "belly",
      eyes: "cyclops",
      mouth: "toothy-grin",
      horns: "antennae",
      accessory: "party-hat",
    },
  },
  {
    id: "zog",
    name: "Zog",
    config: {
      bodyShape: "bean",
      bodyColor: "lime",
      bodyPattern: "spots",
      eyes: "sparkle",
      mouth: "silly-tongue",
      horns: "cat-ears",
      accessory: "cap",
    },
  },
  {
    id: "bubbles",
    name: "Bubbles",
    config: {
      bodyShape: "ghost",
      bodyColor: "cyan",
      bodyPattern: "belly",
      eyes: "sparkle",
      mouth: "big-smile",
      horns: "none",
      accessory: "headphones",
    },
  },
  {
    id: "sparky",
    name: "Sparky",
    config: {
      bodyShape: "dino",
      bodyColor: "yellow",
      bodyPattern: "star",
      eyes: "stars",
      mouth: "toothy-grin",
      horns: "horns",
      accessory: "crown",
    },
  },
  {
    id: "mochi",
    name: "Mochi",
    config: {
      bodyShape: "squircle",
      bodyColor: "pink",
      bodyPattern: "belly",
      eyes: "happy",
      mouth: "cute-cat",
      horns: "round-ears",
      accessory: "flower",
    },
  },
  {
    id: "rex",
    name: "Rex",
    config: {
      bodyShape: "cyclops",
      bodyColor: "orange",
      bodyPattern: "stripes",
      eyes: "cool-shades",
      mouth: "fangs",
      horns: "horns",
      accessory: "none",
    },
  },
  {
    id: "blaze",
    name: "Blaze",
    config: {
      bodyShape: "bean",
      bodyColor: "red",
      bodyPattern: "belly",
      eyes: "wink",
      mouth: "big-smile",
      horns: "tuft",
      accessory: "bow-tie",
    },
  },
  {
    id: "cosmo",
    name: "Cosmo",
    config: {
      bodyShape: "ghost",
      bodyColor: "magenta",
      bodyPattern: "spots",
      eyes: "dizzy",
      mouth: "surprised",
      horns: "unicorn",
      accessory: "halo",
    },
  },
  {
    id: "shadow",
    name: "Shadow",
    config: {
      bodyShape: "squircle",
      bodyColor: "slate",
      bodyPattern: "none",
      eyes: "cool-shades",
      mouth: "smirk",
      horns: "cat-ears",
      accessory: "headphones",
    },
  },
  {
    id: "minty",
    name: "Minty",
    config: {
      bodyShape: "blob",
      bodyColor: "mint",
      bodyPattern: "star",
      eyes: "sleepy",
      mouth: "silly-tongue",
      horns: "antennae",
      accessory: "party-hat",
    },
  },
  {
    id: "dragon_boss",
    name: "Dragón Bebé 🐉",
    config: {
      bodyShape: "cat",
      bodyColor: "amber",
      bodyPattern: "scales",
      eyes: "laser",
      mouth: "fangs",
      horns: "dragon-horns",
      accessory: "golden-chain",
    },
  },
  {
    id: "cyber_bot",
    name: "Cyborg 2077 🤖",
    config: {
      bodyShape: "squircle",
      bodyColor: "dark-void",
      bodyPattern: "lightning",
      eyes: "laser",
      mouth: "toothy-grin",
      horns: "antennae",
      accessory: "headphones",
    },
  },
  {
    id: "grand_wizard",
    name: "Mago Astral 🧙",
    config: {
      bodyShape: "triangle",
      bodyColor: "indigo",
      bodyPattern: "star",
      eyes: "nerd-glasses",
      mouth: "mustache",
      horns: "sprout",
      accessory: "wizard-hat",
    },
  },
  {
    id: "captain_jack",
    name: "Capitán Pirata 🏴‍☠️",
    config: {
      bodyShape: "bean",
      bodyColor: "teal",
      bodyPattern: "stripes",
      eyes: "pirate-patch",
      mouth: "smirk",
      horns: "none",
      accessory: "pirate-hat",
    },
  },
  {
    id: "master_chef",
    name: "Chef Maestro 👨‍🍳",
    config: {
      bodyShape: "egg",
      bodyColor: "coral",
      bodyPattern: "belly",
      eyes: "happy",
      mouth: "open-laugh",
      horns: "round-ears",
      accessory: "chef-hat",
    },
  },
  {
    id: "cute_bunny",
    name: "Conejito Kawaii 🐰",
    config: {
      bodyShape: "star",
      bodyColor: "pink",
      bodyPattern: "heart",
      eyes: "cute-big",
      mouth: "cute-cat",
      horns: "bunny-ears",
      accessory: "flower",
    },
  },
];

// Helper to hash a string to positive integer
export function hashString(str = "") {
  let hash = 0;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Generate deterministic avatar config from any seed (username, id, emoji, etc.)
export function getQuizizzAvatarFromSeed(seed = "player") {
  const hash = hashString(seed);
  const bodyShape = SHAPES[hash % SHAPES.length].id;
  const bodyColor = QUIZIZZ_COLORS[(hash >> 2) % QUIZIZZ_COLORS.length].id;
  const bodyPattern = PATTERNS[(hash >> 4) % PATTERNS.length].id;
  const eyes = EYES[(hash >> 6) % EYES.length].id;
  const mouth = MOUTHS[(hash >> 8) % MOUTHS.length].id;
  const horns = HORNS[(hash >> 10) % HORNS.length].id;
  const accessory = ACCESSORIES[(hash >> 12) % ACCESSORIES.length].id;

  return {
    type: "quizizz",
    bodyShape,
    bodyColor,
    bodyPattern,
    eyes,
    mouth,
    horns,
    accessory,
  };
}

// Generate completely random avatar
export function generateRandomQuizizzAvatar() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
  return {
    type: "quizizz",
    bodyShape: pick(SHAPES),
    bodyColor: pick(QUIZIZZ_COLORS),
    bodyPattern: pick(PATTERNS),
    eyes: pick(EYES),
    mouth: pick(MOUTHS),
    horns: pick(HORNS),
    accessory: pick(ACCESSORIES),
  };
}
