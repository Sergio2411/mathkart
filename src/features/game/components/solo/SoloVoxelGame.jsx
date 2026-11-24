import React, { useState } from "react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import { playBlockHit, playBlockBreak } from "../../utils/bossAudio";
import { Sparkles, Pickaxe } from "lucide-react";

const ORES = [
  {
    letter: "A",
    name: "Mena de Oro",
    gem: "🪙",
    bgFront: "bg-amber-500",
    bgTop: "bg-amber-400",
    bgSide: "bg-amber-600",
    border: "border-amber-700",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.5)]",
    particleColor: "#f59e0b",
  },
  {
    letter: "B",
    name: "Mena de Diamante",
    gem: "💎",
    bgFront: "bg-cyan-500",
    bgTop: "bg-cyan-400",
    bgSide: "bg-cyan-600",
    border: "border-cyan-700",
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.5)]",
    particleColor: "#06b6d4",
  },
  {
    letter: "C",
    name: "Mena de Redstone",
    gem: "🔴",
    bgFront: "bg-red-600",
    bgTop: "bg-red-500",
    bgSide: "bg-red-700",
    border: "border-red-800",
    glow: "shadow-[0_0_20px_rgba(239,68,68,0.5)]",
    particleColor: "#ef4444",
  },
  {
    letter: "D",
    name: "Mena de Esmeralda",
    gem: "🟢",
    bgFront: "bg-emerald-500",
    bgTop: "bg-emerald-400",
    bgSide: "bg-emerald-600",
    border: "border-emerald-700",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.5)]",
    particleColor: "#10b981",
  },
];

export default function SoloVoxelGame({
  shuffledOptions,
  selectedOption,
  handleRhythmAnswer,
  hasSelected,
  selectedAvatarConfig,
  nickname,
}) {
  const [minedBlockIdx, setMinedBlockIdx] = useState(null);
  const [isSwinging, setIsSwinging] = useState(false);
  const [particles, setParticles] = useState([]);

  const handleMineBlock = (originalIndex, displayIdx) => {
    setMinedBlockIdx(displayIdx);
    setIsSwinging(true);
    playBlockHit();

    // Generar partículas voxel
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: Math.random(),
      angle: (i / 8) * 360,
      color: ORES[displayIdx].particleColor,
    }));
    setParticles(newParticles);

    setTimeout(() => {
      playBlockBreak();
      setIsSwinging(false);
      handleRhythmAnswer(originalIndex);
    }, 280);

    setTimeout(() => {
      setParticles([]);
      setMinedBlockIdx(null);
    }, 700);
  };

  return (
    <div className="flex-1 flex flex-col justify-between select-none relative overflow-hidden font-sans">
      <style>{`
        .voxel-scene {
          perspective: 900px;
        }
        .cube-3d {
          transform-style: preserve-3d;
          transform: rotateX(-20deg) rotateY(25deg);
          transition: transform 0.25s ease-out, filter 0.2s;
        }
        .cube-3d:hover {
          transform: rotateX(-12deg) rotateY(15deg) scale3d(1.05, 1.05, 1.05);
        }
        .cube-selected {
          transform: rotateX(-10deg) rotateY(10deg) scale3d(1.12, 1.12, 1.12) !important;
          animation: cubeShake 0.3s infinite ease-in-out;
        }
        @keyframes cubeShake {
          0%, 100% { transform: rotateX(-10deg) rotateY(10deg) translate3d(0, 0, 0); }
          50% { transform: rotateX(-12deg) rotateY(14deg) translate3d(2px, -3px, 0); }
        }
        .pixel-border {
          box-shadow: inset -4px -4px 0px rgba(0,0,0,0.35), inset 4px 4px 0px rgba(255,255,255,0.35);
        }
        @keyframes pickaxeSwing {
          0% { transform: rotate(0deg) translate(0, 0); }
          50% { transform: rotate(-55deg) translate(-15px, 15px); }
          100% { transform: rotate(0deg) translate(0, 0); }
        }
        .pickaxe-animated {
          animation: pickaxeSwing 0.28s ease-in-out;
        }
      `}</style>

      {/* AMBIENTE 3D VOXEL / ESCENARIO DE MINERÍA */}
      <div className="relative flex-1 flex flex-col lg:flex-row items-center justify-between gap-6 p-4 md:p-6 voxel-scene">
        {/* LADO IZQUIERDO: PERSONAJE MINERO EN PLATAFORMA DE TIERRA */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="relative flex items-center">
            {/* Avatar Minero */}
            <div className="relative">
              <CustomAvatar
                config={selectedAvatarConfig}
                seed={nickname}
                className="w-24 h-24 sm:w-28 sm:h-28 filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)]"
              />
              {/* Casco o pico sostenido */}
              <div
                className={`absolute -right-5 bottom-0 text-4xl sm:text-5xl select-none filter drop-shadow origin-bottom-left transition-transform ${
                  isSwinging ? "pickaxe-animated" : "rotate-12"
                }`}
              >
                ⛏️
              </div>
            </div>
          </div>

          {/* Bloque de Césped / Bloque de Tierra voxel bajo los pies */}
          <div className="mt-2 w-28 sm:w-32 h-8 bg-amber-900 border-2 border-green-800 rounded-sm pixel-border relative flex items-center justify-center">
            <div className="absolute top-0 inset-x-0 h-2.5 bg-green-600 pixel-border" />
            <span className="text-[10px] font-black uppercase text-amber-200 mt-2 tracking-widest">
              MINERO
            </span>
          </div>
        </div>

        {/* LADO DERECHO: LAS 4 MENAS MINERALES 3D (OPCIONES A, B, C, D) */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-2xl">
          {shuffledOptions.map((optObj, displayIdx) => {
            const ore = ORES[displayIdx];
            const isSelected = selectedOption === optObj.originalIndex;
            const isMined = minedBlockIdx === displayIdx;

            return (
              <div
                key={optObj.originalIndex}
                onClick={() =>
                  handleMineBlock(optObj.originalIndex, displayIdx)
                }
                className={`group relative bg-gray-900/80 backdrop-blur-md border-2 p-4 rounded-2xl cursor-pointer transition-all duration-200 flex items-center gap-4 ${
                  isSelected
                    ? `border-white ${ore.glow} scale-[1.02] bg-gray-800`
                    : hasSelected
                      ? "border-gray-800 opacity-60"
                      : "border-gray-700 hover:border-gray-500 hover:bg-gray-800/90"
                }`}
              >
                {/* Cubo 3D Voxel con CSS Transforms */}
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 cube-3d relative ${
                      isMined || isSelected ? "cube-selected" : ""
                    }`}
                  >
                    {/* Cara Frontal */}
                    <div
                      className={`absolute inset-0 ${ore.bgFront} border-2 ${ore.border} pixel-border flex items-center justify-center text-xl font-black text-white drop-shadow`}
                    >
                      <span>{ore.letter}</span>
                      <span className="absolute text-xs bottom-0.5 right-1">
                        {ore.gem}
                      </span>
                    </div>

                    {/* Grietas de picar cuando está seleccionado */}
                    {isMined && (
                      <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-black/80 animate-ping" />
                    )}
                  </div>
                </div>

                {/* Texto de la Respuesta con LaTeX MathRenderer */}
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-black uppercase text-gray-400 flex items-center gap-1.5 mb-1">
                    <span>{ore.name}</span>
                    <span className="text-xs">{ore.gem}</span>
                  </div>
                  <MathRenderer
                    as="div"
                    className={`font-black text-base sm:text-lg leading-snug transition-colors ${
                      isSelected ? "text-white" : "text-gray-200"
                    }`}
                    content={optObj.text}
                  />
                </div>

                {/* Indicador de seleccionado */}
                {isSelected && (
                  <div className="w-7 h-7 rounded-lg bg-green-500 border border-green-300 text-white flex items-center justify-center text-sm font-black shrink-0">
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* HOTBAR INFERIOR ESTILO INVENTARIO DE MINECRAFT */}
      <div className="mt-auto p-3 bg-gray-950/90 border-t-2 border-gray-800 flex items-center justify-center gap-2">
        <div className="flex items-center gap-1.5 bg-gray-900 border-2 border-gray-700 px-3 py-1.5 rounded-xl pixel-border text-xs font-black">
          <span className="text-base">⛏️</span>
          <span className="text-gray-300">Pico de Diamante</span>
        </div>
        <div className="flex items-center gap-1.5 bg-gray-900 border-2 border-gray-700 px-3 py-1.5 rounded-xl pixel-border text-xs font-black">
          <span className="text-base">🪙</span>
          <span className="text-amber-300">Modo Minería 3D</span>
        </div>
        <div className="hidden sm:flex items-center gap-1 bg-gray-900 border-2 border-gray-700 px-3 py-1.5 rounded-xl pixel-border text-xs font-black text-emerald-400">
          <Sparkles size={14} /> Haz clic en el bloque para picar tu respuesta
        </div>
      </div>
    </div>
  );
}
