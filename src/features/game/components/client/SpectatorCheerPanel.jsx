import React, { useState, useEffect, useRef, memo } from "react";
import { safeUpdateDoc } from "../../../../shared/utils/firebaseUtils";
import { doc } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import { Sparkles, MessageCircle, Smile, X, Clock } from "lucide-react";

const CHEER_MESSAGES = [
  { text: "¡Tú puedes! 💪", emoji: "💪" },
  { text: "¡Con todo! 🔥", emoji: "🔥" },
  { text: "¡Casi lo tienes! ⚡", emoji: "⚡" },
  { text: "¡No te rindas! 🚀", emoji: "🚀" },
  { text: "¡Poder matemático! 🧠", emoji: "🧠" },
  { text: "¡Eres un crack! 😎", emoji: "😎" },
  { text: "¡Apunta bien! 🎯", emoji: "🎯" },
  { text: "¡Cuidado con el golpe! 🛡️", emoji: "🛡️" },
];

const FUNNY_MESSAGES = [
  { text: "¡Dale con la chancla! 🩴", emoji: "🩴" },
  { text: "¡El jefe tiembla de miedo! 😱", emoji: "😱" },
  { text: "¡Acelera que nos dormimos! 🐢", emoji: "🐢" },
  { text: "¿Quién invita la pizza? 🍕", emoji: "🍕" },
  { text: "¡Hazlo por el reino! 👑", emoji: "👑" },
  { text: "¡Baila mientras calculas! 🕺", emoji: "🕺" },
];

const LIGHT_EFFECTS = [
  {
    type: "CONFETTI",
    label: "Pica Pica",
    emoji: "🎉",
    gradient:
      "from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white",
  },
  {
    type: "FIREWORKS",
    label: "Fuegos",
    emoji: "🎆",
    gradient:
      "from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white",
  },
  {
    type: "STARS",
    label: "Estrellas",
    emoji: "⭐",
    gradient:
      "from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-gray-950 font-black",
  },
  {
    type: "APPLAUSE",
    label: "Aplausos",
    emoji: "👏",
    gradient:
      "from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white",
  },
];

const COOLDOWN_DURATION_MS = 4500;

export default memo(function SpectatorCheerPanel({
  pin,
  playerId,
  nickname,
  selectedAvatar,
  selectedTarget,
  onClearTarget,
}) {
  const [activeCategory, setActiveCategory] = useState("CHEERS"); // "CHEERS", "FUNNY", "EFFECTS"
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const cooldownEndRef = useRef(0);
  const timerRef = useRef(null);

  // Limpiar timer al desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCooldown = () => {
    cooldownEndRef.current = Date.now() + COOLDOWN_DURATION_MS;
    setCooldownRemaining(COOLDOWN_DURATION_MS);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const remaining = Math.max(0, cooldownEndRef.current - Date.now());
      setCooldownRemaining(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current);
      }
    }, 100);
  };

  const handleSendReaction = async ({ type = "COMMENT", text, emoji }) => {
    if (cooldownRemaining > 0 || !pin) return;

    // Iniciar cooldown de inmediato en el cliente
    startCooldown();

    try {
      const payload = {
        id: `${Date.now()}_${playerId || "anon"}`,
        senderId: playerId || "anon",
        senderNickname: nickname || "Espectador",
        senderAvatar: selectedAvatar || "👾",
        targetNickname: selectedTarget ? selectedTarget.nickname : null,
        type: type,
        text: type === "COMMENT" ? text : `¡Lanzó ${text}!`,
        emoji: emoji || "✨",
        timestamp: Date.now(),
      };

      await safeUpdateDoc(doc(db, "sessions", pin), {
        live_cheer: payload,
      });
    } catch (e) {
      console.error("Error enviando aliento/efecto:", e);
    }
  };

  const isCoolingDown = cooldownRemaining > 0;
  const cooldownSeconds = Math.ceil(cooldownRemaining / 1000);
  const cooldownPercent = Math.min(
    100,
    (cooldownRemaining / COOLDOWN_DURATION_MS) * 100,
  );

  return (
    <div className="bg-gray-900/90 border border-purple-500/30 rounded-3xl p-4 sm:p-5 backdrop-blur-md shadow-2xl">
      {/* HEADER: DESTINATARIO Y ESTADO */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-gray-800">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-gray-300">
          <span className="text-purple-400">📣</span>
          <span>Destinatario:</span>
          {selectedTarget ? (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-600/30 border border-purple-400/50 text-purple-200">
              <span>{selectedTarget.avatar || "👾"}</span>
              <span className="font-extrabold max-w-[120px] truncate">
                {selectedTarget.nickname}
              </span>
              <button
                onClick={onClearTarget}
                className="hover:text-white transition p-0.5"
                title="Cambiar a toda la clase"
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 font-extrabold">
              🌟 Toda la clase
            </span>
          )}
        </div>

        {/* INDICADOR DE COOLDOWN */}
        {isCoolingDown && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 animate-pulse">
            <Clock size={13} />
            <span>Recargando ({cooldownSeconds}s)</span>
          </div>
        )}
      </div>

      {/* BARRA DE PROGRESO DE COOLDOWN */}
      {isCoolingDown && (
        <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden mb-3.5 border border-amber-500/30">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-100 ease-linear"
            style={{ width: `${cooldownPercent}%` }}
          />
        </div>
      )}

      {/* PESTAÑAS DE CATEGORÍA */}
      <div className="flex gap-1.5 mb-3 bg-gray-950/80 p-1 rounded-2xl border border-gray-800">
        <button
          onClick={() => setActiveCategory("CHEERS")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all ${
            activeCategory === "CHEERS"
              ? "bg-purple-600 text-white shadow-md scale-[1.02]"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <MessageCircle size={14} />
          <span>Ánimos</span>
        </button>

        <button
          onClick={() => setActiveCategory("FUNNY")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all ${
            activeCategory === "FUNNY"
              ? "bg-indigo-600 text-white shadow-md scale-[1.02]"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Smile size={14} />
          <span>Graciosos</span>
        </button>

        <button
          onClick={() => setActiveCategory("EFFECTS")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all ${
            activeCategory === "EFFECTS"
              ? "bg-gradient-to-r from-pink-600 to-amber-500 text-white shadow-md scale-[1.02]"
              : "text-pink-400 hover:text-white"
          }`}
        >
          <Sparkles size={14} />
          <span>Efectos ✨</span>
        </button>
      </div>

      {/* BOTONES PREDETERMINADOS SEGÚN CATEGORÍA */}
      {activeCategory === "CHEERS" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CHEER_MESSAGES.map((msg, i) => (
            <button
              key={i}
              disabled={isCoolingDown}
              onClick={() =>
                handleSendReaction({
                  type: "COMMENT",
                  text: msg.text,
                  emoji: msg.emoji,
                })
              }
              className={`p-2.5 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md ${
                isCoolingDown
                  ? "bg-gray-800/50 border-gray-700/40 text-gray-500 cursor-not-allowed opacity-60"
                  : "bg-purple-950/50 border-purple-500/40 text-purple-200 hover:bg-purple-900/60 hover:border-purple-400 hover:text-white hover:scale-[1.02]"
              }`}
            >
              <span>{msg.emoji}</span>
              <span className="truncate">{msg.text}</span>
            </button>
          ))}
        </div>
      )}

      {activeCategory === "FUNNY" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {FUNNY_MESSAGES.map((msg, i) => (
            <button
              key={i}
              disabled={isCoolingDown}
              onClick={() =>
                handleSendReaction({
                  type: "COMMENT",
                  text: msg.text,
                  emoji: msg.emoji,
                })
              }
              className={`p-2.5 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md ${
                isCoolingDown
                  ? "bg-gray-800/50 border-gray-700/40 text-gray-500 cursor-not-allowed opacity-60"
                  : "bg-indigo-950/50 border-indigo-500/40 text-indigo-200 hover:bg-indigo-900/60 hover:border-indigo-400 hover:text-white hover:scale-[1.02]"
              }`}
            >
              <span>{msg.emoji}</span>
              <span className="truncate">{msg.text}</span>
            </button>
          ))}
        </div>
      )}

      {activeCategory === "EFFECTS" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {LIGHT_EFFECTS.map((eff, i) => (
            <button
              key={i}
              disabled={isCoolingDown}
              onClick={() =>
                handleSendReaction({
                  type: eff.type,
                  text: eff.label,
                  emoji: eff.emoji,
                })
              }
              className={`p-3 rounded-2xl border shadow-lg flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                isCoolingDown
                  ? "bg-gray-800/50 border-gray-700/40 text-gray-500 cursor-not-allowed opacity-60"
                  : `bg-gradient-to-r ${eff.gradient} border-white/20 hover:scale-105 hover:shadow-xl`
              }`}
            >
              <span className="text-2xl animate-bounce">{eff.emoji}</span>
              <span className="text-xs font-black tracking-wide">
                {eff.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* PIE DE NOTA ANTI-SATURACIÓN */}
      <div className="mt-3 text-center">
        <p className="text-[10px] text-gray-500">
          💡 Puedes elegir comentarios predeterminados o lanzar efectos ligeros.
          Hay un cooldown de 4s para evitar saturar el juego.
        </p>
      </div>
    </div>
  );
});
