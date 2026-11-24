import { useState } from "react";
import {
  Dices,
  Sparkles,
  Check,
  Flame,
  Smile,
  Crown,
  Palette,
} from "lucide-react";
import CustomAvatar, {
  QUIZIZZ_COLORS,
  QUIZIZZ_PRESETS,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
} from "../../../shared/components/CustomAvatar";
import {
  getQuizizzAvatarFromSeed,
  generateRandomQuizizzAvatar,
} from "../../../shared/components/avatar/quizizzAvatarConstants";
import { doc } from "firebase/firestore";
import { db } from "../../../shared/config/firebase";
import { safeUpdateDoc } from "../../../shared/utils/firebaseUtils";
import { toast } from "sonner";

const DASHBOARD_TABS = [
  { id: "shape", label: "Cuerpo", icon: "🔷" },
  { id: "color", label: "Color", icon: "🎨" },
  { id: "patterns", label: "Estampado", icon: "✨" },
  { id: "eyes", label: "Ojos", icon: "👀" },
  { id: "mouth", label: "Boca", icon: "👄" },
  { id: "horns", label: "Orejas", icon: "🦷" },
  { id: "accessories", label: "Extras", icon: "🎩" },
];

function TabTile({ isSelected, onClick, previewConfig, colorDot, name }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex flex-col items-center justify-between p-2.5 rounded-2xl border-2 transition-all duration-150 active:scale-95 overflow-hidden ${
        isSelected
          ? "border-purple-400 bg-purple-500/20 shadow-lg shadow-purple-500/25 scale-[1.02]"
          : "border-gray-800 bg-gray-950/70 hover:border-gray-700 hover:bg-gray-800/60 text-gray-300"
      }`}
    >
      {isSelected && (
        <span className="absolute top-1.5 right-1.5 z-10 w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] font-black shadow">
          ✓
        </span>
      )}

      <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center relative my-1 transition-transform group-hover:scale-110">
        {previewConfig ? (
          <CustomAvatar
            config={previewConfig}
            className="w-full h-full drop-shadow-md"
          />
        ) : colorDot ? (
          <div
            className="w-10 h-10 rounded-full shadow-lg border-2 border-white/20 relative overflow-hidden"
            style={{
              backgroundColor: colorDot,
              boxShadow: isSelected ? `0 0 16px ${colorDot}` : "none",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/40" />
          </div>
        ) : null}
      </div>

      <span
        className={`text-xs font-bold truncate w-full text-center mt-1 transition-colors px-1 ${
          isSelected
            ? "text-purple-200 font-black"
            : "text-gray-400 group-hover:text-gray-200"
        }`}
        title={name}
      >
        {name}
      </span>
    </button>
  );
}

export default function AvatarTab({ user, updateUserLocally }) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("shape");
  const [config, setConfig] = useState(() => {
    if (user?.avatarConfig && user.avatarConfig.bodyShape) {
      return user.avatarConfig;
    }
    return getQuizizzAvatarFromSeed(user?.displayName || "player");
  });

  const handleUpdate = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleRandomize = () => {
    const randomConfig = generateRandomQuizizzAvatar();
    setConfig(randomConfig);
    toast.info("¡Nuevo monstruo aleatorio generado!", { duration: 1500 });
  };

  const handleApplyPreset = (preset) => {
    setConfig(preset.config);
    toast.success(`¡Aplicado estilo "${preset.name}"!`, { duration: 1500 });
  };

  const saveAvatar = async () => {
    setLoading(true);
    try {
      await safeUpdateDoc(doc(db, "users", user.uid), {
        avatarConfig: config,
      });
      updateUserLocally({ avatarConfig: config });
      toast.success("¡Avatar guardado con éxito!");
    } catch {
      toast.error("Error al guardar el avatar.");
    }
    setLoading(false);
  };

  const activeColorObj =
    QUIZIZZ_COLORS.find((c) => c.id === config.bodyColor) || QUIZIZZ_COLORS[0];
  const activeShapeObj =
    SHAPES.find((s) => s.id === config.bodyShape) || SHAPES[0];

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6 lg:gap-8 pb-12">
      {/* Columna Izquierda: Vista Previa y Acciones */}
      <div className="lg:w-1/3 flex flex-col items-center gap-6">
        <div
          className="rounded-3xl p-6 sm:p-8 border border-gray-800 shadow-2xl w-full flex flex-col items-center relative overflow-hidden transition-all duration-300"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${activeColorObj.base}33 0%, #030712 80%)`,
          }}
        >
          <div
            className="absolute top-0 left-0 w-full h-1.5"
            style={{ backgroundColor: activeColorObj.base }}
          />

          <div className="relative my-4 flex items-center justify-center">
            {/* Soft Ambient Glow */}
            <div
              className="absolute w-44 h-44 rounded-full blur-2xl opacity-50 transition-all duration-500 pointer-events-none"
              style={{ backgroundColor: activeColorObj.base }}
            />
            <CustomAvatar
              config={config}
              className="w-44 h-44 drop-shadow-2xl animate-bounce"
              animated
              shadow
            />
          </div>

          <h2 className="text-2xl font-black italic uppercase text-white mb-1 tracking-wider text-center">
            {user.displayName}
          </h2>

          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border mb-6"
            style={{
              backgroundColor: `${activeColorObj.base}20`,
              borderColor: `${activeColorObj.base}50`,
              color: activeColorObj.light,
            }}
          >
            <span>{activeShapeObj.icon}</span>
            <span>{activeShapeObj.name}</span>
          </div>

          <button
            type="button"
            onClick={handleRandomize}
            className="w-full bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-700 font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 transition active:scale-95 mb-3 shadow"
          >
            <Dices size={18} className="text-yellow-400" />
            ¡Generar Aleatorio!
          </button>

          <button
            type="button"
            onClick={saveAvatar}
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-gray-950 font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition active:scale-95 disabled:opacity-50"
          >
            <Check size={20} />
            {loading ? "GUARDANDO..." : "GUARDAR AVATAR"}
          </button>
        </div>

        {/* Monstruos Populares / Presets Rápidos */}
        <div className="w-full bg-gray-900/80 rounded-3xl p-5 border border-gray-800 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-400 mb-3">
            <Flame size={16} className="text-orange-400" />
            Monstruos Famosos (1-Clic)
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {QUIZIZZ_PRESETS.map((p) => {
              const isActive =
                config.bodyShape === p.config.bodyShape &&
                config.bodyColor === p.config.bodyColor &&
                config.eyes === p.config.eyes;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className={`flex flex-col items-center p-1.5 rounded-xl border transition-all ${
                    isActive
                      ? "border-yellow-400 bg-yellow-400/10 scale-105 shadow-md shadow-yellow-500/20"
                      : "border-gray-800 bg-gray-950 hover:border-gray-700 hover:bg-gray-800/50"
                  }`}
                  title={p.name}
                >
                  <CustomAvatar config={p.config} className="w-9 h-9 mb-1" />
                  <span className="text-[10px] font-bold text-gray-300 truncate w-full text-center">
                    {p.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Columna Derecha: Taller de Personalización con Pestañas y Vistas Previas */}
      <div className="lg:w-2/3 bg-gray-900 rounded-3xl p-5 sm:p-7 border border-gray-800 shadow-xl flex flex-col min-h-[500px]">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-purple-600/20 text-purple-400 border border-purple-500/30 rounded-2xl">
            <Palette size={22} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Taller de Monstruos Quizizz
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm font-bold">
              Diseña tu criatura corredora con accesorios, expresiones y colores
            </p>
          </div>
        </div>

        {/* Pestañas de Navegación */}
        <div className="flex items-center justify-between sm:justify-start gap-1 sm:gap-2 pb-3 overflow-x-auto border-b border-gray-800/80 mb-5 custom-scrollbar">
          {DASHBOARD_TABS.map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                title={tab.label}
                aria-label={tab.label}
                className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-2 text-xs font-bold rounded-xl sm:rounded-full transition-all shrink-0 flex items-center justify-center gap-1.5 border ${
                  isTabActive
                    ? "text-white bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-500 shadow-md shadow-purple-500/30 scale-[1.02] font-black"
                    : "text-gray-400 bg-gray-950/70 hover:text-gray-200 hover:bg-gray-800 border-gray-800"
                }`}
              >
                <span className="text-base sm:text-sm">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Opciones con Vistas Previas en Tiempo Real */}
        <div className="flex-1 overflow-y-auto pr-1">
          {/* 1. Forma del Cuerpo */}
          {activeTab === "shape" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Smile size={16} className="text-purple-400" /> Forma del
                Monstruo
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {SHAPES.map((shape) => {
                  const isSelected = config.bodyShape === shape.id;
                  const preview = { ...config, bodyShape: shape.id };
                  return (
                    <TabTile
                      key={shape.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("bodyShape", shape.id)}
                      previewConfig={preview}
                      name={`${shape.icon} ${shape.name}`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Color Principal */}
          {activeTab === "color" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Palette size={16} className="text-cyan-400" /> Color de Piel /
                Pelaje
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {QUIZIZZ_COLORS.map((col) => {
                  const isSelected = config.bodyColor === col.id;
                  return (
                    <TabTile
                      key={col.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("bodyColor", col.id)}
                      colorDot={col.base}
                      name={col.name}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Estampado */}
          {activeTab === "patterns" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-green-400" /> Estampado o
                Pancita
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {PATTERNS.map((pat) => {
                  const isSelected = (config.bodyPattern || "none") === pat.id;
                  const preview = { ...config, bodyPattern: pat.id };
                  return (
                    <TabTile
                      key={pat.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("bodyPattern", pat.id)}
                      previewConfig={preview}
                      name={pat.name}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Ojos */}
          {activeTab === "eyes" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-yellow-400" /> Expresión de
                Ojos
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {EYES.map((eye) => {
                  const isSelected = config.eyes === eye.id;
                  const preview = { ...config, eyes: eye.id };
                  return (
                    <TabTile
                      key={eye.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("eyes", eye.id)}
                      previewConfig={preview}
                      name={eye.name}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Boca */}
          {activeTab === "mouth" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                Boca y Dientes
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {MOUTHS.map((m) => {
                  const isSelected = config.mouth === m.id;
                  const preview = { ...config, mouth: m.id };
                  return (
                    <TabTile
                      key={m.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("mouth", m.id)}
                      previewConfig={preview}
                      name={m.name}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Cuernos y Orejas */}
          {activeTab === "horns" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                Cuernos, Orejas y Antenas
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {HORNS.map((h) => {
                  const isSelected = config.horns === h.id;
                  const preview = { ...config, horns: h.id };
                  return (
                    <TabTile
                      key={h.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("horns", h.id)}
                      previewConfig={preview}
                      name={h.name}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. Accesorios */}
          {activeTab === "accessories" && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Crown size={16} className="text-yellow-400" /> Accesorios y
                Sombreros
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {ACCESSORIES.map((acc) => {
                  const isSelected = config.accessory === acc.id;
                  const preview = { ...config, accessory: acc.id };
                  return (
                    <TabTile
                      key={acc.id}
                      isSelected={isSelected}
                      onClick={() => handleUpdate("accessory", acc.id)}
                      previewConfig={preview}
                      name={acc.name}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
