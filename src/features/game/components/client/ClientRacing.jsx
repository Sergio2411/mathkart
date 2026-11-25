import React, { useMemo, memo } from "react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import KartRenderer from "../../../../shared/components/KartRenderer";
import BossAttackOverlay from "./BossAttackOverlay";
import ClientBossArena from "./ClientBossArena";

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  "from-red-600 to-red-700 border-red-500",
  "from-blue-600 to-blue-700 border-blue-500",
  "from-yellow-500 to-yellow-600 border-yellow-400",
  "from-green-600 to-green-700 border-green-500",
];
const NUM_LANES = 9;
const OTHER_LANES = [0, 1, 2, 3, 5, 6, 7, 8];
const LANE_LEFTS = Array.from(
  { length: NUM_LANES },
  (_, i) => `${((i + 1) / (NUM_LANES + 1)) * 100}%`,
);
const KART_COLORS = [
  "#ef4444",
  "#3b82f6",
  "#eab308",
  "#22c55e",
  "#a855f7",
  "#f97316",
  "#06b6d4",
  "#ec4899",
];
const TRACK_LANE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8];

const ClientRacing = memo(function ClientRacing({
  activeBossAttack,
  feedbackOverlay,
  penaltyTimeLeft,
  isPenaltyActive,
  isLocked,
  sessionData,
  wrongOptions,
  selectedOption: _selectedOption,
  handleRacingAnswer,
  shuffledOptions,
  nickname: _nickname,
  playerId,
  myRank,
  allPlayers,
  isFinished: _isFinished,
  question,
  bossRepair,
  bossIncomingAttack,
}) {
  const playersEntries = useMemo(
    () => Object.entries(sessionData?.players || {}),
    [sessionData?.players],
  );
  const me = sessionData?.players?.[playerId];
  const _totalQ = sessionData?.quiz_data?.length || 0;

  const memoizedEntries = useMemo(() => {
    const stablePlayers = [...playersEntries].sort((a, b) =>
      a[0].localeCompare(b[0]),
    );
    const laneAssignments = {};
    let laneCounter = 0;

    stablePlayers.forEach(([pId, _p]) => {
      if (pId === playerId) {
        laneAssignments[pId] = 4;
      } else {
        laneAssignments[pId] = OTHER_LANES[laneCounter % OTHER_LANES.length];
        laneCounter++;
      }
    });

    const myProgress = me?.racing_progress || 0;
    const visibleEntries = [];
    let meEntry = null;

    for (let i = 0; i < playersEntries.length; i++) {
      const [pId, p] = playersEntries[i];
      const diff = (p.racing_progress || 0) - myProgress;
      const percent = 20 + diff * 25;
      if (percent >= -20 && percent <= 120) {
        const item = {
          pId,
          p,
          percent,
          laneIndex: laneAssignments[pId],
          absDiff: Math.abs(diff),
        };
        if (pId === playerId) {
          meEntry = item;
        } else {
          visibleEntries.push(item);
        }
      }
    }

    // Limit to 8 nearest rivals to ensure high FPS on potato devices
    visibleEntries.sort((a, b) => a.absDiff - b.absDiff);
    const closestOpponents = visibleEntries.slice(0, 8);
    return meEntry ? [meEntry, ...closestOpponents] : closestOpponents;
  }, [playersEntries, playerId, me?.racing_progress]);

  return (
    <div
      className={`min-h-screen bg-gray-900 text-white flex flex-col relative font-sans h-[100dvh] overflow-hidden ${
        activeBossAttack?.type === "EARTHQUAKE" ||
        bossRepair?.type === "EARTHQUAKE"
          ? "animate-shake-screen"
          : ""
      }`}
    >
      <BossAttackOverlay
        activeBossAttack={activeBossAttack}
        theme={sessionData?.theme}
      />

      {/* TOP HALF: RACE TRACK OR BOSS ARENA */}
      <div
        className={`flex-[0.4] relative z-10 flex flex-col min-h-[30vh] ${
          sessionData?.mode === "BOSS"
            ? "border-b-4 border-red-600 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden"
            : "overflow-y-auto overflow-x-hidden border-b-4 border-purple-500 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
        }`}
      >
        {sessionData?.mode === "BOSS" ? (
          <ClientBossArena
            sessionData={sessionData}
            playerId={playerId}
            feedbackOverlay={feedbackOverlay}
            bossRepair={bossRepair}
            bossIncomingAttack={bossIncomingAttack}
          />
        ) : (
          <div className="racing-world flex-1">
            <div
              className={`racing-track ${feedbackOverlay?.type === "CORRECT" ? "accelerating" : ""}`}
            >
              {feedbackOverlay?.type === "CORRECT" && (
                <>
                  <div className="speed-line line-a" />
                  <div className="speed-line line-b" />
                  <div className="speed-line line-c" />
                </>
              )}

              {TRACK_LANE_NUMBERS.map((n) => (
                <div key={n} className={`racing-lane-line line-${n}`} />
              ))}

              {memoizedEntries.map((entry, idx) => {
                const { pId, p, percent, laneIndex } = entry;
                const isMe = pId === playerId;
                const kartColor = KART_COLORS[idx % KART_COLORS.length];
                const isBoosting = isMe && feedbackOverlay?.type === "CORRECT";
                const pieces = p.equipped_pieces || {};

                return (
                  <KartRenderer
                    key={pId}
                    pieces={pieces}
                    avatar={p.avatar}
                    avatarConfig={p.avatarConfig}
                    kartColor={kartColor}
                    isBoosting={isBoosting}
                    streak={p.racing_streak || 0}
                    vertical
                    className={isMe ? "z-30" : ""}
                    style={{
                      left: LANE_LEFTS[laneIndex],
                      bottom: `${percent}%`,
                      transform: `translateX(-50%) translateY(50%) ${isMe ? (isBoosting ? "scale(1.25)" : "scale(1.1)") : "scale(0.85)"} rotate(-90deg)`,
                    }}
                  >
                    {isMe && (
                      <div className="text-[9px] font-black text-yellow-400 whitespace-nowrap text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        TÚ
                      </div>
                    )}
                  </KartRenderer>
                );
              })}
            </div>
          </div>
        )}
        <div
          className={`absolute ${
            sessionData?.mode === "BOSS"
              ? "top-2 right-2"
              : "top-2 left-2 sm:top-4 sm:left-4"
          } bg-gray-900/80 p-2 rounded-xl border border-gray-600 backdrop-blur-sm z-30 shadow-lg`}
        >
          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">
            {sessionData?.mode === "BOSS" ? "RANGO DE DAÑO" : "POSICIÓN"}
          </div>
          <div className="text-xl font-black text-yellow-400 leading-none flex items-center gap-1">
            {myRank === 1
              ? "🥇"
              : myRank === 2
                ? "🥈"
                : myRank === 3
                  ? "🥉"
                  : "🏁"}{" "}
            {myRank}°{" "}
            <span className="text-gray-500 text-sm font-normal">
              / {allPlayers.length}
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM HALF: QUESTION & OPTIONS */}
      <div className="flex-[0.6] flex flex-col bg-gray-900 relative z-20">
        <div className="p-4 md:p-6 border-b border-gray-700 bg-gray-800 shadow-inner">
          <MathRenderer
            as="p"
            className="text-lg md:text-2xl font-bold text-white leading-relaxed text-center"
            content={question?.text}
          />
        </div>

        <div className="relative flex-1 flex flex-col min-h-0">
          {/* Penalty overlay relocated to full screen */}

          {/* Aviso de Reparación del Jefe en Modo BOSS: Las alternativas desaparecen hasta que culmine el tiempo */}
          {bossRepair?.active ? (
            <div
              className={`flex-1 flex flex-col items-center justify-center rounded-2xl m-3 sm:m-4 p-4 text-center border-2 shadow-2xl relative overflow-hidden animate-fade-in ${
                bossRepair.type === "FIRE"
                  ? "bg-gradient-to-b from-red-950/95 via-orange-950/90 to-black border-red-500 shadow-red-500/30"
                  : bossRepair.type === "ICE"
                    ? "bg-gradient-to-b from-cyan-950/95 via-blue-950/90 to-black border-cyan-400 shadow-cyan-500/30"
                    : "bg-gradient-to-b from-amber-950/95 via-stone-900/90 to-black border-amber-500 shadow-amber-500/30"
              }`}
            >
              {/* Icono animado del ataque */}
              <div className="text-6xl sm:text-7xl mb-1 sm:mb-2 animate-bounce">
                {bossRepair.type === "FIRE"
                  ? "🔥"
                  : bossRepair.type === "ICE"
                    ? "❄️"
                    : "🪨"}
              </div>

              {/* Título del ataque */}
              <h3
                className={`text-xl sm:text-2xl font-black uppercase tracking-wider mb-1 ${
                  bossRepair.type === "FIRE"
                    ? "text-red-400 drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                    : bossRepair.type === "ICE"
                      ? "text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.8)]"
                      : "text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                }`}
              >
                {bossRepair.title}
              </h3>

              {/* Descripción del efecto */}
              <p className="text-xs sm:text-sm text-gray-300 font-bold max-w-md mb-2 px-2">
                {bossRepair.desc}
              </p>

              {/* Cuenta regresiva en grande */}
              <div className="flex flex-col items-center justify-center my-1">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400 mb-0.5">
                  Tiempo de Reparación
                </span>
                <div
                  className={`text-6xl sm:text-7xl font-mono font-black animate-pulse leading-none ${
                    bossRepair.type === "FIRE"
                      ? "text-red-500"
                      : bossRepair.type === "ICE"
                        ? "text-cyan-400"
                        : "text-amber-400"
                  }`}
                >
                  {bossRepair.timeLeft}s
                </div>
              </div>

              {/* Barra de progreso de la reparación */}
              <div className="w-full max-w-xs h-3 bg-black/70 rounded-full overflow-hidden border border-white/20 mt-2 p-0.5 shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                    bossRepair.type === "FIRE"
                      ? "bg-gradient-to-r from-orange-500 to-red-600"
                      : bossRepair.type === "ICE"
                        ? "bg-gradient-to-r from-blue-400 to-cyan-400"
                        : "bg-gradient-to-r from-yellow-500 to-amber-600"
                  }`}
                  style={{
                    width: `${((bossRepair.totalDuration - bossRepair.timeLeft) / bossRepair.totalDuration) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-2 text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                ⚙️ Opciones deshabilitadas temporalmente • Reaparecerán al
                culminar
              </div>
            </div>
          ) : feedbackOverlay?.type === "CORRECT" ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-green-500/20 border border-green-500 rounded-2xl m-4 animate-fade-in">
              <div className="text-[6rem] animate-bounce text-green-500 mb-4">
                ✓
              </div>
              <span className="text-2xl font-black text-green-400 uppercase tracking-widest">
                ¡Correcto!
              </span>
            </div>
          ) : feedbackOverlay?.type === "WRONG_TIRED" ? (
            /* FEEDBACK CUANDO EL JEFE TIENE <25% DE VIDA: CANSADO Y NO ATACA */
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-950/90 border-2 border-yellow-500/60 rounded-2xl m-4 animate-fade-in text-center p-4 shadow-xl">
              <div className="text-6xl mb-2 animate-bounce">😫</div>
              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-widest text-yellow-400 mb-1">
                {feedbackOverlay.title || "¡Respuesta Incorrecta!"}
              </h3>
              <p className="text-xs sm:text-sm text-yellow-200 font-bold max-w-sm mb-3">
                {feedbackOverlay.desc ||
                  "El Jefe tiene menos del 25% de vida y está demasiado cansado para atacar."}
              </p>
              <div className="text-xs text-green-400 font-bold bg-green-950/60 px-4 py-1.5 rounded-full border border-green-500/40">
                ⚡ ¡Avanzando a la siguiente pregunta sin penalización!
              </div>
            </div>
          ) : feedbackOverlay?.type === "WRONG" ||
            penaltyTimeLeft > 0 ||
            isPenaltyActive ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-red-950/80 border border-red-500 rounded-2xl m-4 animate-fade-in text-center p-4">
              <div className="text-[5rem] sm:text-[6rem] text-red-500 mb-1 leading-none">
                ✗
              </div>
              <span className="text-xl font-bold uppercase tracking-widest text-red-300 mb-2">
                Respuesta Incorrecta
              </span>
              <p className="text-xs sm:text-sm text-yellow-300 font-bold bg-black/60 px-3.5 py-1 rounded-full border border-yellow-500/30 max-w-sm mb-2 shadow">
                🔁 Esta pregunta irá al final para darte otra oportunidad
              </p>
              {penaltyTimeLeft > 0 && (
                <div className="text-6xl sm:text-7xl font-black font-mono text-red-500 animate-pulse">
                  {penaltyTimeLeft}
                </div>
              )}
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 flex-1 overflow-y-auto custom-scrollbar ${isLocked ? "pointer-events-none" : ""}`}
            >
              {shuffledOptions.map((optObj, displayIdx) => {
                const isWrong = wrongOptions.includes(optObj.originalIndex);
                return (
                  <button
                    key={optObj.originalIndex}
                    onClick={() => handleRacingAnswer(optObj.originalIndex)}
                    disabled={isLocked || isWrong}
                    className={
                      isWrong
                        ? `bg-gray-800 border-gray-600 text-gray-500 font-bold text-base md:text-lg py-4 px-4 rounded-2xl shadow-inner flex items-center gap-4 opacity-50 cursor-not-allowed`
                        : `bg-gradient-to-br ${OPTION_COLORS[displayIdx % OPTION_COLORS.length]} border text-white font-bold text-base md:text-lg py-4 px-4 rounded-2xl shadow-lg flex items-center gap-4 transition-all active:scale-95 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed`
                    }
                  >
                    <span className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center font-black text-xl shrink-0">
                      {OPTION_LABELS[displayIdx % OPTION_LABELS.length]}
                    </span>
                    <MathRenderer
                      as="span"
                      className="text-left"
                      content={optObj.text}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default ClientRacing;
