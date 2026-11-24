import React, { useState, useMemo, memo } from "react";
import { List, BookOpen, MessageSquarePlus, LogOut } from "lucide-react";
import { cn } from "../../../../shared/utils/tailwind";
import {
  getAccumulatedTime,
  checkHasFinished,
  sortFinishedPlayers,
} from "../../utils/clientResultHelpers";
import FinishedRankingItem from "./FinishedRankingItem";
import FinishedSolutionsTab from "./FinishedSolutionsTab";
import FinishedFeedbackTab from "./FinishedFeedbackTab";
import SpectatorBattleView from "./SpectatorBattleView";
import SpectatorCheerPanel from "./SpectatorCheerPanel";
import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";

const ClientFinished = memo(function ClientFinished({
  gameState,
  sessionData,
  playerId,
  nickname,
  selectedAvatar,
  resultTab,
  setResultTab,
  navigate,
  formatAccumulatedTime,
  formatRhythmTime,
  pin,
}) {
  const [sortMode, setSortMode] = useState("DEFAULT");
  const [selectedTarget, setSelectedTarget] = useState(null);
  const sessionPin = pin || sessionData?.pin || sessionData?.id;

  const isRacing =
    sessionData?.mode === "RACING" || sessionData?.mode === "TEAM_BLASTER";
  const isBoss =
    sessionData?.mode === "BOSS" || sessionData?.mode === "BOSS_RHYTHM";
  const isDictado = sessionData?.mode === "DICTADO";
  const totalQuestions = sessionData?.quiz_data?.length || 0;

  const rawPlayersList = useMemo(
    () =>
      Object.entries(sessionData?.players || {}).map(([id, p]) => ({
        id,
        ...p,
      })),
    [sessionData?.players],
  );

  const { remainingStudents, finishedStudents } = useMemo(() => {
    const list = rawPlayersList.filter(
      (p) => !p.is_bot && p.id !== "bot_team_blaster",
    );
    const remaining = list.filter(
      (p) => !checkHasFinished(p, isBoss, isDictado, isRacing, totalQuestions),
    );
    const finished = list.filter((p) =>
      checkHasFinished(p, isBoss, isDictado, isRacing, totalQuestions),
    );
    return { remainingStudents: remaining, finishedStudents: finished };
  }, [rawPlayersList, isBoss, isDictado, isRacing, totalQuestions]);

  const playersList = useMemo(() => {
    return sortFinishedPlayers(rawPlayersList, {
      isBoss,
      isDictado,
      isRacing,
      sortMode,
      totalQuestions,
      mode: sessionData?.mode,
    });
  }, [
    rawPlayersList,
    isBoss,
    isDictado,
    isRacing,
    sortMode,
    totalQuestions,
    sessionData?.mode,
  ]);

  const myRank = playersList.findIndex((p) => p.nickname === nickname) + 1;
  const myData = sessionData?.players?.[playerId];
  const myTime = isRacing
    ? formatAccumulatedTime(myData ? getAccumulatedTime(myData) : null)
    : isDictado
      ? `${myData?.dictado_total_score || 0} pts`
      : formatRhythmTime(myData?.rhythm_total_time);

  const seasonTheme = useMemo(
    () => getSeasonTheme(sessionData?.theme),
    [sessionData?.theme],
  );

  // VISTA DE ESPECTADOR EN VIVO (MIENTRAS LA SESIÓN SIGUE ACTIVA)
  if (gameState === "RACING_FINISHED" || sessionData?.status !== "FINISHED") {
    return (
      <div className="min-h-screen bg-gray-950 text-white font-sans flex flex-col justify-between p-4 sm:p-6 max-w-4xl mx-auto animate-fade-in relative selection:bg-purple-600">
        {/* HEADER SUPERIOR */}
        <header className="flex justify-between items-center pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-lg italic shadow">
              R
            </div>
            <span className="text-sm font-black italic uppercase tracking-wider text-gray-200">
              MathRacers <span className="text-purple-400">· Espectador</span>
            </span>
          </div>

          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full text-xs font-bold text-gray-300 transition-colors"
          >
            <LogOut size={13} />
            <span>Salir</span>
          </button>
        </header>

        {/* HERO BADGE DE COMPLETACIÓN */}
        <div className="bg-gradient-to-r from-purple-950/80 via-gray-900 to-indigo-950/80 border border-purple-500/40 rounded-3xl p-4 sm:p-6 shadow-2xl mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="text-5xl sm:text-7xl animate-bounce shrink-0">
              {isBoss ? seasonTheme.boss?.defeatEmoji || "👑" : "🏁"}
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-400/40 text-yellow-300 text-[10px] font-black uppercase tracking-wider">
                  ¡Misión Cumplida!
                </span>
                <span className="text-xs text-purple-300 font-bold">
                  Modo Espectador Activo
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white mt-1">
                {isBoss ? "¡Derrotaste a tu Jefe!" : "¡Cruzaste la Meta!"}
              </h2>
              <p className="text-xs sm:text-sm text-gray-300">
                ¡Gran trabajo,{" "}
                <span className="text-yellow-300 font-bold">{nickname}</span>!
                Observa las batallas de tus compañeros y dales aliento o efectos
                ligeros con los botones.
              </p>
            </div>
          </div>
        </div>

        {/* VISOR DE BATALLAS DE COMPAÑEROS EN VIVO */}
        <SpectatorBattleView
          sessionData={sessionData}
          remainingStudents={remainingStudents}
          finishedStudents={finishedStudents}
          selectedTarget={selectedTarget}
          onSelectTarget={setSelectedTarget}
          seasonTheme={seasonTheme}
          totalQuestions={totalQuestions}
          isBoss={isBoss}
        />

        {/* PANEL DE ALIENTO Y EFECTOS CON COOLDOWN */}
        <SpectatorCheerPanel
          pin={sessionPin}
          playerId={playerId}
          nickname={nickname}
          selectedAvatar={selectedAvatar}
          selectedTarget={selectedTarget}
          onClearTarget={() => setSelectedTarget(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans animate-fade-in">
      <header className="p-6 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-xl italic">
            R
          </div>
          <h1 className="text-xl font-black italic uppercase tracking-widest">
            MathRacers
          </h1>
        </div>
        <button
          onClick={() => navigate("/")}
          className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-full text-xs font-bold transition-colors"
        >
          SALIR
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="bg-gray-800 p-8 rounded-3xl border border-gray-700 shadow-2xl mb-8 border-b-8 border-b-purple-600">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="text-7xl drop-shadow-lg">{selectedAvatar}</div>
              <div className="min-w-0">
                <h2 className="text-4xl font-black italic uppercase leading-none truncate max-w-full">
                  {nickname}
                </h2>
                <p className="text-purple-400 font-bold mt-1 tracking-widest">
                  TU POSICIÓN
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700 text-center min-w-[120px]">
                <div className="text-xs text-gray-500 font-bold mb-1">
                  PUESTO
                </div>
                <div className="text-4xl font-black italic text-yellow-400">
                  #{myRank}
                </div>
              </div>
              <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700 text-center min-w-[120px]">
                <div className="text-xs text-gray-500 font-bold mb-1">
                  {isBoss ? "DAÑO" : isDictado ? "PUNTAJE" : "TIEMPO"}
                </div>
                <div className="text-2xl font-black italic text-green-400 mt-1">
                  {isBoss ? `${myData?.racing_progress || 0} 💥` : myTime}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex bg-gray-800 p-1 rounded-2xl border border-gray-700 mb-6 gap-1">
          <button
            onClick={() => setResultTab("RANKING")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3.5 sm:py-4 rounded-xl font-black italic uppercase text-xs sm:text-sm transition-all",
              resultTab === "RANKING"
                ? "bg-purple-600 text-white shadow-lg scale-[1.02]"
                : "text-gray-400 hover:text-white",
            )}
          >
            <List size={18} /> Ranking
          </button>
          <button
            onClick={() => setResultTab("SOLUTIONS")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3.5 sm:py-4 rounded-xl font-black italic uppercase text-xs sm:text-sm transition-all",
              resultTab === "SOLUTIONS"
                ? "bg-purple-600 text-white shadow-lg scale-[1.02]"
                : "text-gray-400 hover:text-white",
            )}
          >
            <BookOpen size={18} /> Soluciones
          </button>
          <button
            onClick={() => setResultTab("FEEDBACK")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3.5 sm:py-4 rounded-xl font-black italic uppercase text-xs sm:text-sm transition-all",
              resultTab === "FEEDBACK"
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg scale-[1.02]"
                : "text-purple-300 hover:text-white hover:bg-gray-750",
            )}
          >
            <MessageSquarePlus size={18} /> Opinión
          </button>
        </div>

        {resultTab === "RANKING" ? (
          <div className="space-y-3 relative">
            {/* Banner llamativo para invitar a dar comentarios */}
            <div className="bg-gradient-to-r from-purple-950/70 to-indigo-950/70 border border-purple-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg mb-3">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <span className="text-3xl">💬</span>
                <div>
                  <h3 className="font-black text-white text-sm sm:text-base">
                    ¿Tienes ideas para mejorar el juego?
                  </h3>
                  <p className="text-xs text-purple-200">
                    Cuéntale a tu profesor qué agregarías, qué mejorar o qué
                    quitar.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setResultTab("FEEDBACK")}
                className="bg-purple-600 hover:bg-purple-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-md transition active:scale-95 shrink-0 flex items-center gap-1.5"
              >
                <MessageSquarePlus size={16} />
                <span>Escribir comentarios</span>
              </button>
            </div>
            <div className="flex text-xs font-bold text-gray-400 uppercase px-4 items-center mb-2">
              <div
                className="w-14 cursor-pointer hover:text-white transition flex items-center gap-1 select-none"
                onClick={() => setSortMode("DEFAULT")}
                title="Ordenar por llegada"
              >
                # {sortMode === "DEFAULT" && "↓"}
              </div>
              <div
                className="flex-1 cursor-pointer hover:text-white transition flex items-center gap-1 select-none"
                onClick={() =>
                  setSortMode((prev) =>
                    prev === "ALPHA" ? "DEFAULT" : "ALPHA",
                  )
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
                      Int. {sortMode === "ATTEMPTS" && "↑"}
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
                    className="cursor-pointer hover:text-white transition select-none w-20 text-right"
                    onClick={() => setSortMode("DEFAULT")}
                  >
                    Pts
                  </div>
                ) : (
                  <>
                    <div
                      className="cursor-pointer hover:text-white transition select-none w-20 text-center"
                      onClick={() => setSortMode("ATTEMPTS")}
                      title="Ordenar por menos intentos"
                    >
                      Int. {sortMode === "ATTEMPTS" && "↓"}
                    </div>
                    <div
                      className="cursor-pointer hover:text-white transition select-none w-20 text-right"
                      onClick={() => setSortMode("TIME")}
                      title="Ordenar por menor tiempo"
                    >
                      Tiempo {sortMode === "TIME" && "↓"}
                    </div>
                  </>
                )}
              </div>
            </div>

            {playersList.map((p, idx) => {
              const isUnfinished = !checkHasFinished(
                p,
                isBoss,
                isDictado,
                isRacing,
                totalQuestions,
              );
              const showDivider =
                isUnfinished &&
                (idx === 0 ||
                  checkHasFinished(
                    playersList[idx - 1],
                    isBoss,
                    isDictado,
                    isRacing,
                    totalQuestions,
                  ));

              return (
                <React.Fragment key={p.nickname || idx}>
                  {showDivider && (
                    <div className="flex items-center gap-4 my-6 opacity-50 w-full">
                      <div className="flex-1 h-px bg-gray-500"></div>
                      <span className="text-gray-400 text-xs font-bold uppercase tracking-widest text-center">
                        No Completaron la Meta
                      </span>
                      <div className="flex-1 h-px bg-gray-500"></div>
                    </div>
                  )}
                  <FinishedRankingItem
                    player={p}
                    index={idx}
                    isUnfinished={isUnfinished}
                    isBoss={isBoss}
                    isDictado={isDictado}
                    isRacing={isRacing}
                    sessionData={sessionData}
                    nickname={nickname}
                    formatAccumulatedTime={formatAccumulatedTime}
                    formatRhythmTime={formatRhythmTime}
                  />
                </React.Fragment>
              );
            })}
          </div>
        ) : resultTab === "SOLUTIONS" ? (
          <FinishedSolutionsTab quizData={sessionData?.quiz_data} />
        ) : (
          <FinishedFeedbackTab
            sessionData={sessionData}
            playerId={playerId}
            nickname={nickname}
            selectedAvatar={selectedAvatar}
          />
        )}
      </main>
    </div>
  );
});

export default ClientFinished;
