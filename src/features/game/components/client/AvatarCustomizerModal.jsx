import React, { useState, useMemo } from "react";
import { Check, Dices, Palette, X, Sparkles } from "lucide-react";
import { cn } from "../../../../shared/utils/tailwind";
import CustomAvatar, {
  QUIZIZZ_PRESETS,
  QUIZIZZ_COLORS,
  COLOR_MAP,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
} from "../../../../shared/components/CustomAvatar";
import {
  generateRandomQuizizzAvatar,
  getQuizizzAvatarFromSeed,
} from "../../../../shared/components/avatar/quizizzAvatarConstants";

const TABS = [
  {
    id: "presets",
    icon: "⭐",
    title: "Monstruos Famosos",
    desc: "Estilos completos listos para usar",
  },
  {
    id: "color",
    icon: "🎨",
    title: "Color de Piel",
    desc: "Tono principal del cuerpo",
  },
  {
    id: "shape",
    icon: "🔷",
    title: "Forma del Cuerpo",
    desc: "Silueta del monstruo",
  },
  {
    id: "patterns",
    icon: "✨",
    title: "Estampado y Pancita",
    desc: "Detalles en el pecho",
  },
  {
    id: "eyes",
    icon: "👀",
    title: "Ojos y Mirada",
    desc: "Expresiones faciales",
  },
  {
    id: "mouth",
    icon: "👄",
    title: "Boca y Sonrisa",
    desc: "Dientes, gestos y expresiones",
  },
  {
    id: "horns",
    icon: "🦷",
    title: "Orejas y Cuernos",
    desc: "Antenas, orejas y cuernos",
  },
  {
    id: "accessories",
    icon: "🎩",
    title: "Accesorios y Extras",
    desc: "Sombreros y objetos",
  },
];

function OptionTile({
  isSelected,
  onClick,
  previewConfig,
  colorDot,
  name,
  showLabel = true,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={name}
      className={cn(
        "group relative flex flex-col items-center justify-between p-1.5 sm:p-2 rounded-2xl border-2 transition-all duration-150 active:scale-95 overflow-hidden",
        isSelected
          ? "border-purple-400 bg-purple-500/25 shadow-md shadow-purple-500/30 scale-[1.03]"
          : "border-gray-800/90 bg-gray-950/70 hover:border-gray-700 hover:bg-gray-900/80 text-gray-300",
      )}
    >
      {isSelected && (
        <span className="absolute top-1 right-1 z-20 w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] font-black shadow">
          ✓
        </span>
      )}

      <div className="w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center relative my-0.5 transition-transform duration-150 group-hover:scale-110">
        {previewConfig ? (
          <CustomAvatar
            config={previewConfig}
            className="w-full h-full drop-shadow-md"
          />
        ) : colorDot ? (
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shadow-lg border-2 border-white/20 relative overflow-hidden"
            style={{
              backgroundColor: colorDot,
              boxShadow: isSelected ? `0 0 14px ${colorDot}` : "none",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/40" />
          </div>
        ) : null}
      </div>

      {showLabel && (
        <span
          className={cn(
            "text-[9px] sm:text-[10px] font-bold truncate w-full text-center mt-0.5 transition-colors px-0.5",
            isSelected
              ? "text-purple-200 font-black"
              : "text-gray-400 group-hover:text-gray-200",
          )}
        >
          {name}
        </span>
      )}
    </button>
  );
}

export default function AvatarCustomizerModal({
  isOpen,
  onClose,
  selectedAvatarConfig,
  setSelectedAvatarConfig,
  nickname,
}) {
  const [customizerTab, setCustomizerTab] = useState("presets");

  const currentConfig = useMemo(() => {
    if (selectedAvatarConfig && selectedAvatarConfig.bodyShape) {
      return selectedAvatarConfig;
    }
    return getQuizizzAvatarFromSeed(nickname || "player");
  }, [selectedAvatarConfig, nickname]);

  const activeColor = useMemo(() => {
    return COLOR_MAP[currentConfig.bodyColor] || QUIZIZZ_COLORS[0];
  }, [currentConfig.bodyColor]);

  const activeShape = useMemo(() => {
    return SHAPES.find((s) => s.id === currentConfig.bodyShape) || SHAPES[0];
  }, [currentConfig.bodyShape]);

  const activeTabInfo = useMemo(() => {
    return TABS.find((t) => t.id === customizerTab) || TABS[0];
  }, [customizerTab]);

  const itemCount = useMemo(() => {
    switch (customizerTab) {
      case "presets":
        return QUIZIZZ_PRESETS.length;
      case "color":
        return QUIZIZZ_COLORS.length;
      case "shape":
        return SHAPES.length;
      case "patterns":
        return PATTERNS.length;
      case "eyes":
        return EYES.length;
      case "mouth":
        return MOUTHS.length;
      case "horns":
        return HORNS.length;
      case "accessories":
        return ACCESSORIES.length;
      default:
        return 0;
    }
  }, [customizerTab]);

  if (!isOpen) return null;

  const handleUpdateConfig = (key, value) => {
    if (!setSelectedAvatarConfig) return;
    setSelectedAvatarConfig((prev) => ({
      ...(prev || currentConfig),
      [key]: value,
    }));
  };

  const handleRandomize = () => {
    const rnd = generateRandomQuizizzAvatar();
    setSelectedAvatarConfig?.(rnd);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-gray-900 rounded-2xl sm:rounded-3xl border border-gray-700/80 shadow-2xl w-full max-w-md md:max-w-4xl max-h-[96vh] md:max-h-[88vh] flex flex-col overflow-hidden">
        {/* Cabecera del Modal */}
        <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between bg-gray-950/60 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Palette size={16} />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base text-white tracking-wide flex items-center gap-1.5">
                Personaliza tu Monstruo
                <Sparkles size={14} className="text-yellow-400" />
              </h3>
              <p className="text-[10px] text-gray-400 font-bold hidden sm:block">
                Tus cambios se ven en vivo en la pantalla del profesor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition active:scale-95"
            title="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Cuerpo del modal: 2 columnas en desktop, stacked en mobile */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Mobile: Escenario compacto superior */}
          <div
            className="md:hidden flex items-center justify-between px-3 py-2 border-b border-gray-800 shrink-0 transition-all duration-300 relative overflow-hidden"
            style={{
              background: `radial-gradient(circle at 20% 50%, ${activeColor.base}33 0%, #030712 80%)`,
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-full blur-md opacity-60"
                  style={{ backgroundColor: activeColor.base }}
                />
                <CustomAvatar
                  config={currentConfig}
                  className="w-12 h-12 shrink-0 drop-shadow-xl relative z-10"
                  animated
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[120px]">
                  {nickname || "Tu Monstruo"}
                </span>
                <span className="text-xs font-black text-white flex items-center gap-1">
                  <span>{activeShape.icon}</span>
                  <span className="truncate max-w-[120px]">
                    {activeShape.name}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomize}
                className="text-xs font-bold text-yellow-300 bg-yellow-500/20 border border-yellow-500/40 px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition active:scale-95"
                title="Monstruo Aleatorio"
              >
                <Dices size={14} />
                <span>Azar</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black text-xs px-3 py-1.5 rounded-xl transition active:scale-95 flex items-center gap-1 shadow-md shadow-emerald-500/30"
              >
                <Check size={14} /> ¡Listo!
              </button>
            </div>
          </div>

          {/* Desktop: Columna de Estudio / Showcase fija */}
          <div
            className="hidden md:flex flex-col items-center justify-between w-56 lg:w-64 shrink-0 border-r border-gray-800 p-4 relative overflow-hidden transition-all duration-300"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${activeColor.base}26 0%, #030712 75%)`,
            }}
          >
            <div
              className="absolute top-0 left-0 w-full h-1"
              style={{ backgroundColor: activeColor.base }}
            />

            {/* Escenario central del avatar */}
            <div className="flex flex-col items-center my-auto w-full">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-900/80 px-2.5 py-0.5 rounded-full border border-gray-700/60 mb-2 shadow truncate max-w-full">
                {nickname || "Tu Monstruo"}
              </span>

              <div className="relative my-2 flex items-center justify-center">
                <div
                  className="absolute w-32 h-32 rounded-full blur-2xl opacity-50 transition-all duration-500 pointer-events-none"
                  style={{ backgroundColor: activeColor.base }}
                />
                <CustomAvatar
                  config={currentConfig}
                  className="w-28 h-28 lg:w-32 lg:h-32 drop-shadow-2xl relative z-10 transition-transform duration-300 hover:scale-105"
                  animated
                  shadow
                />
              </div>

              {/* Pedestal decorativo */}
              <div className="w-24 h-3.5 rounded-full bg-black/50 border border-white/5 blur-[1px] shadow-inner mb-2" />

              {/* Resumen del monstruo */}
              <div className="text-center">
                <p className="text-xs font-black text-white flex items-center justify-center gap-1">
                  <span>{activeShape.icon}</span>
                  <span>{activeShape.name}</span>
                </p>
                <p className="text-[10px] font-bold text-gray-400">
                  {activeColor.name}
                </p>
              </div>
            </div>

            {/* Botones de acción inferiores */}
            <div className="w-full flex flex-col gap-2 mt-2">
              <button
                type="button"
                onClick={handleRandomize}
                className="w-full text-xs font-black text-yellow-300 hover:text-yellow-200 bg-yellow-500/15 hover:bg-yellow-500/25 border border-yellow-500/40 py-2 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
              >
                <Dices size={15} /> ¡ALEATORIO!
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-gray-950 font-black text-sm py-2.5 rounded-xl transition active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
              >
                <Check size={16} /> ¡Listo!
              </button>
            </div>
          </div>

          {/* Columna Derecha: Tabs de Categorías SOLO ICONOS + Grilla Visual */}
          <div className="flex flex-col flex-1 min-h-0 min-w-0 bg-gray-900/60">
            {/* Barra de pestañas SOLO ICONOS: Todos caben en una sola fila sin scroll horizontal ni elementos ocultos */}
            <div className="shrink-0 border-b border-gray-800 bg-gray-950/80 px-1.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between sm:justify-start gap-1 sm:gap-2">
              {TABS.map((tab) => {
                const isActive = customizerTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCustomizerTab(tab.id)}
                    className={cn(
                      "flex-1 min-w-0 max-w-[44px] h-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center text-base sm:text-xl transition-all duration-150 active:scale-90 relative",
                      isActive
                        ? "bg-gradient-to-tr from-purple-600 to-indigo-500 text-white shadow-md shadow-purple-500/40 ring-2 ring-purple-400 scale-105"
                        : "bg-gray-900/90 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800/80",
                    )}
                    title={tab.title}
                    aria-label={tab.title}
                  >
                    <span>{tab.icon}</span>
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-1 bg-purple-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Subbarra de contexto: Muestra el nombre y descripción de la categoría activa */}
            <div className="px-3 py-1.5 bg-gray-950/40 border-b border-gray-800/60 flex items-center justify-between text-xs shrink-0">
              <div className="flex items-center gap-1.5 font-black text-gray-200 min-w-0 truncate">
                <span className="text-base shrink-0">{activeTabInfo.icon}</span>
                <span className="truncate">{activeTabInfo.title}</span>
                <span className="text-[11px] text-gray-500 font-normal hidden sm:inline shrink-0">
                  — {activeTabInfo.desc}
                </span>
              </div>
              <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20 shrink-0 ml-2">
                {itemCount} opciones
              </span>
            </div>

            {/* Contenedor scrolleable de opciones visuales */}
            <div
              className="p-2.5 sm:p-3 overflow-y-auto flex-1 custom-scrollbar"
              style={{ scrollbarWidth: "thin" }}
            >
              {/* 1. PRESETS FAMOSOS */}
              {customizerTab === "presets" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-2 sm:gap-2.5">
                  {QUIZIZZ_PRESETS.map((p) => {
                    const isSelected =
                      currentConfig.bodyShape === p.config.bodyShape &&
                      currentConfig.bodyColor === p.config.bodyColor &&
                      currentConfig.eyes === p.config.eyes;
                    return (
                      <OptionTile
                        key={p.id}
                        isSelected={isSelected}
                        onClick={() => setSelectedAvatarConfig?.(p.config)}
                        previewConfig={p.config}
                        name={p.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 2. COLOR */}
              {customizerTab === "color" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {QUIZIZZ_COLORS.map((col) => {
                    const isSelected = currentConfig.bodyColor === col.id;
                    return (
                      <OptionTile
                        key={col.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("bodyColor", col.id)}
                        colorDot={col.base}
                        name={col.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 3. FORMA / CUERPO */}
              {customizerTab === "shape" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {SHAPES.map((s) => {
                    const isSelected = currentConfig.bodyShape === s.id;
                    const preview = {
                      ...currentConfig,
                      bodyShape: s.id,
                    };
                    return (
                      <OptionTile
                        key={s.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("bodyShape", s.id)}
                        previewConfig={preview}
                        name={`${s.icon} ${s.name}`}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 4. ESTAMPADO */}
              {customizerTab === "patterns" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {PATTERNS.map((pat) => {
                    const isSelected =
                      (currentConfig.bodyPattern || "none") === pat.id;
                    const preview = {
                      ...currentConfig,
                      bodyPattern: pat.id,
                    };
                    return (
                      <OptionTile
                        key={pat.id}
                        isSelected={isSelected}
                        onClick={() =>
                          handleUpdateConfig("bodyPattern", pat.id)
                        }
                        previewConfig={preview}
                        name={pat.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 5. OJOS */}
              {customizerTab === "eyes" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {EYES.map((eye) => {
                    const isSelected = currentConfig.eyes === eye.id;
                    const preview = {
                      ...currentConfig,
                      eyes: eye.id,
                    };
                    return (
                      <OptionTile
                        key={eye.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("eyes", eye.id)}
                        previewConfig={preview}
                        name={eye.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 6. BOCA */}
              {customizerTab === "mouth" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {MOUTHS.map((m) => {
                    const isSelected = currentConfig.mouth === m.id;
                    const preview = {
                      ...currentConfig,
                      mouth: m.id,
                    };
                    return (
                      <OptionTile
                        key={m.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("mouth", m.id)}
                        previewConfig={preview}
                        name={m.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 7. CUERNOS / OREJAS */}
              {customizerTab === "horns" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {HORNS.map((h) => {
                    const isSelected = currentConfig.horns === h.id;
                    const preview = {
                      ...currentConfig,
                      horns: h.id,
                    };
                    return (
                      <OptionTile
                        key={h.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("horns", h.id)}
                        previewConfig={preview}
                        name={h.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}

              {/* 8. ACCESORIOS */}
              {customizerTab === "accessories" && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {ACCESSORIES.map((acc) => {
                    const isSelected = currentConfig.accessory === acc.id;
                    const preview = {
                      ...currentConfig,
                      accessory: acc.id,
                    };
                    return (
                      <OptionTile
                        key={acc.id}
                        isSelected={isSelected}
                        onClick={() => handleUpdateConfig("accessory", acc.id)}
                        previewConfig={preview}
                        name={acc.name}
                        showLabel
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pie del Modal (Mobile) */}
        <div className="md:hidden p-2.5 border-t border-gray-800 bg-gray-950/70 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-gray-950 font-black text-sm py-2.5 rounded-xl transition active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Check size={16} /> ¡Listo, Usar Este Monstruo!
          </button>
        </div>
      </div>
    </div>
  );
}
