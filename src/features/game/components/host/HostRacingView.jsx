import { useRef, useEffect } from "react";
import { Share2, X } from "lucide-react";
import KartRenderer from "../../../../shared/components/KartRenderer";
import { safeUpdateDoc } from "../../../../shared/utils/firebaseUtils";
import { doc } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import SpectatorCheerOverlay from "../client/SpectatorCheerOverlay";

// Track geometry constants (in pixels)
const TRACK_HEIGHT = 2200;
const START_Y = 140; // bottom px for cars at 0 progress
const FINISH_LINE_Y = 1750; // bottom px for checkered finish line
const FINISH_PARK_Y = 1880; // bottom px for finished cars (in celebration area past finish line)
const RACE_DISTANCE = FINISH_PARK_Y - START_Y; // 1740px

export default function HostRacingView({
  sessionId,
  sessionData,
  players,
  activeBoosts,
  qTimeLeft,
  formatTime,
  handleKickPlayer,
  copyInviteLink,
  setShowManageStudents,
  renderManageModal,
}) {
  const totalQ = sessionData?.quiz_data?.length || 0;
  const trackContainerRef = useRef(null);
  const targetScrollRef = useRef(0);
  const isInitialMountRef = useRef(true);

  const getAccumulatedTime = (p) => {
    const startedAt = p.racing_started_at?.seconds || 0;
    const lastCorrect = p.racing_last_correct_at?.seconds || 0;
    return startedAt > 0 && lastCorrect > 0 ? lastCorrect - startedAt : 999999;
  };

  const ranked = [...players].sort((a, b) => {
    const pA = a.racing_progress || 0;
    const pB = b.racing_progress || 0;
    if (pA !== pB) return pB - pA;
    return getAccumulatedTime(a) - getAccumulatedTime(b);
  });

  const leader = ranked[0];
  const leaderProgress = leader ? leader.racing_progress || 0 : 0;
  const leaderRatio =
    totalQ > 0 ? Math.min(1, Math.max(0, leaderProgress / totalQ)) : 0;
  const leaderBottomPx = START_Y + leaderRatio * RACE_DISTANCE;
  const leaderTopPx = TRACK_HEIGHT - leaderBottomPx;

  // 1. Calculate target scroll position whenever leader advances or screen resizes
  useEffect(() => {
    const updateTargetScroll = () => {
      const container = trackContainerRef.current;
      if (!container) return;

      const viewportHeight = container.clientHeight || 600;
      const maxScroll = Math.max(0, TRACK_HEIGHT - viewportHeight);
      const idealScroll = leaderTopPx - viewportHeight / 2;
      const clamped = Math.max(0, Math.min(maxScroll, idealScroll));

      targetScrollRef.current = clamped;

      // On initial load, immediately jump to the start line without smooth lag
      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
        container.scrollTop = clamped;
      }
    };

    updateTargetScroll();
    window.addEventListener("resize", updateTargetScroll);
    return () => window.removeEventListener("resize", updateTargetScroll);
  }, [leaderTopPx, totalQ]);

  // 2. Continuous 60fps camera tracking with lerp interpolation
  // Automatically and smoothly glides to follow the leader across the entire match
  useEffect(() => {
    const container = trackContainerRef.current;
    if (!container) return;

    let animId;
    const trackCamera = () => {
      const target = targetScrollRef.current;
      const current = container.scrollTop;
      const diff = target - current;

      if (Math.abs(diff) > 0.5) {
        // Silky smooth lerp factor (0.08 per frame)
        container.scrollTop = current + diff * 0.08;
      }

      animId = requestAnimationFrame(trackCamera);
    };

    animId = requestAnimationFrame(trackCamera);
    return () => cancelAnimationFrame(animId);
  }, []);

  const kartColors = [
    "#ef4444",
    "#3b82f6",
    "#eab308",
    "#22c55e",
    "#a855f7",
    "#f97316",
    "#06b6d4",
    "#ec4899",
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col overflow-hidden relative font-sans">
      {/* Overlay de alientos y efectos enviados por espectadores */}
      <SpectatorCheerOverlay sessionData={sessionData} isHost={true} />

      {/* Animated Background Lines for Speed */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-0 bottom-0 left-1/4 w-[4px] bg-white animate-pulse" />
        <div className="absolute top-0 bottom-0 left-1/2 w-[4px] bg-white animate-pulse delay-75" />
        <div className="absolute top-0 bottom-0 left-3/4 w-[4px] bg-white animate-pulse delay-150" />
      </div>

      {/* Header */}
      <div className="bg-gray-800 p-4 shadow-xl flex justify-between items-center border-b border-gray-700 relative z-20">
        <div className="flex items-center gap-6">
          <div className="bg-blue-600/20 border border-blue-500/40 px-6 py-2 rounded-xl shadow-inner">
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest block mb-1">
              Modo Carrera
            </span>
            <div className="text-2xl font-black italic text-blue-100 leading-none">
              EN PROGRESO
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">
              Total Preguntas
            </div>
            <div className="text-2xl font-black text-white leading-none">
              {totalQ}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center hidden sm:flex">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            PIN DE ACCESO
          </span>
          <div
            className="text-3xl font-black text-yellow-400 cursor-pointer hover:scale-105 transition flex items-center gap-2 group"
            onClick={copyInviteLink}
            title="Copiar enlace"
          >
            {sessionId}{" "}
            <Share2
              className="text-white/20 group-hover:text-white transition"
              size={16}
            />
          </div>
        </div>

        {qTimeLeft !== null && qTimeLeft !== undefined && (
          <div className="flex flex-col items-center bg-red-900/30 border border-red-500/50 px-4 py-2 rounded-xl">
            <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1">
              Tiempo Restante
            </span>
            <div className="text-2xl font-black text-white leading-none animate-pulse">
              {formatTime(qTimeLeft)}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          {sessionData?.group_id && (
            <button
              onClick={() => setShowManageStudents(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md transition"
              title="Añadir/Eliminar Estudiantes"
            >
              👥 Gestionar Lista
            </button>
          )}
          <button
            onClick={() =>
              safeUpdateDoc(doc(db, "sessions", sessionId), {
                status: "FINISHED",
              })
            }
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md transition active:scale-95"
          >
            🛑 Terminar Carrera
          </button>
        </div>
      </div>

      {/* Leader indicator bar */}
      {ranked.length > 0 && (
        <div className="bg-yellow-500/15 border-b border-yellow-500/30 px-4 py-2 flex items-center justify-center gap-3 relative z-20 shadow-md">
          <span className="text-yellow-400 text-xs sm:text-sm font-black uppercase tracking-widest flex items-center gap-2">
            🏆 1° LUGAR — {ranked[0].racing_progress || 0}/{totalQ}
            {(ranked[0].racing_progress || 0) >= totalQ && (
              <span className="bg-emerald-500 text-black text-[10px] px-2 py-0.5 rounded-full font-black animate-pulse">
                ¡HA LLEGADO A LA META! 🏁
              </span>
            )}
          </span>
        </div>
      )}

      {/* Track Area (Scrollable viewport) */}
      <div
        ref={trackContainerRef}
        className="flex-1 relative z-10 overflow-y-auto overflow-x-hidden border-t-4 border-purple-500 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] custom-scrollbar bg-[#15803d]"
      >
        <div className="w-full flex justify-center bg-[#15803d] relative px-6">
          <div
            className="racing-track relative w-full"
            style={{
              height: `${TRACK_HEIGHT}px`,
              minHeight: `${TRACK_HEIGHT}px`,
              maxWidth: "1400px",
            }}
          >
            {/* Lane Lines */}
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className={`racing-lane-line line-${n}`} />
            ))}

            {/* Finish Celebration Zone (Top of Track) */}
            <div
              className="absolute left-0 right-0 pointer-events-none flex flex-col items-center justify-center z-10"
              style={{ bottom: `${FINISH_LINE_Y + 140}px` }}
            >
              <div className="bg-black/60 backdrop-blur-xs border-2 border-yellow-400/60 px-6 py-2 rounded-2xl shadow-2xl flex items-center gap-3">
                <span className="text-2xl animate-bounce">🏆</span>
                <span className="text-yellow-300 font-black text-xs sm:text-sm tracking-[0.25em] uppercase">
                  ZONA DE LLEGADA / FINISH AREA
                </span>
                <span className="text-2xl animate-bounce">🏆</span>
              </div>
            </div>

            {/* Checkered Finish Line Banner */}
            <div
              className="absolute left-0 right-0 h-14 border-y-4 border-yellow-400 pointer-events-none shadow-2xl flex flex-col justify-center items-center overflow-hidden z-10"
              style={{
                bottom: `${FINISH_LINE_Y}px`,
                backgroundImage: `repeating-conic-gradient(#000 0% 25%, #fff 0% 50%)`,
                backgroundSize: "28px 28px",
              }}
            >
              <div className="bg-black/85 px-6 py-1 rounded-full border-2 border-yellow-400 shadow-xl">
                <span className="text-yellow-400 font-black text-sm tracking-[0.25em] uppercase">
                  🏁 META / FINISH 🏁
                </span>
              </div>
            </div>

            {/* Starting Line */}
            <div
              className="absolute left-0 right-0 h-10 border-y-4 border-white/90 bg-white/10 flex items-center justify-center pointer-events-none z-10"
              style={{ bottom: `${START_Y - 40}px` }}
            >
              <div className="w-full h-full flex justify-around items-center opacity-60">
                <span className="text-[11px] font-black tracking-[0.3em] text-white uppercase">
                  START
                </span>
                <span className="text-[11px] font-black tracking-[0.3em] text-white uppercase">
                  SALIDA
                </span>
                <span className="text-[11px] font-black tracking-[0.3em] text-white uppercase">
                  START
                </span>
              </div>
            </div>

            {/* Cars */}
            {ranked.map((p, idx) => {
              const progress = p.racing_progress || 0;
              const progressRatio =
                totalQ > 0 ? Math.min(1, Math.max(0, progress / totalQ)) : 0;
              const bottomPx = START_Y + progressRatio * RACE_DISTANCE;
              const numLanes = Math.max(8, ranked.length);
              const lanePosition = ((idx + 1) / (numLanes + 1)) * 100;
              const isFinished =
                p.racing_finished || (totalQ > 0 && progress >= totalQ);
              const kartColor = kartColors[idx % kartColors.length];
              const isBoosting = activeBoosts[p.id];
              const pieces = p.equipped_pieces || {};

              return (
                <div
                  key={p.id}
                  className="absolute transition-[bottom] duration-500 ease-out flex flex-col items-center z-20 group"
                  style={{
                    left: `${lanePosition}%`,
                    bottom: `${bottomPx}px`,
                    transform: "translateX(-50%)",
                  }}
                >
                  {/* Kart Renderer (oriented upwards) */}
                  <KartRenderer
                    pieces={pieces}
                    avatar={p.avatar}
                    avatarConfig={p.avatarConfig}
                    kartColor={kartColor}
                    isBoosting={isBoosting}
                    isFinished={isFinished}
                    streak={p.racing_streak || 0}
                    vertical
                    className="relative"
                    style={{
                      transform: `${isBoosting ? "scale(0.85)" : "scale(0.7)"} rotate(-90deg)`,
                    }}
                  >
                    <button
                      onClick={() => handleKickPlayer(p.id, p.nickname)}
                      className="absolute -top-12 text-red-300 hover:text-white opacity-80 group-hover:opacity-100 transition bg-red-950/90 hover:bg-red-600 rounded-full p-1.5 z-50 border border-red-500/60 shadow-lg cursor-pointer"
                      title={`Eliminar a ${p.nickname}`}
                    >
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  </KartRenderer>
                </div>
              );
            })}
          </div>
        </div>

        {ranked.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none drop-shadow-2xl z-50">
            <div className="text-8xl mb-6 animate-pulse">🏎️</div>
            <div className="text-3xl font-black uppercase tracking-[0.3em] text-white">
              Esperando Pilotos...
            </div>
          </div>
        )}
      </div>

      {renderManageModal()}
    </div>
  );
}
