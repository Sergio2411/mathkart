import React, { useEffect, useMemo } from "react";
import { safeUpdateDoc } from "../../../../shared/utils/firebaseUtils";
import { doc } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import CustomAvatar from "../../../../shared/components/CustomAvatar";
import MathRenderer from "../../../../shared/components/MathRenderer";
import {
  Flame,
  Trophy,
  Play,
  ShieldAlert,
  Sparkles,
  Pause,
  Flag,
  CheckCircle2,
  X,
} from "lucide-react";
import { playSpookyTheme, playChristmasJingle } from "../../utils/bossAudio";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";
import { getEffectiveBossTime } from "../../utils/clientResultHelpers";
import SpectatorCheerOverlay from "../client/SpectatorCheerOverlay";
import BossRenderer from "../boss/BossRenderer";
import { getBulletConfig } from "../../utils/bossBulletConfig";
import { useHostBossProjectiles } from "../../hooks/useHostBossProjectiles";

export default function HostBossView({
  sessionId,
  sessionData,
  players,
  hostBossAttack,
  qTimeLeft,
  revealTimeLeft,
  formatTime,
  formatRhythmTime,
  handleBossAttack,
  handleKickPlayer,
  setShowManageStudents,
  renderManageModal,
  isRhythmMode = false,
  handleRevealQuestion,
  handleNextQuestion,
  handleFinishRhythm,
  handleTogglePauseRhythm,
}) {
  const totalQ = sessionData?.quiz_data?.length || 10;
  const qIndex = sessionData?.rhythm_question_index || 0;
  const question = sessionData?.quiz_data?.[qIndex];
  const answeredCount = players.filter((p) => p.rhythm_answered_current).length;
  const isRevealed = sessionData?.rhythm_phase === "QUESTION_REVEALED";
  const isLastQuestion = qIndex >= totalQ - 1;
  const correctOptionText = question?.options?.[question?.correctAnswer] || "";

  const seasonTheme = useMemo(
    () => getSeasonTheme(sessionData?.theme),
    [sessionData?.theme],
  );

  // Al montar, reproducir sonido ambiental temático de bienvenida
  useEffect(() => {
    if (seasonTheme.isHalloween) {
      playSpookyTheme();
    } else if (seasonTheme.isChristmas) {
      playChristmasJingle();
    }
  }, [seasonTheme.isHalloween, seasonTheme.isChristmas]);

  // En el modo jefe cada estudiante humano enfrenta a su propio jefe (sin bots)
  const humanPlayers = useMemo(() => {
    return players.filter((p) => !p.is_bot && p.id !== "bot_team_blaster");
  }, [players]);

  // Cada jugador tiene su propio jefe con HP = totalQ
  const maxHP = totalQ * Math.max(1, humanPlayers.length);
  const damageDealt = humanPlayers.reduce(
    (sum, p) => sum + Math.min(totalQ, p.racing_progress || 0),
    0,
  );
  const currentHP = Math.max(0, maxHP - damageDealt);
  const hpPercent = maxHP > 0 ? (currentHP / maxHP) * 100 : 0;

  // Cuántos ya derrotaron a su jefe personal
  const defeatedCount = humanPlayers.filter(
    (p) => (p.racing_progress || 0) >= totalQ,
  ).length;
  const allDefeated =
    humanPlayers.length > 0 && defeatedCount === humanPlayers.length;
  const isBossTired = hpPercent < 25 && !allDefeated;

  // Ranking ordenado por daño infligido al jefe (solo para medallas)
  const sortedByDamage = useMemo(() => {
    return [...humanPlayers].sort((a, b) => {
      const dmgA = a.racing_progress || 0;
      const dmgB = b.racing_progress || 0;
      if (dmgB !== dmgA) return dmgB - dmgA;

      const attA = isRhythmMode
        ? a.rhythm_total_attempts || 999999
        : a.racing_total_attempts || a.rhythm_total_attempts || 999999;
      const attB = isRhythmMode
        ? b.rhythm_total_attempts || 999999
        : b.racing_total_attempts || b.rhythm_total_attempts || 999999;
      if (attA !== attB) return attA - attB;

      const mode = isRhythmMode ? "BOSS_RHYTHM" : "BOSS";
      const timeA = getEffectiveBossTime(a, mode);
      const timeB = getEffectiveBossTime(b, mode);
      return timeA - timeB;
    });
  }, [humanPlayers, isRhythmMode]);

  // Jugadores ordenados por ORDEN DE LLEGADA (posición fija, no se mueven)
  const sortedPlayers = useMemo(() => {
    return [...humanPlayers].sort((a, b) => {
      const ja = a.joined_at || "";
      const jb = b.joined_at || "";
      return ja.localeCompare(jb);
    });
  }, [humanPlayers]);

  // Mapa de ranking para medallas
  const rankMap = useMemo(() => {
    const map = {};
    sortedByDamage.forEach((p, idx) => {
      map[p.id] = idx;
    });
    return map;
  }, [sortedByDamage]);

  // Motor de proyectiles y partículas en Canvas
  const {
    battlefieldRef,
    canvasRef,
    bossSpriteRef,
    heroRefs,
    isBossHit,
    attackingHeroIds,
    floatingDamages,
    repelledHeroIds,
    hitByBossHeroIds,
    fireSalvo,
  } = useHostBossProjectiles(players);

  return (
    <div
      className={`min-h-screen bg-gradient-to-b from-[#0a0a14] via-[#120f24] to-[#1e0a12] text-white flex flex-col overflow-hidden relative font-sans select-none ${
        hostBossAttack === "EARTHQUAKE" ? "animate-shake-screen" : ""
      }`}
    >
      {/* Overlay de alientos y efectos enviados por espectadores */}
      <SpectatorCheerOverlay sessionData={sessionData} isHost={true} />

      {/* Estilos e Inyección de Animaciones de Arena */}
      <style>{`
        @keyframes floatDamage {
          0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.6); }
          25% { opacity: 1; transform: translate3d(0, -35px, 0) scale(1.4); }
          75% { opacity: 1; transform: translate3d(0, -65px, 0) scale(1.2); }
          100% { opacity: 0; transform: translate3d(0, -90px, 0) scale(0.8); }
        }
        @keyframes bossShakeHit {
          0%, 100% { transform: scale(1) translate(0, 0); filter: drop-shadow(0 0 35px rgba(239,68,68,0.7)); }
          15% { transform: scale(1.1) translate(-18px, 10px); filter: drop-shadow(0 0 75px #ffffff) brightness(2); }
          35% { transform: scale(0.93) translate(20px, -15px); filter: drop-shadow(0 0 65px rgba(239,68,68,1)) brightness(1.6); }
          60% { transform: scale(1.06) translate(-14px, -6px); filter: drop-shadow(0 0 50px rgba(255,200,0,0.9)); }
          85% { transform: scale(0.98) translate(8px, 6px); }
        }
        @keyframes heroAttackRecoil {
          0% { transform: scale(1) translateX(0); }
          30% { transform: scale(1.28) translateX(20px); }
          100% { transform: scale(1) translateX(0); }
        }
        @keyframes heroIdle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
        @keyframes dragonHover {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-12px) scale(1.02); }
        }
        @keyframes lavaGlow {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.55; }
        }
      `}</style>

      {/* Fondo de Volcán / Mazmorra / Hielo Navideño */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          style={{ animation: "lavaGlow 4s infinite ease-in-out" }}
          className={`absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t ${
            seasonTheme.isChristmas
              ? "from-emerald-600/30 via-teal-600/10 to-transparent"
              : "from-red-600/30 via-orange-600/10 to-transparent"
          }`}
        />
        <div
          className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full filter blur-[120px] pointer-events-none ${
            seasonTheme.isChristmas ? "bg-emerald-600/10" : "bg-red-600/10"
          }`}
        />
        {seasonTheme.isChristmas && (
          <>
            <span className="absolute top-12 left-16 text-4xl opacity-25 animate-pulse select-none">
              ❄️
            </span>
            <span className="absolute top-20 right-20 text-3xl opacity-20 animate-bounce select-none">
              ⛄
            </span>
            <span className="absolute bottom-24 left-32 text-4xl opacity-20 select-none">
              🎄
            </span>
            <span className="absolute bottom-16 right-36 text-3xl opacity-15 select-none">
              🎁
            </span>
          </>
        )}
      </div>

      {/* Screen flash para ataque de jefe */}
      {hostBossAttack && (
        <div
          className={`fixed inset-0 z-50 pointer-events-none opacity-30 animate-pulse 
          ${hostBossAttack === "FIRE" ? "bg-red-600" : hostBossAttack === "ICE" ? "bg-cyan-500" : "bg-amber-950"}`}
        />
      )}

      {/* ======================================================== */}
      {/* BARRA SUPERIOR ÉPICA DE JEFE (ESTILO RPG BOSS BAR) */}
      {/* ======================================================== */}
      <div className="w-full bg-black/60 backdrop-blur-md px-6 py-3 border-b border-red-500/30 flex flex-col md:flex-row items-center justify-between gap-4 relative z-30 shadow-2xl">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <span className="text-3xl">
            {isBossTired ? "😫" : seasonTheme.boss.emoji}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-widest text-red-400 uppercase drop-shadow">
                {seasonTheme.boss.name}
              </span>
              {seasonTheme.badge && (
                <span className="text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/40 px-2 py-0.5 rounded-full font-black tracking-widest uppercase">
                  {seasonTheme.badge}
                </span>
              )}
              <span className="text-xs bg-red-950/80 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full font-bold">
                {isRhythmMode ? "Jefe al Ritmo" : "Jefe de Sala"}
              </span>
            </div>
            <span className="text-[11px] text-gray-400 font-bold">
              Cada estudiante enfrenta su propio jefe ({defeatedCount}/
              {humanPlayers.length} derrotados) • Daño total: {damageDealt} /{" "}
              {maxHP}
            </span>
          </div>
        </div>

        {/* Barra de Vida del Dragón Centrada y Gigante */}
        <div className="flex-1 max-w-xl w-full px-2">
          <div className="flex justify-between items-center text-xs font-black mb-1">
            <div className="flex items-center gap-2">
              <span className="text-red-400 uppercase tracking-widest">
                Vida Restante
              </span>
              <div className="hidden sm:flex items-center gap-1.5 text-[10px]">
                <span
                  className={`px-1.5 py-0.5 rounded font-black border transition-colors ${
                    hpPercent < 75 || sessionData?.boss_attacks_triggered?.FIRE
                      ? "bg-red-900/80 text-red-300 border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                      : "bg-black/40 text-gray-500 border-gray-700"
                  }`}
                  title="El dragón lanza fuego al bajar de 3/4 de vida (75%)"
                >
                  🔥 75%
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-black border transition-colors ${
                    hpPercent < 50 || sessionData?.boss_attacks_triggered?.ICE
                      ? "bg-cyan-900/80 text-cyan-300 border-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                      : "bg-black/40 text-gray-500 border-gray-700"
                  }`}
                  title="El dragón lanza hielo al bajar de 1/2 de vida (50%)"
                >
                  ❄️ 50%
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-black border transition-colors ${
                    hpPercent < 25 ||
                    sessionData?.boss_attacks_triggered?.EARTHQUAKE
                      ? "bg-amber-900/80 text-amber-300 border-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                      : "bg-black/40 text-gray-500 border-gray-700"
                  }`}
                  title="El dragón lanza terremoto al bajar de 1/4 de vida (25%)"
                >
                  🪨 25%
                </span>
              </div>
            </div>
            <span className="text-yellow-400 font-mono text-sm">
              {currentHP} / {maxHP} HP ({Math.round(hpPercent)}%)
            </span>
          </div>
          <div className="w-full h-5 bg-gray-950 rounded-full overflow-hidden border-2 border-red-500/50 relative shadow-inner p-0.5">
            <div
              className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 rounded-full transition-all duration-500 ease-out shadow-[0_0_15px_rgba(239,68,68,0.8)]"
              style={{ width: `${hpPercent}%` }}
            />
            {/* Marcadores visuales de umbral */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 bottom-0 left-[25%] border-l border-amber-500/60" />
              <div className="absolute top-0 bottom-0 left-[50%] border-l border-cyan-400/60" />
              <div className="absolute top-0 bottom-0 left-[75%] border-l border-red-500/60" />
            </div>
          </div>
        </div>

        {/* Controles de Sala & Botones de Ritmo / Prueba */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {qTimeLeft !== null && qTimeLeft !== undefined && (
            <div className="bg-red-950/80 border border-red-500/50 px-3 py-1.5 rounded-xl text-center flex items-center gap-2">
              <span
                className={`text-xs font-black font-mono ${sessionData?.rhythm_question_paused ? "text-yellow-400 animate-pulse" : "text-white"}`}
              >
                ⏱️ {formatTime(qTimeLeft)}
              </span>
              {sessionData?.rhythm_question_paused && (
                <span className="text-[10px] text-yellow-400 font-bold uppercase">
                  (Pausado)
                </span>
              )}
            </div>
          )}

          {isRhythmMode &&
            handleTogglePauseRhythm &&
            sessionData?.rhythm_question_duration_ms > 0 && (
              <button
                onClick={handleTogglePauseRhythm}
                className={`${
                  sessionData?.rhythm_question_paused
                    ? "bg-green-600 hover:bg-green-500"
                    : "bg-yellow-600 hover:bg-yellow-500"
                } text-white px-2.5 py-1.5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1 active:scale-95`}
                title={
                  sessionData?.rhythm_question_paused
                    ? "Reanudar tiempo"
                    : "Pausar tiempo"
                }
              >
                {sessionData?.rhythm_question_paused ? (
                  <Play size={12} />
                ) : (
                  <Pause size={12} />
                )}
              </button>
            )}

          {isRhythmMode &&
            (!isRevealed ? (
              <button
                onClick={handleRevealQuestion}
                className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-4 py-1.5 rounded-xl font-black text-xs shadow-lg transition active:scale-95 flex items-center gap-1.5 border border-red-400/40"
              >
                <Flag size={12} />
                <span>Finalizar Pregunta</span>
              </button>
            ) : (
              <button
                onClick={
                  isLastQuestion ? handleFinishRhythm : handleNextQuestion
                }
                className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-white px-4 py-1.5 rounded-xl font-black text-xs shadow-lg transition active:scale-95 flex items-center gap-1.5 border border-emerald-400/40 animate-bounce"
              >
                {isLastQuestion ? (
                  <>
                    <Trophy size={12} />
                    <span>Ver Podio</span>
                  </>
                ) : (
                  <>
                    <span>Siguiente Pregunta</span>
                    <span>➡️</span>
                  </>
                )}
              </button>
            ))}

          {/* Botón de Demostración para el Profesor */}
          {!isRhythmMode && sortedPlayers.length > 0 && (
            <button
              onClick={() => {
                const randomPlayer =
                  sortedPlayers[
                    Math.floor(Math.random() * sortedPlayers.length)
                  ];
                fireSalvo(randomPlayer, 1);
              }}
              className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/50 px-3 py-1.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center gap-1.5 shadow-md"
              title="Disparar una ráfaga de prueba"
            >
              <Play size={12} className="fill-yellow-300" />
              <span>Probar Disparo</span>
            </button>
          )}

          {sessionData?.group_id && (
            <button
              onClick={() => setShowManageStudents(true)}
              className="bg-indigo-600/80 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition"
              title="Gestionar Estudiantes"
            >
              👥 Lista
            </button>
          )}

          <button
            onClick={() =>
              safeUpdateDoc(doc(db, "sessions", sessionId), {
                status: "FINISHED",
              })
            }
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition active:scale-95"
          >
            🛑 Terminar
          </button>
        </div>
      </div>

      {/* BANNER DE PREGUNTA EN MODO JEFE AL RITMO */}
      {isRhythmMode && question && (
        <div className="w-full max-w-4xl mx-auto px-4 pt-3 pb-1 relative z-30">
          <div className="bg-black/75 backdrop-blur-md border border-red-500/40 rounded-2xl px-6 py-3 shadow-2xl text-center flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs font-bold text-red-400 uppercase tracking-widest mb-1.5 px-1">
              <span className="flex items-center gap-1.5">
                <span className="text-yellow-400">⚡</span>
                <span>
                  Pregunta {qIndex + 1} de {totalQ}
                </span>
              </span>
              <span className="bg-red-950/80 px-2.5 py-0.5 rounded-full border border-red-500/30 text-yellow-300 font-mono">
                👥 Respondieron: {answeredCount} / {players.length}
              </span>
            </div>
            <MathRenderer
              as="p"
              className="text-lg sm:text-2xl font-black text-white leading-snug drop-shadow"
              content={question.text}
            />
            {isRevealed && (
              <div className="mt-2.5 inline-flex items-center gap-2 bg-green-950/90 border border-green-500/70 px-4 py-1.5 rounded-xl text-green-300 font-bold text-sm shadow-lg animate-fade-in">
                <CheckCircle2 size={16} className="text-green-400" />
                <span>Respuesta correcta:</span>
                <MathRenderer
                  as="span"
                  className="font-black text-white"
                  content={correctOptionText}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ARENA DE BATALLA (UNIFICADA, SIN CAJAS NI PANELES RÍGIDOS) */}
      {/* ======================================================== */}
      <div
        ref={battlefieldRef}
        className="flex-1 relative z-10 flex flex-col lg:flex-row items-center justify-between overflow-hidden p-6 md:p-12"
      >
        {/* LIENZO CANVAS DE ALTA PRECISIÓN PARA PROYECTILES Y CHISPAS */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-20"
        />

        {/* NÚMEROS FLOTANTES DE DAÑO AL TOCAR EL CUERPO DEL JEFE */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {floatingDamages.map((dmg) => (
            <div
              key={dmg.id}
              style={{
                position: "absolute",
                left: `${dmg.x}px`,
                top: `${dmg.y}px`,
                animation:
                  "floatDamage 1s cubic-bezier(0.16, 1, 0.3, 1) forwards",
              }}
              className="flex items-center justify-center select-none"
            >
              <div
                style={{
                  textShadow: `0 0 25px ${dmg.config.glowColor}, 0 2px 5px rgba(0,0,0,0.9)`,
                }}
                className={`text-5xl sm:text-6xl font-black italic tracking-wider ${dmg.config.textColor}`}
              >
                {dmg.text} 💥
              </div>
            </div>
          ))}
        </div>

        {/* ======================================================== */}
        {/* LADO IZQUIERDO: EJÉRCITO DE PERSONAJES (SIN AUTOS, SIN NOMBRES) */}
        {/* ======================================================== */}
        <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-start z-10 p-2">
          {sortedPlayers.length === 0 ? (
            <div className="text-gray-500 italic text-base font-bold border-2 border-dashed border-gray-800 p-8 rounded-3xl">
              Esperando a que los estudiantes se unan al combate...
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-10 max-h-[70vh] overflow-y-auto custom-scrollbar p-2">
              {sortedPlayers.map((p, idx) => {
                const progress = p.racing_progress || 0;
                const streak = p.racing_streak || 0;
                const bulletConfig = getBulletConfig(streak);
                const isAttacking = attackingHeroIds.has(p.id);
                const playerBossDefeated = progress >= totalQ;
                const playerBossHpPct = Math.max(
                  0,
                  Math.min(100, ((totalQ - progress) / totalQ) * 100),
                );

                return (
                  <div
                    key={p.id}
                    ref={(el) => {
                      heroRefs.current[p.id] = el;
                    }}
                    style={{
                      animation: isAttacking
                        ? "heroAttackRecoil 0.45s ease-out"
                        : "heroIdle 2.8s ease-in-out infinite",
                      animationDelay: isAttacking
                        ? "0s"
                        : `${(idx * 0.35) % 2.5}s`,
                    }}
                    className="relative flex flex-col items-center group cursor-default transition-transform duration-200 hover:scale-110"
                  >
                    {/* Botón X de eliminar participante */}
                    {handleKickPlayer && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleKickPlayer(p.id, p.nickname);
                        }}
                        className="absolute -top-2.5 -right-2.5 z-30 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-lg transition-transform hover:scale-125 active:scale-95 border-2 border-slate-900 flex items-center justify-center cursor-pointer opacity-80 group-hover:opacity-100"
                        title={`Eliminar a ${p.nickname || "estudiante"}`}
                      >
                        <X size={12} strokeWidth={3} />
                      </button>
                    )}

                    {/* Insignia Compacta de Daño en la Cabeza */}
                    <div className="mb-1 flex items-center gap-1 bg-black/80 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/10 shadow-lg text-[11px] font-black">
                      {rankMap[p.id] === 0 && (
                        <span title="1er Lugar en Daño">🥇</span>
                      )}
                      {rankMap[p.id] === 1 && (
                        <span title="2do Lugar en Daño">🥈</span>
                      )}
                      {rankMap[p.id] === 2 && (
                        <span title="3er Lugar en Daño">🥉</span>
                      )}
                      <span className="text-yellow-400">
                        {progress}/{totalQ}
                      </span>
                      {playerBossDefeated && (
                        <span title="¡Jefe derrotado!">👑</span>
                      )}
                      {streak >= 2 && (
                        <span
                          className={`text-[10px] font-bold ${bulletConfig.textColor}`}
                        >
                          {bulletConfig.icon}x{streak}
                        </span>
                      )}
                      {isRhythmMode && (
                        <span
                          className={`ml-1 text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                            p.rhythm_answered_current
                              ? "bg-emerald-500 text-black animate-pulse"
                              : "bg-gray-800 text-gray-400"
                          }`}
                        >
                          {p.rhythm_answered_current ? "✓ Listo" : "..."}
                        </span>
                      )}
                      {/* Estado de Contraataque del Jefe en Vivo (Fuego 5s, Hielo 7s, Terremoto 9s) */}
                      {p.boss_repair?.active && (
                        <span
                          className={`ml-1 text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse border flex items-center gap-1 ${
                            p.boss_repair.type === "FIRE"
                              ? "bg-red-950 text-red-300 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]"
                              : p.boss_repair.type === "ICE"
                                ? "bg-cyan-950 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.6)]"
                                : "bg-amber-950 text-amber-300 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]"
                          }`}
                        >
                          <span>
                            {p.boss_repair.type === "FIRE"
                              ? "🔥"
                              : p.boss_repair.type === "ICE"
                                ? "❄️"
                                : "⚡"}
                          </span>
                          <span>
                            {p.boss_repair.type === "FIRE"
                              ? "Fuego"
                              : p.boss_repair.type === "ICE"
                                ? "Hielo"
                                : "Sismo"}
                          </span>
                          {p.boss_repair.expires_at && (
                            <span className="font-mono text-[8px] opacity-90">
                              (
                              {Math.max(
                                0,
                                Math.ceil(
                                  (p.boss_repair.expires_at - Date.now()) /
                                    1000,
                                ),
                              )}
                              s)
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Mini barra de vida del jefe personal */}
                    <div className="w-14 sm:w-16 h-1.5 bg-gray-950 rounded-full overflow-hidden border border-red-500/40 mb-1">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          playerBossDefeated
                            ? "bg-green-500"
                            : "bg-gradient-to-r from-red-500 to-orange-400"
                        }`}
                        style={{ width: `${playerBossHpPct}%` }}
                      />
                    </div>

                    {/* Personaje Puro (Sin Auto, Sin Nombres, con Aura por Racha) */}
                    {(() => {
                      let streakLevel = 0;
                      if (streak >= 6) streakLevel = 3;
                      else if (streak >= 4) streakLevel = 2;
                      else if (streak >= 2) streakLevel = 1;

                      const isHitByBoss = hitByBossHeroIds.has(p.id);
                      const isRepelled = repelledHeroIds.has(p.id);

                      return (
                        <div
                          className={`relative rounded-full transition-all duration-300 ${
                            isHitByBoss
                              ? "scale-90 brightness-150 animate-pulse"
                              : isRepelled
                                ? "scale-110 brightness-125"
                                : p.boss_repair?.active &&
                                    p.boss_repair.type === "EARTHQUAKE"
                                  ? "animate-screen-quake filter drop-shadow-[0_0_20px_rgba(245,158,11,0.9)]"
                                  : p.boss_repair?.active &&
                                      p.boss_repair.type === "ICE"
                                    ? "filter brightness-125 saturate-50 hue-rotate-180 drop-shadow-[0_0_20px_rgba(6,182,212,0.9)]"
                                    : p.boss_repair?.active &&
                                        p.boss_repair.type === "FIRE"
                                      ? "animate-pulse filter drop-shadow-[0_0_25px_rgba(239,68,68,1)]"
                                      : streakLevel === 3
                                        ? "hero-aura-3"
                                        : streakLevel === 2
                                          ? "hero-aura-2"
                                          : streakLevel === 1
                                            ? "hero-aura-1"
                                            : "filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.7)]"
                          }`}
                        >
                          {/* Escudo de repele */}
                          {isRepelled && (
                            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                              <div className="w-full h-full rounded-full border-4 border-green-400 bg-green-400/20 animate-ping" />
                              <span className="absolute text-3xl animate-bounce">
                                🛡️
                              </span>
                            </div>
                          )}

                          {/* Overlays de Ataque del Jefe sobre el Estudiante (Hielo, Fuego, Terremoto) */}
                          {p.boss_repair?.active &&
                            p.boss_repair.type === "ICE" && (
                              <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none rounded-full bg-cyan-400/40 border-2 sm:border-4 border-cyan-300 backdrop-blur-[2px] shadow-[0_0_20px_rgba(6,182,212,0.9)] animate-pulse">
                                <span className="text-3xl sm:text-5xl select-none">
                                  🧊
                                </span>
                              </div>
                            )}
                          {p.boss_repair?.active &&
                            p.boss_repair.type === "FIRE" && (
                              <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                                <div className="absolute inset-0 rounded-full bg-red-600/30 border-2 border-red-500 animate-ping opacity-75" />
                                <span className="text-3xl sm:text-5xl drop-shadow-[0_0_20px_rgba(239,68,68,1)] animate-bounce select-none">
                                  🔥
                                </span>
                              </div>
                            )}
                          {p.boss_repair?.active &&
                            p.boss_repair.type === "EARTHQUAKE" && (
                              <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                                <span className="text-3xl sm:text-4xl select-none animate-bounce">
                                  ⚡
                                </span>
                                <span className="absolute -bottom-1 text-2xl select-none">
                                  🪨
                                </span>
                              </div>
                            )}
                          {/* Latidos para racha nivel 2 (Púrpura) */}
                          {streakLevel === 2 && (
                            <div className="aura-heartbeat-ring" />
                          )}

                          {/* Brillos de estrellas saliendo para racha nivel 3 (Oro) */}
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
                              seed={p.avatar || p.id}
                              className="w-20 h-20 sm:w-24 sm:h-24 hover:rotate-3 transition-transform"
                            />
                          ) : (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center text-6xl">
                              {p.avatar || "👾"}
                            </div>
                          )}

                          {/* Destello de Cañón cuando dispara */}
                          {isAttacking && (
                            <div
                              style={{
                                boxShadow: `0 0 30px ${bulletConfig.glowColor}`,
                              }}
                              className="absolute -right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white animate-ping opacity-95 filter blur-xs"
                            />
                          )}
                        </div>
                      );
                    })()}

                    {/* Sombra / Plataforma del Personaje en el Suelo */}
                    <div className="w-16 sm:w-20 h-3 bg-black/50 rounded-full blur-[2px] mt-1" />
                    {/* Nombre del estudiante para el profesor */}
                    <span className="mt-1 px-2.5 py-0.5 rounded-full bg-black/80 border border-white/10 text-[10px] font-black text-gray-200 max-w-[85px] sm:max-w-[110px] truncate shadow select-none">
                      {p.nickname || "Estudiante"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* LADO DERECHO: DRAGÓN GIGANTE LIBRE (RENDERIZADO CON SVG) */}
        {/* ======================================================== */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center relative z-10 mt-6 lg:mt-0">
          <div className="relative flex flex-col items-center justify-center">
            {/* Sprite Gigante del Jefe (Renderizado SVG con estados Normal, Hit, Cansado, Ataques) */}
            <div
              ref={bossSpriteRef}
              className={`text-center select-none filter transition-all duration-200 ${
                allDefeated
                  ? "opacity-25 grayscale scale-90"
                  : isBossTired
                    ? "drop-shadow-[0_0_35px_rgba(234,179,8,0.7)]"
                    : seasonTheme.boss.glowClass
              }`}
            >
              <BossRenderer
                hpPercent={hpPercent}
                isTired={isBossTired}
                isHit={isBossHit}
                isDefeated={allDefeated}
                isAttacking={hostBossAttack}
                theme={seasonTheme}
                className="w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96"
              />
            </div>

            {/* Sombra del Jefe en el Suelo */}
            <div className="w-64 sm:w-80 h-8 bg-black/60 rounded-full blur-[6px] -mt-6" />

            {/* Mensaje de Derrota */}
            {allDefeated && (
              <div className="absolute inset-0 flex items-center justify-center z-30">
                <div className="text-5xl sm:text-7xl font-black text-yellow-400 bg-black/95 px-8 py-5 rounded-3xl border-4 border-yellow-500 rotate-[-8deg] animate-pulse shadow-[0_0_60px_rgba(234,179,8,0.9)] flex items-center gap-4">
                  <span>{seasonTheme.boss.defeatEmoji}</span>
                  <span>{seasonTheme.boss.defeatText}</span>
                </div>
              </div>
            )}
          </div>

          {/* Habilidades o Estado del Jefe (Barra Flotante Inferior) */}
          {!allDefeated &&
            (isBossTired ? (
              <div className="mt-4 flex items-center gap-3 bg-yellow-950/85 backdrop-blur-md px-5 py-3 rounded-2xl border-2 border-yellow-500/60 shadow-[0_0_30px_rgba(234,179,8,0.35)] animate-pulse max-w-lg">
                <span className="text-3xl">😫</span>
                <div className="text-left">
                  <div className="text-xs sm:text-sm font-black text-yellow-300 uppercase tracking-wider flex items-center gap-2">
                    <span>¡JEFE GENERAL AGOTADO (&lt;25% VIDA)!</span>
                    <span className="text-[10px] bg-yellow-900/90 text-yellow-200 border border-yellow-400/50 px-2 py-0.5 rounded-full font-bold">
                      INDEFENSO
                    </span>
                  </div>
                  <p className="text-[11px] text-yellow-100/80 font-medium">
                    El dragón está exhausto y jadeando. No contraatacará a los
                    estudiantes cuando se equivoquen.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-3 bg-black/75 backdrop-blur-md px-4 py-2 rounded-2xl border border-red-500/30 shadow-2xl">
                <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest hidden sm:inline">
                  Ataques:
                </span>
                <button
                  onClick={() => handleBossAttack("FIRE")}
                  className="bg-red-700/80 hover:bg-red-600 active:scale-95 text-white font-bold text-xs py-2 px-3 rounded-xl transition flex items-center gap-1.5 border border-red-500/50 shadow"
                  title="Llamarada aturdidora (> 75% de vida)"
                >
                  <span>🔥</span>
                  <span>
                    {seasonTheme.boss.attackLabels.FIRE.title.replace(
                      /¡|!/g,
                      "",
                    )}
                  </span>
                  {sessionData?.boss_attacks_triggered?.FIRE && (
                    <span className="text-[10px] bg-red-950/80 px-1 rounded text-red-300 font-mono">
                      ✓
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleBossAttack("ICE")}
                  className="bg-sky-700/80 hover:bg-sky-600 active:scale-95 text-white font-bold text-xs py-2 px-3 rounded-xl transition flex items-center gap-1.5 border border-sky-500/50 shadow"
                  title="Congelación absoluta (50% - 75% de vida)"
                >
                  <span>❄️</span>
                  <span>
                    {seasonTheme.boss.attackLabels.ICE.title.replace(
                      /¡|!/g,
                      "",
                    )}
                  </span>
                  {sessionData?.boss_attacks_triggered?.ICE && (
                    <span className="text-[10px] bg-sky-950/80 px-1 rounded text-cyan-300 font-mono">
                      ✓
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleBossAttack("EARTHQUAKE")}
                  className="bg-amber-800/80 hover:bg-amber-700 active:scale-95 text-white font-bold text-xs py-2 px-3 rounded-xl transition flex items-center gap-1.5 border border-amber-600/50 shadow"
                  title="Terremoto terrenal (25% - 50% de vida)"
                >
                  <span>
                    {seasonTheme.boss.attackLabels.EARTHQUAKE.icon || "🪨"}
                  </span>
                  <span>
                    {seasonTheme.boss.attackLabels.EARTHQUAKE.title.replace(
                      /¡|!/g,
                      "",
                    )}
                  </span>
                  {sessionData?.boss_attacks_triggered?.EARTHQUAKE && (
                    <span className="text-[10px] bg-amber-950/80 px-1 rounded text-amber-300 font-mono">
                      ✓
                    </span>
                  )}
                </button>
              </div>
            ))}
        </div>
      </div>

      {renderManageModal()}
    </div>
  );
}
