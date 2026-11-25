import { useState } from "react";
import {
  AlertCircle,
  Lock,
  LogIn,
  User,
  UserPlus,
  Dices,
  Palette,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../../auth/context/AuthContext";
import { cn } from "../../../../shared/utils/tailwind";
import CustomAvatar, {
  QUIZIZZ_PRESETS,
} from "../../../../shared/components/CustomAvatar";
import { generateRandomQuizizzAvatar } from "../../../../shared/components/avatar/quizizzAvatarConstants";
import AvatarCustomizerModal from "./AvatarCustomizerModal";

export default function ClientJoining({
  pin,
  nickname,
  setNickname,
  selectedAvatar: _selectedAvatar,
  setSelectedAvatar: _setSelectedAvatar,
  selectedAvatarConfig,
  setSelectedAvatarConfig,
  sessionData,
  handleJoinGame,
  user,
}) {
  const { loginWithDb, registerWithDb } = useAuth();

  const [activeTab, setActiveTab] = useState("guest");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let loggedInUser = null;
    if (!user && activeTab !== "guest") {
      setIsProcessing(true);
      try {
        if (activeTab === "login") {
          loggedInUser = await loginWithDb(nickname, password);
        } else if (activeTab === "register") {
          loggedInUser = await registerWithDb(nickname, password, "STUDENT");
        }
      } catch (err) {
        setError(err.message);
        setIsProcessing(false);
        return;
      }
      setIsProcessing(false);
    }

    if (loggedInUser) {
      handleJoinGame(e, loggedInUser.uid, loggedInUser);
    } else {
      handleJoinGame(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 flex flex-col items-center justify-center">
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-2xl italic">
            R
          </div>
          <h1 className="text-3xl font-black tracking-widest italic uppercase">
            MathRacers
          </h1>
        </div>
        <p className="text-gray-400 font-bold tracking-widest uppercase text-sm">
          Código: {pin}
        </p>
      </header>

      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden animate-fade-in relative">
        {!user && (
          <div className="flex border-b border-gray-700">
            <button
              type="button"
              onClick={() => {
                setActiveTab("guest");
                setError("");
              }}
              className={cn(
                "flex-1 py-4 text-sm font-bold transition flex justify-center items-center gap-2",
                activeTab === "guest"
                  ? "text-blue-400 border-b-2 border-blue-500 bg-gray-700/50"
                  : "text-gray-500 hover:bg-gray-700/30",
              )}
            >
              <User size={16} /> Invitado
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("login");
                setError("");
              }}
              className={cn(
                "flex-1 py-4 text-sm font-bold transition flex justify-center items-center gap-2",
                activeTab === "login"
                  ? "text-purple-400 border-b-2 border-purple-500 bg-gray-700/50"
                  : "text-gray-500 hover:bg-gray-700/30",
              )}
            >
              <LogIn size={16} /> Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("register");
                setError("");
              }}
              className={cn(
                "flex-1 py-4 text-sm font-bold transition flex justify-center items-center gap-2",
                activeTab === "register"
                  ? "text-green-400 border-b-2 border-green-500 bg-gray-700/50"
                  : "text-gray-500 hover:bg-gray-700/30",
              )}
            >
              <UserPlus size={16} /> Registro
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-8">
          {error && (
            <div className="mb-6 p-3 bg-red-900/50 text-red-300 text-sm rounded-lg flex items-center gap-2 border border-red-800 animate-pulse">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {user && (
            <div className="mb-6 p-3 bg-purple-900/30 text-purple-200 text-sm rounded-lg border border-purple-800 text-center font-bold">
              Sesión iniciada como: {user.displayName}
            </div>
          )}

          {/* Sección de Avatar Quizizz */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-gray-400 font-bold uppercase text-xs tracking-widest flex items-center gap-1.5">
                <Sparkles size={14} className="text-yellow-400" />
                Tu Avatar
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const rnd = generateRandomQuizizzAvatar();
                    setSelectedAvatarConfig?.(rnd);
                  }}
                  className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 text-xs font-black px-2.5 py-1 rounded-lg border border-yellow-500/40 flex items-center gap-1 transition active:scale-95 shadow-sm"
                  title="Generar monstruo aleatorio"
                >
                  <Dices size={13} /> Aleatorio
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomizer(true)}
                  className="bg-purple-600/30 hover:bg-purple-600/40 text-purple-300 text-xs font-black px-2.5 py-1 rounded-lg border border-purple-500/40 flex items-center gap-1 transition active:scale-95 shadow-sm"
                  title="Personalizar avatar"
                >
                  <Palette size={13} /> Diseñar
                </button>
              </div>
            </div>

            {/* Avatar Card Preview */}
            <div className="flex flex-col items-center justify-center p-4 bg-gray-900 rounded-2xl border border-gray-700/80 shadow-inner relative overflow-hidden">
              <CustomAvatar
                config={selectedAvatarConfig}
                seed={nickname || "player"}
                className="w-24 h-24 mb-2 animate-bounce"
                animated
                shadow
              />

              {/* Selector Rápido de Presets */}
              <div className="w-full flex items-center justify-center gap-1.5 mt-2 pt-2.5 border-t border-gray-800/80 overflow-x-auto pb-1">
                {QUIZIZZ_PRESETS.slice(0, 6).map((preset) => {
                  const isSelected =
                    selectedAvatarConfig?.bodyShape ===
                      preset.config.bodyShape &&
                    selectedAvatarConfig?.bodyColor ===
                      preset.config.bodyColor &&
                    selectedAvatarConfig?.eyes === preset.config.eyes;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedAvatarConfig?.(preset.config)}
                      className={cn(
                        "p-1 rounded-xl border transition-all flex flex-col items-center shrink-0",
                        isSelected
                          ? "border-yellow-400 bg-yellow-400/20 scale-105 shadow-sm shadow-yellow-500/20"
                          : "border-gray-800 bg-gray-950/60 hover:border-gray-700 hover:bg-gray-800/40",
                      )}
                      title={preset.name}
                    >
                      <CustomAvatar
                        config={preset.config}
                        className="w-7 h-7"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-400 font-bold mb-3 uppercase text-xs tracking-widest">
              Tu Apodo
            </label>
            {sessionData?.group_students &&
            sessionData.group_students.length > 0 ? (
              <select
                value={nickname}
                onChange={(e) => setNickname(e.target.value.toUpperCase())}
                className="w-full bg-gray-900 text-white p-4 rounded-xl font-black italic border border-gray-700 outline-none focus:border-purple-500 transition-colors"
                required
                disabled={!!user}
              >
                <option value="">-- Selecciona tu nombre --</option>
                {[...sessionData.group_students]
                  .sort((a, b) => a.localeCompare(b))
                  .map((studentName) => {
                    const studentUpper = studentName.toUpperCase();
                    const isTaken =
                      sessionData.players &&
                      Object.values(sessionData.players).some(
                        (p) => p.nickname === studentUpper,
                      );
                    return (
                      <option
                        key={studentName}
                        value={studentUpper}
                        disabled={isTaken && nickname !== studentUpper}
                      >
                        {studentName}{" "}
                        {isTaken && nickname !== studentUpper
                          ? "(Ya en sala)"
                          : ""}
                      </option>
                    );
                  })}
              </select>
            ) : (
              <input
                value={nickname}
                onChange={(e) =>
                  setNickname(e.target.value.toUpperCase().slice(0, 10))
                }
                className="w-full bg-gray-900 text-white p-4 rounded-xl font-black italic border border-gray-700 outline-none focus:border-purple-500 transition-colors"
                placeholder="PILOTO"
                required
                disabled={!!user}
              />
            )}
          </div>

          {!user && (activeTab === "login" || activeTab === "register") && (
            <div className="mb-6">
              <label className="block text-gray-400 font-bold mb-3 uppercase text-xs tracking-widest">
                Contraseña
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-4 text-gray-500"
                  size={20}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-900 text-white pl-12 pr-4 py-4 rounded-xl font-black italic border border-gray-700 outline-none focus:border-purple-500 transition-colors"
                  placeholder="********"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isProcessing}
            className={cn(
              "w-full text-gray-900 font-black text-xl italic uppercase py-4 rounded-xl shadow-lg transition-transform",
              isProcessing
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-green-500 hover:bg-green-400 active:scale-95",
            )}
          >
            {isProcessing ? "Verificando..." : "¡Entrar a Pista!"}
          </button>
        </form>
      </div>

      {/* Modal / Diálogo de Personalización de Avatar en Sala */}
      <AvatarCustomizerModal
        isOpen={showCustomizer}
        onClose={() => setShowCustomizer(false)}
        selectedAvatarConfig={selectedAvatarConfig}
        setSelectedAvatarConfig={setSelectedAvatarConfig}
        nickname={nickname}
      />
    </div>
  );
}
