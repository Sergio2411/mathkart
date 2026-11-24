import { Share2, Users, UserX, Clock, Play, X } from "lucide-react";
import QRCode from "react-qr-code";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";

export default function HostLobbyView({
  sessionId,
  sessionData,
  players,
  qTimerMins,
  setQTimerMins,
  qTimerSecs,
  setQTimerSecs,
  autoAdvanceReveal,
  setAutoAdvanceReveal,
  handleStartGame,
  handleCancelGame,
  handleKickPlayer,
  copyInviteLink,
  setShowManageStudents,
  renderManageModal,
  lobbyStartTimerMins,
  setLobbyStartTimerMins,
  lobbyStartTimerSecs,
  setLobbyStartTimerSecs,
  isLobbyTimerRunning,
  lobbyTimeLeft,
  handleStartLobbyTimer,
  handleCancelLobbyTimer,
}) {
  const seasonTheme = getSeasonTheme(sessionData?.theme);

  return (
    <div
      className={`min-h-screen text-white flex flex-col items-center relative overflow-hidden ${
        seasonTheme.isHalloween
          ? "bg-[#0b0714]"
          : seasonTheme.isChristmas
            ? "bg-[#061512]"
            : "bg-slate-900"
      }`}
    >
      {seasonTheme.isHalloween && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
          <span className="absolute top-8 left-12 text-3xl opacity-35 animate-pulse">
            🦇
          </span>
          <span className="absolute top-1/4 right-16 text-4xl opacity-30 animate-bounce">
            👻
          </span>
          <span className="absolute bottom-20 left-20 text-4xl opacity-30">
            🎃
          </span>
          <span className="absolute bottom-10 right-24 text-3xl opacity-25">
            🕸️
          </span>
        </div>
      )}
      {seasonTheme.isChristmas && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
          <span className="absolute top-8 left-12 text-3xl opacity-40 animate-pulse">
            ❄️
          </span>
          <span className="absolute top-1/4 right-16 text-4xl opacity-35 animate-bounce">
            ⛄
          </span>
          <span className="absolute bottom-20 left-20 text-4xl opacity-35">
            🎄
          </span>
          <span className="absolute bottom-10 right-24 text-3xl opacity-30">
            🎁
          </span>
          <span className="absolute top-1/3 left-1/4 text-2xl opacity-25">
            ✨
          </span>
          <span className="absolute bottom-1/3 right-1/3 text-2xl opacity-25">
            🔔
          </span>
        </div>
      )}

      <div className="w-full bg-slate-900/80 backdrop-blur-md p-6 flex flex-col md:flex-row justify-between items-center border-b border-white/10 gap-4 relative z-10">
        {/* Empty left spacer for centering in md */}
        <div className="hidden md:block w-32"></div>

        {/* Center: GIGANTIC PIN */}
        <div className="flex flex-col items-center justify-center">
          {seasonTheme.badge && (
            <div
              className={`mb-2 px-3 py-1 rounded-full border font-black text-xs uppercase tracking-widest flex items-center gap-2 animate-pulse ${
                seasonTheme.colors?.tagBg ||
                "bg-orange-950/80 text-orange-400 border-orange-500/50"
              }`}
            >
              <span>{seasonTheme.floatingEmojis?.[0] || "✨"}</span>
              <span>{seasonTheme.name}</span>
              <span>{seasonTheme.floatingEmojis?.[1] || "✨"}</span>
            </div>
          )}
          <h2 className="text-gray-400 text-sm font-bold tracking-widest mb-1">
            PIN DE ACCESO
          </h2>
          <div
            className="text-8xl md:text-[9rem] leading-none font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-yellow-500 cursor-pointer hover:scale-105 transition-transform flex items-center gap-4 group drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]"
            onClick={copyInviteLink}
            title="Copiar enlace"
          >
            {sessionId}
            <Share2
              className="text-white/20 group-hover:text-white transition cursor-pointer"
              size={40}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2 tracking-widest">
            (CLIC PARA COPIAR ENLACE)
          </p>
        </div>

        {/* Right: Player count */}
        <div className="text-right w-32 flex flex-col items-end">
          <div className="bg-blue-600 px-4 py-2 rounded-full font-bold flex items-center gap-2 mb-1 justify-center shadow-lg shadow-blue-500/20">
            <Users size={20} /> {players.length}
          </div>
          {sessionData?.group_id ? (
            <button
              type="button"
              onClick={() => setShowManageStudents(true)}
              className="mt-2 text-xs text-blue-400 hover:text-blue-300 underline font-bold transition"
            >
              Gestionar Lista
            </button>
          ) : (
            <p className="text-xs text-gray-400">Esperando jugadores...</p>
          )}
        </div>
      </div>
      <div className="flex-1 w-full p-8 overflow-hidden flex flex-col md:flex-row gap-8">
        {/* Left Side: Large QR Code */}
        <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col items-center justify-center bg-gray-800 rounded-3xl border border-gray-700 p-8 shadow-2xl">
          <h3 className="text-gray-300 font-black mb-6 uppercase tracking-widest text-center text-xl animate-pulse">
            ¡Únete a la partida!
          </h3>
          <div className="bg-white p-4 rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.1)]">
            <QRCode
              value={`${window.location.origin}/game/${sessionId}`}
              size={250}
            />
          </div>
          <p className="mt-6 text-sm font-bold text-gray-500 text-center uppercase tracking-wider">
            Escanea con tu cámara
          </p>
        </div>

        {/* Right Side: Players Grid */}
        <div className="flex-1 bg-gray-900/50 rounded-3xl border border-gray-800 p-6 overflow-y-auto custom-scrollbar">
          {players.length === 0 ? (
            <div className="h-full min-h-[250px] flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-gray-700 rounded-2xl">
              <p className="text-2xl font-bold italic">
                Esperando conexiones...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {players.map((p, idx) => {
                return (
                  <div
                    key={p.id || idx}
                    className="relative group bg-gray-800/90 hover:bg-gray-800 p-4 rounded-2xl border border-gray-700/80 hover:border-purple-500/50 flex flex-col items-center animate-in zoom-in shadow-lg transition-all duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => handleKickPlayer(p.id, p.nickname)}
                      className="absolute top-2 right-2 text-red-300 hover:text-white bg-red-950/80 hover:bg-red-600 border border-red-500/50 rounded-full p-1.5 z-10 shadow transition-all hover:scale-110 active:scale-95 cursor-pointer opacity-80 group-hover:opacity-100"
                      title={`Eliminar a ${p.nickname || "participante"}`}
                    >
                      <X size={14} strokeWidth={2.5} />
                    </button>
                    <div className="my-2 flex items-center justify-center">
                      <CustomAvatar
                        config={p.avatarConfig}
                        seed={p.nickname || p.id}
                        className="w-20 h-20 drop-shadow-xl hover:scale-110 transition-transform duration-300"
                        animated={true}
                        shadow={true}
                      />
                    </div>
                    <div className="font-black truncate w-full text-center text-blue-300 tracking-wider text-sm mt-1">
                      {p.nickname}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="w-full bg-slate-800 p-4 border-t border-gray-700 flex flex-col md:flex-row justify-center items-center gap-4 sticky bottom-0">
        {sessionData?.mode !== "DICTADO" && (
          <div className="flex items-center gap-2 bg-slate-700 p-2 rounded-xl border border-slate-600 shadow-md">
            <div className="flex flex-col items-center mr-2">
              <Clock className="text-violet-400" size={16} />
              <span className="text-[8px] font-bold text-violet-400 uppercase">
                {sessionData?.mode === "RACING" || sessionData?.mode === "BOSS"
                  ? "Límite (0=Libre)"
                  : "Tiempo/Pregunta"}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={qTimerMins}
              onChange={(e) =>
                setQTimerMins(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="w-14 bg-slate-800 rounded p-2 text-center font-bold text-white outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Min"
            />
            <span className="font-black text-gray-400">:</span>
            <input
              type="number"
              min="0"
              max="59"
              value={qTimerSecs}
              onChange={(e) =>
                setQTimerSecs(
                  Math.max(0, Math.min(59, parseInt(e.target.value) || 0)),
                )
              }
              className="w-14 bg-slate-800 rounded p-2 text-center font-bold text-white outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Seg"
            />
          </div>
        )}

        {/* Lobby Countdown Timer */}
        <div className="flex items-center gap-2 bg-slate-700 p-2 rounded-xl border border-slate-600 shadow-md">
          <div className="flex flex-col items-center mr-2">
            <Clock className="text-green-400" size={16} />
            <span className="text-[8px] font-bold text-green-400 uppercase">
              Auto-Inicio
            </span>
          </div>
          {isLobbyTimerRunning ? (
            <div className="flex items-center gap-3 px-2">
              <span className="text-xl font-black text-green-400 font-mono">
                {Math.floor((lobbyTimeLeft || 0) / 60)
                  .toString()
                  .padStart(2, "0")}
                :{((lobbyTimeLeft || 0) % 60).toString().padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={handleCancelLobbyTimer}
                className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-1 px-3 rounded shadow transition"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <>
              <input
                type="number"
                min="0"
                value={lobbyStartTimerMins}
                onChange={(e) =>
                  setLobbyStartTimerMins(
                    Math.max(0, parseInt(e.target.value) || 0),
                  )
                }
                className="w-12 bg-slate-800 rounded p-1 text-center font-bold text-white outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Min"
              />
              <span className="font-black text-gray-400">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={lobbyStartTimerSecs}
                onChange={(e) =>
                  setLobbyStartTimerSecs(
                    Math.max(0, Math.min(59, parseInt(e.target.value) || 0)),
                  )
                }
                className="w-12 bg-slate-800 rounded p-1 text-center font-bold text-white outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Seg"
              />
              <button
                type="button"
                onClick={handleStartLobbyTimer}
                disabled={
                  lobbyStartTimerMins === 0 && lobbyStartTimerSecs === 0
                }
                className="bg-green-600 hover:bg-green-500 disabled:bg-gray-600 text-white text-xs font-bold py-1 px-3 rounded shadow transition ml-2"
              >
                Timer
              </button>
            </>
          )}
        </div>

        {(sessionData?.mode === "RHYTHM" ||
          sessionData?.mode === "BOSS_RHYTHM") && (
          <div className="flex items-center gap-3 bg-slate-700 px-4 py-3 rounded-xl border border-slate-600 shadow-md">
            <div className="flex flex-col">
              <span className="text-xs font-black text-gray-300 uppercase tracking-widest">
                Avance automático
              </span>
              <span className="text-[9px] text-gray-500 font-medium">
                Al revelar respuesta
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAutoAdvanceReveal((prev) => !prev)}
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none border-2 ${
                autoAdvanceReveal
                  ? "bg-violet-600 border-violet-500"
                  : "bg-gray-700 border-gray-600"
              }`}
              title={
                autoAdvanceReveal
                  ? "Avance automático ON (10s)"
                  : "Solo avance manual"
              }
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                  autoAdvanceReveal ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
            <span
              className={`text-xs font-black ${autoAdvanceReveal ? "text-violet-400" : "text-gray-500"}`}
            >
              {autoAdvanceReveal ? "10s" : "Manual"}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleStartGame}
          className="bg-green-500 hover:bg-green-600 text-white text-sm font-black py-3 px-8 rounded-2xl shadow-xl flex items-center gap-2 transition ml-4"
        >
          <Play size={20} /> INICIAR
        </button>

        <button
          type="button"
          onClick={handleCancelGame}
          className="bg-red-500 hover:bg-red-600 text-white text-sm font-black py-3 px-6 rounded-2xl shadow-xl flex items-center gap-2 transition ml-4"
        >
          CANCELAR SALA
        </button>
      </div>
      {renderManageModal()}
    </div>
  );
}
