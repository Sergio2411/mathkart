import { Snowflake, Zap } from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";

export default function SimpleGame({
  question,
  onAnswer,
  feedback,
  selectedOption,
  isFrozen,
  freezeTime,
  progress: _progress,
  totalQ,
  nickname,
  selectedAvatar,
  activePower,
  setActivePower,
  players,
  playerId,
  examTimeLeft,
  formatTime,
  lastAttack: _lastAttack,
  isChanneling: _isChanneling,
  setIsChanneling,
}) {
  // Players list
  const playersList = Object.entries(players || {})
    .map(([id, p]) => ({
      id,
      ...p,
    }))
    .sort((a, b) => (b.progress || 0) - (a.progress || 0));

  const _localPlayer = players?.[playerId];

  const handleActivatePower = () => {
    if (!activePower || isFrozen) return;
    const power = activePower;
    setActivePower(null);

    // Simplification for the 2D mode, we just trigger the attack
    if (power === "LASER") {
      setIsChanneling(true);
      setTimeout(() => {
        setIsChanneling(false);
      }, 2500);
    }
  };

  return (
    <div className="w-full h-screen bg-gray-950 flex flex-col font-sans text-white">
      {/* HEADER SIMPLIFICADO */}
      <header className="p-4 bg-gray-900 border-b border-gray-800 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-gray-800 px-3 py-1 rounded-lg">
            <span className="text-xs text-gray-500 font-bold block uppercase tracking-widest">
              CARRERA 2D
            </span>
            <span className="font-black italic">
              {nickname} {selectedAvatar}
            </span>
          </div>
        </div>
        {examTimeLeft !== null && (
          <div className="font-mono text-xl font-black text-blue-400 bg-blue-900/30 px-4 py-1 rounded-lg border border-blue-500/30">
            {formatTime(examTimeLeft)}
          </div>
        )}
      </header>

      {/* PISTA 2D (Reemplazo del 3D) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-950">
        {playersList.map((p, _idx) => {
          const pProgress = (p.progress / (totalQ || 1)) * 100;
          const isMe = p.id === playerId;

          return (
            <div
              key={p.id}
              className={`relative h-12 bg-gray-800 rounded-full flex items-center px-2 overflow-hidden border ${isMe ? "border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]" : "border-gray-700"}`}
            >
              <div
                className={`absolute top-0 left-0 h-full transition-all duration-700 ease-out ${isMe ? "bg-purple-600/40" : "bg-gray-600/30"}`}
                style={{ width: `${Math.min(100, Math.max(0, pProgress))}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 ease-out z-10 text-3xl"
                style={{
                  left: `calc(${Math.min(100, Math.max(0, pProgress))}% - 40px)`,
                }}
              >
                {p.avatar}
              </div>
              <div className="z-20 relative pl-2 font-bold italic uppercase opacity-50">
                {p.nickname}
              </div>
            </div>
          );
        })}
      </div>

      {/* ZONA DE PREGUNTA Y PODERES */}
      <div className="shrink-0 p-4 bg-gray-900 border-t-4 border-purple-600 relative">
        {/* Overlay de Congelamiento */}
        {isFrozen && (
          <div className="absolute inset-0 z-50 bg-cyan-900/80 flex items-center justify-center backdrop-blur-sm rounded-t-2xl">
            <div className="text-center animate-pulse">
              <Snowflake size={40} className="text-white mx-auto mb-2" />
              <div className="text-xl font-black italic text-cyan-200 uppercase tracking-widest">
                ¡CONGELADO!
              </div>
              <div className="text-4xl font-mono font-black text-white">
                {freezeTime}s
              </div>
            </div>
          </div>
        )}

        <MathRenderer
          as="h3"
          className="text-xl font-bold mb-4 min-h-[60px] flex items-center justify-center text-center"
          content={question?.text || "Esperando pregunta..."}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {question?.options?.map((opt, idx) => {
            let stateClass =
              "bg-gray-800 hover:bg-gray-700 text-gray-200 border-gray-600";
            if (selectedOption === idx) {
              if (feedback === "CORRECT")
                stateClass =
                  "bg-green-600 border-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)]";
              else if (feedback === "WRONG")
                stateClass =
                  "bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]";
              else stateClass = "bg-yellow-500 border-yellow-400 text-black";
            } else if (feedback === "WRONG" && selectedOption !== null) {
              stateClass = "bg-gray-800 opacity-50";
            }

            return (
              <button
                key={idx}
                disabled={feedback !== null || isFrozen}
                onClick={() => onAnswer(idx)}
                className={`p-4 rounded-xl border-2 font-bold transition-all text-lg ${stateClass}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Botón de Poder */}
        <div className="flex justify-center h-16">
          {activePower && !isFrozen && (
            <button
              onClick={handleActivatePower}
              className={`px-8 py-2 rounded-full font-black italic text-xl uppercase tracking-widest flex items-center gap-3 animate-bounce shadow-xl
                ${
                  activePower === "LASER"
                    ? "bg-red-600 text-white hover:bg-red-500 border-4 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.6)]"
                    : "bg-cyan-500 text-black hover:bg-cyan-400 border-4 border-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
                }`}
            >
              <Zap fill="currentColor" />
              USAR {activePower}
              <Zap fill="currentColor" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
