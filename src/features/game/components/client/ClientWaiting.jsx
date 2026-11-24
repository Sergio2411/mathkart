import { useState } from "react";
import { Palette, Clock, Sparkles } from "lucide-react";
import { doc } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import { safeUpdateDoc } from "../../../../shared/utils/firebaseUtils";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import AvatarCustomizerModal from "./AvatarCustomizerModal";

export default function ClientWaiting({
  selectedAvatar,
  selectedAvatarConfig,
  setSelectedAvatarConfig,
  nickname,
  timeLeft,
  formatTime,
  pin,
  playerId,
  sessionTheme,
}) {
  const [showCustomizer, setShowCustomizer] = useState(false);
  const season = getSeasonTheme(sessionTheme);

  const syncAvatarUpdate = async (newConfig) => {
    if (setSelectedAvatarConfig) {
      setSelectedAvatarConfig(newConfig);
    }
    try {
      localStorage.setItem("mathkart_avatar_config", JSON.stringify(newConfig));
    } catch {
      // Ignore localStorage errors
    }
    if (pin && playerId) {
      try {
        await safeUpdateDoc(doc(db, "sessions", pin), {
          [`players.${playerId}.avatarConfig`]: newConfig,
        });
      } catch (err) {
        console.error("Error updating avatar in session:", err);
      }
    }
  };

  const handleCustomizerUpdate = (updaterOrValue) => {
    const nextConfig =
      typeof updaterOrValue === "function"
        ? updaterOrValue(selectedAvatarConfig)
        : updaterOrValue;
    syncAvatarUpdate(nextConfig);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6 text-center animate-fade-in relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none -top-20" />
      <div className="absolute w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none -bottom-20" />

      <div className="relative mt-2 flex flex-col items-center z-10 w-full max-w-sm">
        {/* Interactive Avatar Card */}
        <div
          onClick={() => setShowCustomizer(true)}
          className="group relative cursor-pointer mb-3 transition-transform hover:scale-105 active:scale-95"
          title="Toca para cambiar tu personaje"
        >
          <div className="drop-shadow-[0_12px_28px_rgba(168,85,247,0.45)]">
            <CustomAvatar
              config={selectedAvatarConfig}
              seed={nickname || selectedAvatar || "driver"}
              className="w-36 h-36 sm:w-44 sm:h-44"
              animated
              shadow
            />
          </div>
          {/* Quick change hint badge */}
          <div className="absolute -bottom-1 -right-1 bg-purple-600 text-white p-2 rounded-full shadow-lg border-2 border-gray-900 group-hover:bg-purple-500 transition">
            <Palette size={16} />
          </div>
        </div>

        {/* Change character button */}
        <button
          type="button"
          onClick={() => setShowCustomizer(true)}
          className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-900/30 border border-purple-400/30 transition hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Palette size={14} /> Cambiar Personaje
        </button>

        {/* Nickname & Badge */}
        {season.badge && (
          <div
            className={`mb-2 px-3 py-1 rounded-full border font-black text-xs uppercase tracking-widest flex items-center gap-1.5 animate-pulse ${
              season.colors?.tagBg ||
              "bg-orange-950/80 border-orange-500/50 text-orange-400"
            }`}
          >
            <span>{season.floatingEmojis?.[0] || "✨"}</span>
            <span>{season.badge}</span>
            <span>{season.floatingEmojis?.[1] || "✨"}</span>
          </div>
        )}
        <h2 className="text-3xl sm:text-4xl font-black italic uppercase tracking-wider bg-gradient-to-r from-white via-purple-100 to-gray-300 bg-clip-text text-transparent truncate max-w-xs">
          {nickname}
        </h2>
        <div className="mt-2 text-xs font-extrabold text-purple-300 uppercase tracking-widest bg-purple-900/40 px-3.5 py-1 rounded-full border border-purple-500/30 flex items-center gap-1.5">
          <Sparkles size={13} className="text-yellow-400" />
          Piloto en Pista
        </div>

        {/* Auto-Start Countdown Timer or Waiting Pill */}
        {timeLeft !== null && timeLeft !== undefined ? (
          timeLeft > 0 ? (
            <div className="mt-6 w-full bg-gradient-to-b from-yellow-500/20 to-yellow-600/10 text-yellow-300 px-6 py-4 rounded-3xl border-2 border-yellow-400/50 shadow-[0_0_35px_rgba(250,204,21,0.25)] animate-pulse">
              <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-widest font-black text-yellow-400 mb-1">
                <Clock size={16} />
                <span>La partida inicia en</span>
              </div>
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]">
                {formatTime ? formatTime(timeLeft) : `${timeLeft}s`}
              </div>
            </div>
          ) : (
            <div className="mt-6 w-full bg-green-500/20 text-green-300 px-6 py-3.5 rounded-2xl border border-green-500/50 shadow-[0_0_25px_rgba(34,197,94,0.3)] animate-pulse">
              <p className="text-sm font-black uppercase tracking-widest">
                🚀 ¡Iniciando carrera...!
              </p>
            </div>
          )
        ) : (
          <div className="mt-6 bg-purple-600/20 text-purple-300 px-6 py-3 rounded-full text-xs font-black tracking-widest uppercase animate-pulse border border-purple-500/40 shadow-lg shadow-purple-900/20 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
            Esperando señal de salida...
          </div>
        )}
      </div>

      {/* Modal / Diálogo de Personalización de Avatar en Espera (Solo Íconos sin etiquetas de texto) */}
      <AvatarCustomizerModal
        isOpen={showCustomizer}
        onClose={() => setShowCustomizer(false)}
        selectedAvatarConfig={selectedAvatarConfig}
        setSelectedAvatarConfig={handleCustomizerUpdate}
        nickname={nickname}
      />
    </div>
  );
}
