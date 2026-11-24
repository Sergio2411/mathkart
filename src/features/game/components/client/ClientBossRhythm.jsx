import React, { useMemo, memo } from "react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import ClientBossArena from "./ClientBossArena";
import BossAttackOverlay from "./BossAttackOverlay";
import { Clock, CheckCircle2, XCircle } from "lucide-react";

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_COLORS = [
  "from-red-600 to-red-700 border-red-500",
  "from-blue-600 to-blue-700 border-blue-500",
  "from-yellow-500 to-yellow-600 border-yellow-400",
  "from-green-600 to-green-700 border-green-500",
];

const ClientBossRhythm = memo(function ClientBossRhythm({
  activeBossAttack,
  feedbackOverlay,
  sessionData,
  wrongOptions = [],
  selectedOption,
  handleRhythmAnswer,
  shuffledOptions = [],
  nickname,
  playerId,
  selectedAvatar,
  qTimeLeft,
  revealTimeLeft,
  formatTime,
  allPlayers = [],
  phase = "ANSWERING", // "ANSWERING" | "WAITING" | "REVEAL"
  isLocked = false,
}) {
  const qIndex = sessionData?.rhythm_question_index || 0;
  const question = sessionData?.quiz_data?.[qIndex];
  const totalQ = sessionData?.quiz_data?.length || 0;
  const me = sessionData?.players?.[playerId];

  // Ranking de daño de jugadores con desempate por intentos y tiempo
  const sortedByDamage = useMemo(() => {
    return [...allPlayers].sort((a, b) => {
      const dmgA = a.racing_progress || 0;
      const dmgB = b.racing_progress || 0;
      if (dmgB !== dmgA) return dmgB - dmgA;

      const attA = a.rhythm_total_attempts ?? a.racing_total_attempts ?? 999999;
      const attB = b.rhythm_total_attempts ?? b.racing_total_attempts ?? 999999;
      if (attA !== attB) return attA - attB;

      const ONE_HOUR_MS = 3600 * 1000;
      const timeA =
        a.rhythm_total_time && a.rhythm_total_time > 0
          ? a.rhythm_total_time
          : ONE_HOUR_MS;
      const timeB =
        b.rhythm_total_time && b.rhythm_total_time > 0
          ? b.rhythm_total_time
          : ONE_HOUR_MS;
      return timeA - timeB;
    });
  }, [allPlayers]);

  const myRank = sortedByDamage.findIndex((p) => p.id === playerId) + 1;
  const myAnswersForThisQ =
    me?.rhythm_answers?.filter((a) => a.questionIndex === qIndex) || [];
  const didAnswerCorrectly = myAnswersForThisQ.some((a) => a.correct);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a14] via-[#120f24] to-[#1e0a12] text-white flex flex-col relative select-none">
      {/* OVERLAY DE ATAQUE DEL JEFE (FUEGO / HIELO / TERREMOTO) */}
      <BossAttackOverlay
        activeBossAttack={activeBossAttack}
        theme={sessionData?.theme}
      />

      {/* FEEDBACK OVERLAY (CORRECTO / INCORRECTO) */}
      {feedbackOverlay && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center animate-fade-in pointer-events-none p-4 ${
            feedbackOverlay.type === "CORRECT"
              ? "bg-green-950/40"
              : "bg-red-950/40"
          }`}
        >
          <div
            className={`text-8xl sm:text-9xl animate-bounce drop-shadow-[0_0_50px_rgba(0,0,0,0.8)] ${
              feedbackOverlay.type === "CORRECT"
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {feedbackOverlay.emoji}
          </div>
          <div className="text-2xl sm:text-3xl font-black italic mt-4 text-white drop-shadow-lg text-center">
            {feedbackOverlay.phrase}
          </div>
        </div>
      )}

      {/* PARTE SUPERIOR: ARENA DEL JEFE (IDÉNTICA A MODO JEFE) */}
      <div className="flex-[0.4] relative z-10 flex flex-col min-h-[30vh] border-b-4 border-red-600 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden">
        <ClientBossArena
          sessionData={sessionData}
          playerId={playerId}
          feedbackOverlay={feedbackOverlay}
        />

        {/* Insignia Flotante de Rango de Daño */}
        <div className="absolute top-2 right-2 bg-gray-900/85 p-2 rounded-xl border border-red-500/40 backdrop-blur-sm z-30 shadow-lg text-right">
          <div className="text-[9px] text-red-400 font-bold uppercase tracking-widest mb-0.5">
            RANGO DE DAÑO
          </div>
          <div className="text-lg font-black text-yellow-400 leading-none flex items-center justify-end gap-1">
            <span>
              {myRank === 1
                ? "🥇"
                : myRank === 2
                  ? "🥈"
                  : myRank === 3
                    ? "🥉"
                    : `#${myRank > 0 ? myRank : "-"}`}
            </span>
            <span className="text-xs text-gray-300 font-mono">
              ({me?.racing_progress || 0} 💥)
            </span>
          </div>
        </div>
      </div>

      {/* BARRA DE ESTADO / HUD DE RONDA */}
      <div className="w-full bg-black/60 px-4 py-2 border-b border-red-500/20 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            {me?.avatarConfig ? (
              <CustomAvatar
                config={me.avatarConfig}
                seed={selectedAvatar || me?.avatar || me?.id}
                className="w-8 h-8"
              />
            ) : (
              <span className="text-xl">{selectedAvatar || "👾"}</span>
            )}
          </div>
          <div>
            <div className="text-xs font-black uppercase text-amber-300 truncate max-w-[120px]">
              {nickname}
            </div>
            <div className="text-[10px] text-red-400 font-bold flex items-center gap-1">
              <span>🐉 Jefe al Ritmo</span>
              {(me?.racing_streak || 0) >= 2 && (
                <span className="text-orange-400 font-black">
                  🔥x{me.racing_streak}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-red-950/70 border border-red-500/30 px-3 py-1 rounded-xl text-center">
            <div className="text-[9px] text-red-400 font-bold uppercase">
              Ronda
            </div>
            <div className="text-sm font-black text-white">
              {qIndex + 1}{" "}
              <span className="text-gray-500 text-xs font-normal">
                / {totalQ}
              </span>
            </div>
          </div>

          {qTimeLeft !== null &&
            sessionData?.rhythm_question_duration_ms > 0 &&
            phase === "ANSWERING" && (
              <div className="bg-red-950/70 border border-red-500/40 px-3 py-1 rounded-xl flex items-center gap-1.5">
                <Clock size={14} className="text-red-400" />
                <span className="text-sm font-mono font-black text-red-300">
                  {formatTime(qTimeLeft)}
                </span>
              </div>
            )}
        </div>
      </div>

      {/* PARTE INFERIOR: INTERFAZ SEGÚN FASE RÍTMICA */}
      <div className="flex-1 flex flex-col p-4 md:p-6 max-w-4xl mx-auto w-full justify-center z-10">
        {/* FASE 1: RESPONDIENDO LA PREGUNTA */}
        {phase === "ANSWERING" && (
          <div
            className={`flex-1 flex flex-col gap-4 ${
              isLocked || activeBossAttack
                ? "pointer-events-none opacity-80"
                : ""
            }`}
          >
            {/* Texto de la Pregunta */}
            <div className="bg-black/60 border border-red-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl backdrop-blur-md">
              <MathRenderer
                as="p"
                className="text-lg sm:text-2xl font-black text-white leading-relaxed text-center"
                content={question?.text}
              />
            </div>

            {/* Opciones A, B, C, D */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-stretch">
              {shuffledOptions.map((optObj, displayIdx) => {
                const isWrong =
                  wrongOptions.includes(optObj.originalIndex) ||
                  myAnswersForThisQ.some(
                    (a) =>
                      a.selectedOption === optObj.originalIndex && !a.correct,
                  );

                return (
                  <button
                    key={optObj.originalIndex}
                    onClick={() => handleRhythmAnswer(optObj.originalIndex)}
                    disabled={
                      isLocked ||
                      !!selectedOption ||
                      isWrong ||
                      feedbackOverlay !== null ||
                      !!activeBossAttack
                    }
                    className={
                      isWrong
                        ? "bg-gray-900/60 border border-gray-700 text-gray-500 font-bold text-base py-4 px-4 rounded-2xl shadow-inner flex items-center gap-3 opacity-40 cursor-not-allowed"
                        : `bg-gradient-to-br ${
                            OPTION_COLORS[displayIdx % OPTION_COLORS.length]
                          } border text-white font-bold text-base sm:text-lg py-4 px-4 rounded-2xl shadow-xl flex items-center gap-3 transition-all active:scale-95 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed`
                    }
                  >
                    <span className="w-9 h-9 bg-black/30 rounded-xl flex items-center justify-center font-black text-lg shrink-0">
                      {OPTION_LABELS[displayIdx % OPTION_LABELS.length]}
                    </span>
                    <MathRenderer
                      as="span"
                      className="text-left font-bold flex-1"
                      content={optObj.text}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* FASE 2: ESPERANDO AL PROFESOR TRAS HABER DISPARADO */}
        {phase === "WAITING" && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="bg-black/70 border border-red-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full backdrop-blur-md shadow-2xl flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-500/50 flex items-center justify-center text-3xl mb-4 animate-pulse">
                ⚔️
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-yellow-400 uppercase tracking-wide mb-2">
                ¡Ataque Asestado!
              </h3>
              <p className="text-sm text-gray-300 font-bold mb-6">
                Tu proyectil impactó al dragón. Esperando a que el profesor
                revele la respuesta...
              </p>

              <div className="grid grid-cols-2 gap-3 w-full">
                <div className="bg-red-950/60 border border-red-500/30 p-3 rounded-2xl">
                  <div className="text-[10px] text-red-400 font-bold uppercase">
                    Daño Infligido
                  </div>
                  <div className="text-2xl font-black text-white mt-1">
                    {me?.racing_progress || 0} 💥
                  </div>
                </div>
                <div className="bg-red-950/60 border border-red-500/30 p-3 rounded-2xl">
                  <div className="text-[10px] text-orange-400 font-bold uppercase">
                    Racha Actual
                  </div>
                  <div className="text-2xl font-black text-orange-300 mt-1">
                    x{me?.racing_streak || 0} 🔥
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs text-gray-400 font-mono animate-pulse">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span>Sincronizado con la sala del profesor</span>
              </div>
            </div>
          </div>
        )}

        {/* FASE 3: RESPUESTA REVELADA POR EL PROFESOR */}
        {phase === "REVEAL" && (
          <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 animate-fade-in">
            <div className="bg-black/75 border border-red-500/40 rounded-3xl p-6 max-w-lg w-full backdrop-blur-md shadow-2xl flex flex-col items-center">
              {didAnswerCorrectly ? (
                <div className="flex items-center gap-2 text-green-400 font-black text-xl mb-3">
                  <CheckCircle2 size={24} />
                  <span>¡Impacto Crítico!</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-400 font-black text-xl mb-3">
                  <XCircle size={24} />
                  <span>¡Ataque Fallido!</span>
                </div>
              )}

              <div className="w-full bg-gray-900/80 border border-gray-700 rounded-2xl p-4 text-center mb-4">
                <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">
                  Pregunta
                </span>
                <MathRenderer
                  as="p"
                  className="text-base font-bold text-white"
                  content={question?.text}
                />
              </div>

              <div className="w-full bg-green-950/80 border-2 border-green-500/60 rounded-2xl p-4 text-center mb-4 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                <span className="text-[10px] text-green-400 font-black uppercase tracking-wider block mb-1">
                  Respuesta Correcta
                </span>
                <MathRenderer
                  as="p"
                  className="text-lg font-black text-white"
                  content={question?.options?.[question?.correctAnswer] || ""}
                />
              </div>

              {revealTimeLeft !== null && revealTimeLeft !== undefined && (
                <div className="flex items-center gap-2 text-xs text-yellow-300 font-mono mb-2">
                  <Clock size={14} />
                  <span>Siguiente ronda en: {formatTime(revealTimeLeft)}</span>
                </div>
              )}

              <p className="text-xs text-gray-400 font-bold text-center">
                El profesor pasará a la siguiente ronda en breve...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default ClientBossRhythm;
