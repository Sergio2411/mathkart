import React, { useState, useEffect } from "react";
import {
  Trophy,
  Medal,
  Shield,
  Sparkles,
  Target,
  Zap,
  MessageSquare,
  X,
  Download,
} from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import { exportAllFeedbackAsPdf } from "../../../../shared/utils/feedbackPdfExport";
import { toast } from "sonner";
import KartRenderer from "../../../../shared/components/KartRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function HostPodiumView({
  sessionId,
  sessionData,
  players,
  sortMode,
  setSortMode,
  formatRhythmTime,
  navigate,
}) {
  const [feedbacks, setFeedbacks] = useState([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    setExportingPdf(true);
    const tid = toast.loading("Generando PDF de comentarios...");
    try {
      await exportAllFeedbackAsPdf();
      toast.success("PDF descargado correctamente.", { id: tid });
    } catch (err) {
      toast.error(err.message || "Error al generar el PDF.", { id: tid });
    } finally {
      setExportingPdf(false);
    }
  };

  useEffect(() => {
    const sId = sessionId || sessionData?.id || sessionData?.pin;
    if (!sId) return;

    const q = query(collection(db, "feedback"), where("sessionId", "==", sId));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setFeedbacks(list);
      },
      (err) => {
        console.warn("Error listening to feedback:", err);
      },
    );

    return () => unsub();
  }, [sessionId, sessionData?.id, sessionData?.pin]);
  const isRhythm = sessionData?.mode === "RHYTHM";
  const isBoss =
    sessionData?.mode === "BOSS" || sessionData?.mode === "BOSS_RHYTHM";
  const isBossRhythm = sessionData?.mode === "BOSS_RHYTHM";
  const isRacing =
    sessionData?.mode === "RACING" || sessionData?.mode === "TEAM_BLASTER";
  const isDictado = sessionData?.mode === "DICTADO";
  let sortedPlayers = [...players];

  const getAccumulatedTime = (p) => {
    const startedAt = p.racing_started_at?.seconds || 0;
    const finishedAt =
      p.racing_finished_at?.seconds || p.racing_last_correct_at?.seconds || 0;
    return startedAt > 0 && finishedAt > 0 ? finishedAt - startedAt : 999999;
  };

  const formatRacingTime = (time) => {
    if (time >= 999999 || time <= 0) return "--";
    return `${Math.floor(time / 60)}m ${Math.round(time % 60)}s`;
  };

  const totalQuestions = sessionData?.quiz_data?.length || 0;

  const hasFinished = (p) => {
    if (isBoss) {
      return totalQuestions > 0 && (p.racing_progress || 0) >= totalQuestions;
    }
    if (isDictado) return true;
    if (isRacing) {
      return (p.racing_progress || 0) >= totalQuestions;
    }
    return true;
  };

  const ONE_HOUR_MS = 3600 * 1000; // 1 hora como valor de desempate si no se acumuló tiempo

  const getEffectiveBossTime = (p) => {
    if (sessionData?.mode === "BOSS_RHYTHM") {
      if (p.rhythm_total_time && p.rhythm_total_time > 0) {
        return p.rhythm_total_time;
      }
      return ONE_HOUR_MS;
    }
    const acc = getAccumulatedTime(p);
    return acc > 0 && acc < 999999 ? acc * 1000 : ONE_HOUR_MS;
  };

  sortedPlayers.sort((a, b) => {
    const aFin = hasFinished(a);
    const bFin = hasFinished(b);
    if (aFin && !bFin) return -1;
    if (!aFin && bFin) return 1;

    if (isBoss) {
      if (sortMode === "ALPHA") {
        return a.nickname.localeCompare(b.nickname);
      }
      const getAttempts = (p) =>
        isBossRhythm
          ? p.rhythm_total_attempts || 0
          : p.racing_total_attempts || p.rhythm_total_attempts || 0;

      if (sortMode === "ATTEMPTS") {
        const progA = a.racing_progress || 0;
        const progB = b.racing_progress || 0;

        // Jugadores sin respuestas van al final
        if (progA > 0 && progB === 0) return -1;
        if (progA === 0 && progB > 0) return 1;
        if (progA === 0 && progB === 0) return 0;

        // Quienes completaron la meta van primero
        const aCompleted = totalQuestions > 0 && progA >= totalQuestions;
        const bCompleted = totalQuestions > 0 && progB >= totalQuestions;
        if (aCompleted && !bCompleted) return -1;
        if (!aCompleted && bCompleted) return 1;

        // Ordenar de menor a mayor cantidad de intentos
        const attA = getAttempts(a);
        const attB = getAttempts(b);
        if (attA !== attB) return attA - attB;

        // Desempate 1: Mayor progreso / daño
        if (progB !== progA) return progB - progA;

        // Desempate 2: Menor tiempo acumulado
        const timeA = getEffectiveBossTime(a);
        const timeB = getEffectiveBossTime(b);
        return timeA - timeB;
      }
      if (sortMode === "TIME") {
        const timeA = getEffectiveBossTime(a);
        const timeB = getEffectiveBossTime(b);
        if (timeA !== timeB) return timeA - timeB;
        return (b.racing_progress || 0) - (a.racing_progress || 0);
      }

      // 1. Mayor daño causado
      const dmgA = a.racing_progress || 0;
      const dmgB = b.racing_progress || 0;
      if (dmgB !== dmgA) return dmgB - dmgA;

      // 2. Menor cantidad de intentos (desempate 1)
      const attA = getAttempts(a) || 999999;
      const attB = getAttempts(b) || 999999;
      if (attA !== attB) return attA - attB;

      // 3. Menor tiempo acumulado en acertar (desempate 2, 1 hora si no tiene tiempo)
      const timeA = getEffectiveBossTime(a);
      const timeB = getEffectiveBossTime(b);
      return timeA - timeB;
    }

    if (isDictado) {
      return (b.dictado_total_score || 0) - (a.dictado_total_score || 0);
    }

    if (sortMode === "ALPHA") {
      return a.nickname.localeCompare(b.nickname);
    } else if (sortMode === "ATTEMPTS") {
      if (isRhythm) {
        const diff =
          (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0);
        if (diff !== 0) return diff;
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      } else {
        const diff =
          (a.racing_total_attempts || 0) - (b.racing_total_attempts || 0);
        if (diff !== 0) return diff;
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      }
    } else if (sortMode === "TIME") {
      if (isRhythm) {
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      } else {
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      }
    } else {
      // DEFAULT
      if (isRhythm) {
        if ((a.rhythm_total_attempts || 0) !== (b.rhythm_total_attempts || 0)) {
          return (
            (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0)
          );
        }
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      } else if (isBoss) {
        const damageA = a.racing_progress || 0;
        const damageB = b.racing_progress || 0;
        return damageB - damageA;
      } else {
        const pA = a.racing_progress || 0;
        const pB = b.racing_progress || 0;
        if (pA !== pB) return pB - pA;
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      }
    }
  });

  const getRPGPoints = (p) => {
    let int = 0,
      vel = 0,
      prec = 0,
      str = 0;
    if (isRhythm) {
      int = 10;
      vel = Math.max(0, 30 - Math.floor((p.rhythm_total_time || 0) / 10));
      prec = Math.max(0, 50 - (p.rhythm_total_attempts || 0) * 5);
    } else if (isBoss) {
      str = (p.racing_progress || 0) * 5;
      prec = (p.racing_progress || 0) > 0 ? 10 : 0;
    } else {
      int = (p.racing_progress || 0) * 5;
      const time = getAccumulatedTime(p);
      vel = time < 999999 ? Math.max(0, 50 - Math.floor(time / 5)) : 0;
      const attempts = p.racing_total_attempts || 1;
      const progress = p.racing_progress || 0;
      prec = attempts > 0 ? Math.floor((progress / attempts) * 20) : 0;
    }
    if (isDictado) {
      int = (p.dictado_total_score || 0) * 2;
    }
    return { int, vel, prec, str };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-purple-900 text-white p-8 flex flex-col items-center">
      <Trophy size={64} className="text-yellow-400 mb-4 animate-bounce" />
      <h1 className="text-5xl font-black mb-2 text-center">
        RESULTADOS FINALES
      </h1>
      {isBoss ? (
        <p className="text-red-300 font-bold mb-2">
          🐉 Batalla contra el Dragón
        </p>
      ) : isRhythm ? (
        <p className="text-violet-300 font-bold mb-2">
          🎵 Al Ritmo del Profesor
        </p>
      ) : isDictado ? (
        <p className="text-blue-300 font-bold mb-2">📝 Modo Dictado</p>
      ) : (
        <p className="text-blue-300 font-bold mb-2">🏁 Modo Carrera Libre</p>
      )}

      <div className="w-full max-w-4xl bg-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-sm border border-white/10 shadow-2xl mt-8 overflow-y-auto overflow-x-hidden max-h-[70vh] custom-scrollbar [scrollbar-gutter:stable]">
        <div className="flex text-xs font-bold text-purple-300 uppercase mb-4 px-4 items-center">
          <div
            className="w-16 cursor-pointer hover:text-white transition flex items-center gap-1 select-none"
            onClick={() => setSortMode("DEFAULT")}
            title="Ordenar por llegada"
          >
            # {sortMode === "DEFAULT" && "↓"}
          </div>
          <div
            className="flex-1 cursor-pointer hover:text-white transition flex items-center gap-1 select-none"
            onClick={() =>
              setSortMode((prev) => (prev === "ALPHA" ? "DEFAULT" : "ALPHA"))
            }
            title="Ordenar alfabéticamente"
          >
            Jugador {sortMode === "ALPHA" && "↓"}
          </div>
          <div className="flex gap-4 sm:gap-6 text-right items-center">
            {isBoss ? (
              <>
                <div
                  className="cursor-pointer hover:text-white transition select-none w-16 sm:w-20 text-center font-bold"
                  onClick={() => setSortMode("DEFAULT")}
                  title="Ordenar por mayor daño"
                >
                  Daño {sortMode === "DEFAULT" && "↓"}
                </div>
                <div
                  className="cursor-pointer hover:text-white transition select-none w-16 sm:w-20 text-center font-bold"
                  onClick={() =>
                    setSortMode((prev) =>
                      prev === "ATTEMPTS" ? "DEFAULT" : "ATTEMPTS",
                    )
                  }
                  title="Ordenar por menor cantidad de intentos (de menor a mayor)"
                >
                  Intentos {sortMode === "ATTEMPTS" && "↑"}
                </div>
                <div
                  className="cursor-pointer hover:text-white transition select-none w-20 sm:w-24 text-right font-bold"
                  onClick={() =>
                    setSortMode((prev) =>
                      prev === "TIME" ? "DEFAULT" : "TIME",
                    )
                  }
                  title="Ordenar por menor tiempo acumulado"
                >
                  Tiempo {sortMode === "TIME" && "↑"}
                </div>
              </>
            ) : isDictado ? (
              <div
                className="cursor-pointer hover:text-white transition select-none w-24 text-right"
                onClick={() => setSortMode("DEFAULT")}
              >
                Puntaje
              </div>
            ) : (
              <>
                <div
                  className="cursor-pointer hover:text-white transition select-none w-24 text-center"
                  onClick={() => setSortMode("ATTEMPTS")}
                  title="Ordenar por menos intentos"
                >
                  Intentos {sortMode === "ATTEMPTS" && "↓"}
                </div>
                <div
                  className="cursor-pointer hover:text-white transition select-none w-24 text-right"
                  onClick={() => setSortMode("TIME")}
                  title="Ordenar por menor tiempo"
                >
                  Tiempo {sortMode === "TIME" && "↓"}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {sortedPlayers.map((p, idx) => {
            const rpg = getRPGPoints(p);
            const isUnfinished = !hasFinished(p);
            const showDivider =
              isUnfinished &&
              (idx === 0 || hasFinished(sortedPlayers[idx - 1]));

            return (
              <React.Fragment key={p.id || idx}>
                {showDivider && (
                  <div className="flex items-center gap-4 my-4 opacity-50 w-full">
                    <div className="flex-1 h-px bg-gray-500"></div>
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest text-center">
                      No Completaron la Meta
                    </span>
                    <div className="flex-1 h-px bg-gray-500"></div>
                  </div>
                )}
                <div
                  className={`flex flex-col sm:flex-row items-stretch sm:items-center p-4 rounded-xl border overflow-hidden transition-colors ${
                    idx === 0 && !isUnfinished
                      ? "bg-yellow-500/20 border-yellow-500/60 ring-2 ring-yellow-400/50 shadow-[0_0_20px_rgba(234,179,8,0.25)]"
                      : "bg-gray-800/50 border-gray-700 hover:bg-gray-700/50"
                  } ${isUnfinished ? "opacity-75 grayscale-[0.2]" : ""}`}
                >
                  <div className="flex items-center flex-1 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm mr-2 sm:mr-4 shrink-0 ${
                        idx === 0 && !isUnfinished
                          ? "bg-yellow-400 text-yellow-900"
                          : idx === 1 && !isUnfinished
                            ? "bg-gray-300 text-gray-900"
                            : idx === 2 && !isUnfinished
                              ? "bg-orange-400 text-orange-900"
                              : "bg-gray-700 text-gray-400"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    {/* Personaje con su Aura obtenida (Sin Auto en modo Boss / Boss Rhythm) */}
                    {(() => {
                      const streak = p.racing_streak || 0;
                      let streakLevel = 0;
                      if (streak >= 6) streakLevel = 3;
                      else if (streak >= 4) streakLevel = 2;
                      else if (streak >= 2) streakLevel = 1;

                      if (isBoss) {
                        return (
                          <div className="relative mr-3 sm:mr-4 shrink-0 flex items-center justify-center">
                            <div
                              className={`relative rounded-full transition-all duration-300 p-0.5 ${
                                streakLevel === 3
                                  ? "hero-aura-3"
                                  : streakLevel === 2
                                    ? "hero-aura-2"
                                    : streakLevel === 1
                                      ? "hero-aura-1"
                                      : "filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                              }`}
                            >
                              {streakLevel === 2 && (
                                <div className="aura-heartbeat-ring" />
                              )}
                              {streakLevel === 3 && (
                                <div className="star-sparkle-container">
                                  <span className="star-sparkle star-sparkle-1">
                                    ✨
                                  </span>
                                  <span className="star-sparkle star-sparkle-2">
                                    ⭐
                                  </span>
                                  <span className="star-sparkle star-sparkle-3">
                                    ✨
                                  </span>
                                  <span className="star-sparkle star-sparkle-4">
                                    🌟
                                  </span>
                                </div>
                              )}
                              {p.avatarConfig ? (
                                <CustomAvatar
                                  config={p.avatarConfig}
                                  className="w-12 h-12 sm:w-14 sm:h-14"
                                />
                              ) : (
                                <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-3xl">
                                  {p.avatar || "👾"}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          className="w-16 h-16 mr-2 sm:mr-4 shrink-0 flex items-center justify-center"
                          style={{
                            overflow: "visible",
                          }}
                        >
                          <KartRenderer
                            pieces={p.equipped_pieces || {}}
                            avatar={p.avatar}
                            avatarConfig={p.avatarConfig}
                            kartColor={
                              [
                                "#ef4444",
                                "#3b82f6",
                                "#eab308",
                                "#22c55e",
                                "#a855f7",
                                "#f97316",
                                "#06b6d4",
                                "#ec4899",
                              ][idx % 8]
                            }
                            streak={0}
                            isBoosting={false}
                            vertical={true}
                            style={{
                              position: "relative",
                              transform: "rotate(-90deg) scale(0.9)",
                              top: 0,
                              left: 0,
                            }}
                          />
                        </div>
                      );
                    })()}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="font-bold text-lg sm:text-xl break-words whitespace-normal leading-tight">
                          {p.nickname}
                        </div>
                        {idx === 0 && !isUnfinished && (
                          <span className="text-[10px] sm:text-xs font-bold text-yellow-400 flex items-center gap-1 bg-yellow-400/10 px-2 py-0.5 rounded-full shrink-0">
                            <Medal size={12} /> Ganador
                          </span>
                        )}
                      </div>
                      {/* RPG Points Badges */}
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {rpg.int > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-blue-300 bg-blue-500/20 px-2 py-0.5 rounded-full">
                            <Sparkles size={10} /> +{rpg.int} INT
                          </span>
                        )}
                        {rpg.vel > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-yellow-300 bg-yellow-500/20 px-2 py-0.5 rounded-full">
                            <Zap size={10} /> +{rpg.vel} VEL
                          </span>
                        )}
                        {rpg.prec > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-green-300 bg-green-500/20 px-2 py-0.5 rounded-full">
                            <Target size={10} /> +{rpg.prec} PREC
                          </span>
                        )}
                        {rpg.str > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-red-300 bg-red-500/20 px-2 py-0.5 rounded-full">
                            <Shield size={10} /> +{rpg.str} FZA
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 sm:gap-6 font-mono font-bold items-center shrink-0 mt-3 sm:mt-0 justify-end border-t sm:border-t-0 border-gray-700/50 pt-3 sm:pt-0">
                    {isRhythm ? (
                      <>
                        <div className="flex flex-col items-center">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Intentos
                          </span>
                          <div className="text-red-400 text-lg sm:text-xl text-center w-20 sm:w-24 bg-red-400/10 rounded-lg py-1">{`${p.rhythm_total_attempts || 0} ✖`}</div>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Tiempo
                          </span>
                          <div className="text-green-300 text-lg sm:text-xl text-right w-20 sm:w-24 bg-green-400/10 rounded-lg py-1 px-2">
                            {formatRhythmTime(p.rhythm_total_time)}
                          </div>
                        </div>
                      </>
                    ) : isBoss ? (
                      <>
                        <div className="flex flex-col items-center w-16 sm:w-20">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Daño
                          </span>
                          <span className="text-red-400 text-xl sm:text-2xl font-black drop-shadow-md">
                            {`${p.racing_progress || 0} 💥`}
                          </span>
                          <span className="hidden sm:block text-[9px] text-gray-400 uppercase tracking-widest">
                            Daño
                          </span>
                        </div>
                        <div className="flex flex-col items-center w-16 sm:w-20">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Intentos
                          </span>
                          <div className="text-yellow-400 font-mono text-sm sm:text-base bg-yellow-400/10 rounded-lg py-1 px-2 text-center w-full">
                            {p.rhythm_total_attempts ||
                              p.racing_total_attempts ||
                              0}{" "}
                            🎯
                          </div>
                        </div>
                        <div className="flex flex-col items-end w-20 sm:w-24">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Tiempo
                          </span>
                          <div className="text-green-400 font-mono font-bold text-sm sm:text-base bg-green-400/10 rounded-lg py-1 px-2 text-right w-full">
                            {sessionData?.mode === "BOSS_RHYTHM"
                              ? p.rhythm_total_time && p.rhythm_total_time > 0
                                ? formatRhythmTime(p.rhythm_total_time)
                                : "--"
                              : getAccumulatedTime(p) < 999999
                                ? formatRacingTime(getAccumulatedTime(p))
                                : "--"}
                          </div>
                        </div>
                      </>
                    ) : isDictado ? (
                      <div className="flex flex-col items-end">
                        <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                          Puntos
                        </span>
                        <div className="text-blue-400 font-black italic text-lg sm:text-xl w-20 sm:w-24 text-right bg-blue-400/10 rounded-lg py-1 px-2">
                          {p.dictado_total_score || 0} pts
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col items-center">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Intentos
                          </span>
                          <div className="text-red-400 text-lg sm:text-xl text-center w-20 sm:w-24 bg-red-400/10 rounded-lg py-1">
                            {p.racing_total_attempts || 0}
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="sm:hidden text-[9px] text-gray-400 uppercase mb-1">
                            Tiempo
                          </span>
                          <div className="text-green-400 font-black italic text-lg sm:text-xl w-24 text-right bg-green-400/10 rounded-lg py-1 px-2">
                            {formatRacingTime(getAccumulatedTime(p))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={() => setShowFeedbackModal(true)}
          className="relative bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-6 py-3 rounded-full text-sm font-black transition-all shadow-xl active:scale-95 flex items-center gap-2 border border-purple-400/40"
        >
          <MessageSquare size={18} />
          <span>Opiniones de Estudiantes</span>
          {feedbacks.length > 0 && (
            <span className="bg-yellow-400 text-black text-xs font-black px-2 py-0.5 rounded-full ml-1">
              {feedbacks.length}
            </span>
          )}
        </button>

        <button
          onClick={() => navigate("/dashboard")}
          className="bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-full text-sm font-bold text-white transition-all shadow-lg border border-gray-700 active:scale-95"
        >
          Volver al Dashboard
        </button>
      </div>

      {/* Modal de Comentarios de Estudiantes para el Profesor */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-purple-500/40 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in">
            {/* Header del Modal */}
            <div className="p-6 border-b border-gray-800 flex items-center justify-between bg-gray-850">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center text-xl border border-purple-500/40">
                  💬
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">
                    Opiniones y Sugerencias
                  </h3>
                  <p className="text-xs text-purple-300">
                    {feedbacks.length === 0
                      ? "Aún no se han recibido comentarios"
                      : `${feedbacks.length} comentario(s) de los estudiantes`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="w-9 h-9 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Lista de Comentarios */}
            <div className="p-6 overflow-y-auto space-y-4 custom-scrollbar flex-1">
              {feedbacks.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="text-5xl">⏳</div>
                  <h4 className="text-lg font-bold text-gray-300">
                    Esperando comentarios...
                  </h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto">
                    Los estudiantes pueden escribir sus opiniones, ideas de
                    mejora o qué quitar desde la pestaña "Opinión" en su
                    pantalla de resultados.
                  </p>
                </div>
              ) : (
                feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="bg-gray-800/90 border border-gray-700/80 rounded-2xl p-4 space-y-2.5 shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-gray-700/50 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">
                          {fb.studentAvatar || "👾"}
                        </span>
                        <div>
                          <span className="font-black text-white text-sm">
                            {fb.studentNickname || "Estudiante"}
                          </span>
                          {fb.rating && (
                            <span className="ml-2 text-xs text-yellow-400 font-mono">
                              {"⭐".repeat(Math.min(5, fb.rating))}
                            </span>
                          )}
                        </div>
                      </div>
                      {fb.categoryLabel && (
                        <span className="text-[11px] font-bold bg-purple-950/80 border border-purple-500/40 text-purple-300 px-2.5 py-0.5 rounded-full">
                          {fb.categoryLabel}
                        </span>
                      )}
                    </div>

                    <p className="text-gray-200 text-sm whitespace-pre-wrap leading-relaxed">
                      {fb.comment}
                    </p>

                    <div className="text-[10px] text-gray-500 text-right">
                      {fb.createdAtLocal
                        ? new Date(fb.createdAtLocal).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Reciente"}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer del Modal */}
            <div className="p-4 border-t border-gray-800 bg-gray-850 flex items-center justify-between gap-3">
              <button
                onClick={handleExportPdf}
                disabled={exportingPdf}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-xl text-xs transition active:scale-95"
              >
                <Download size={14} />
                {exportingPdf ? "Generando..." : "Descargar todos (PDF)"}
              </button>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white font-bold px-5 py-2 rounded-xl text-xs transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
