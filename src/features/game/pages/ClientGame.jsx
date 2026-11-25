import { useState, useEffect, useMemo } from "react";
import { seededShuffle, hashString } from "../../../shared/utils/seededShuffle";
import { useParams } from "react-router-dom";
import { useClientGame } from "../hooks/useClientGame";
import { toast } from "sonner";
import {
  isPotatoDevice,
  applyPotatoModeClass,
  setPotatoModePreference,
} from "../../../shared/utils/deviceDetect";
import ClientJoining from "../components/client/ClientJoining";
import ClientWaiting from "../components/client/ClientWaiting";
import ClientRacing from "../components/client/ClientRacing";
import ClientTeamBlaster from "../components/client/ClientTeamBlaster";
import ClientRhythm from "../components/client/ClientRhythm";
import ClientRhythmWaiting from "../components/client/ClientRhythmWaiting";
import ClientRhythmReveal from "../components/client/ClientRhythmReveal";
import ClientBossRhythm from "../components/client/ClientBossRhythm";
import ClientDictado from "../components/client/ClientDictado";
import ClientDictadoWaiting from "../components/client/ClientDictadoWaiting";
import ClientFinished from "../components/client/ClientFinished";
import SpectatorCheerOverlay from "../components/client/SpectatorCheerOverlay";
import { sortFinishedPlayers } from "../utils/clientResultHelpers";
const AVATARS = [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐯",
  "🦁",
  "🐮",
  "🐷",
  "🐸",
  "🐵",
  "🐔",
  "🐧",
  "🐦",
  "🦄",
  "🐝",
  "🐛",
  "🦋",
  "🐌",
  "🐞",
  "🐢",
  "🐙",
  "🦑",
  "🦐",
  "🐠",
  "🐡",
  "🐋",
  "🦈",
  "🐊",
  "🐅",
  "🐆",
  "🦓",
  "🦍",
  "🐘",
  "🦏",
  "🐪",
  "🦒",
];

export default function ClientGame() {
  const { pin } = useParams();

  const {
    gameState,
    playerId,
    sessionData,
    nickname,
    setNickname,
    selectedAvatar,
    setSelectedAvatar,
    selectedAvatarConfig,
    setSelectedAvatarConfig,
    selectedOption,
    wrongOptions,
    feedbackOverlay,
    timeSaved,
    activeBossAttack,
    bossRepair,
    bossIncomingAttack,
    qTimeLeft,
    revealTimeLeft,
    resultTab,
    setResultTab,
    timeLeft,
    penaltyTimeLeft,
    isPenaltyActive,
    isLocked,
    handleJoinGame,
    handleRacingAnswer,
    handleRhythmAnswer,
    handleDictadoSubmit,
    formatTime,
    formatRhythmTime,
    formatAccumulatedTime,
    user,
    navigate,
  } = useClientGame(pin);

  const isRacingMode =
    sessionData?.mode === "RACING" ||
    sessionData?.mode === "BOSS" ||
    sessionData?.mode === "TEAM_BLASTER";
  let currentQIndexRender = 0;
  const _totalQ = sessionData?.quiz_data?.length || 0;

  if (isRacingMode) {
    const me = sessionData?.players?.[playerId];
    if (me?.question_queue && me.question_queue.length > 0) {
      currentQIndexRender = me.question_queue[0];
    } else {
      currentQIndexRender = me?.racing_progress || 0;
    }
  } else {
    currentQIndexRender = sessionData?.rhythm_question_index || 0;
  }

  const currentQuestionRender = sessionData?.quiz_data?.[currentQIndexRender];

  // Cargar opciones en estado para re-shuffle por pregunta
  const myAnswers = sessionData?.players?.[playerId]?.answers || {};
  const _myAnswer = myAnswers[currentQIndexRender];

  const currentQuestionText = currentQuestionRender?.text || "";
  const currentQuestionOptions = currentQuestionRender?.options;

  const shuffledOptions = useMemo(() => {
    if (!currentQuestionOptions) return [];
    const seed =
      currentQIndexRender * 9973 +
      hashString(currentQuestionText) +
      hashString(playerId || "");
    return seededShuffle(currentQuestionOptions, seed);
  }, [
    currentQIndexRender,
    currentQuestionText,
    currentQuestionOptions,
    playerId,
  ]);

  const allPlayers = useMemo(() => {
    return Object.entries(sessionData?.players || {}).map(([pId, p]) => ({
      id: pId,
      ...p,
    }));
  }, [sessionData?.players]);

  const [potatoMode, setPotatoMode] = useState(() => isPotatoDevice());

  useEffect(() => {
    applyPotatoModeClass(potatoMode);
  }, [potatoMode]);

  const togglePotatoMode = () => {
    const next = !potatoMode;
    setPotatoMode(next);
    setPotatoModePreference(next);
    if (next) {
      toast.info(
        "🥔 Modo Patata activado (Máximo rendimiento para dispositivos antiguos)",
      );
    } else {
      toast.info("🚀 Modo Normal activado (Efectos visuales completos)");
    }
  };

  const renderContent = () => {
    if (gameState === "LOADING")
      return (
        <div className="h-screen bg-gray-900 flex items-center justify-center text-white font-black italic animate-pulse">
          CARGANDO...
        </div>
      );

    if (gameState === "JOINING") {
      return (
        <ClientJoining
          pin={pin}
          nickname={nickname}
          setNickname={setNickname}
          selectedAvatar={selectedAvatar}
          setSelectedAvatar={setSelectedAvatar}
          selectedAvatarConfig={selectedAvatarConfig}
          setSelectedAvatarConfig={setSelectedAvatarConfig}
          sessionData={sessionData}
          handleJoinGame={handleJoinGame}
          user={user}
          avatars={AVATARS}
        />
      );
    }

    if (gameState === "WAITING") {
      return (
        <ClientWaiting
          selectedAvatar={selectedAvatar}
          selectedAvatarConfig={selectedAvatarConfig}
          setSelectedAvatarConfig={setSelectedAvatarConfig}
          nickname={nickname}
          timeLeft={timeLeft}
          formatTime={formatTime}
          pin={pin}
          playerId={playerId}
          sessionTheme={sessionData?.theme}
        />
      );
    }

    if (gameState === "RACING_ANSWERING" && sessionData) {
      const me = sessionData.players?.[playerId];
      const totalQ = sessionData.quiz_data?.length || 0;
      const getAccumulatedTime = (p) => {
        const startedAt = p.racing_started_at?.seconds || 0;
        const lastCorrect = p.racing_last_correct_at?.seconds || 0;
        return startedAt > 0 && lastCorrect > 0
          ? lastCorrect - startedAt
          : 999999;
      };
      const isBoss = sessionData?.mode === "BOSS";
      const sortedPlayersList = isBoss
        ? sortFinishedPlayers(allPlayers, {
            isBoss: true,
            isDictado: false,
            isRacing: true,
            totalQuestions: totalQ,
            mode: "BOSS",
          })
        : [...allPlayers].sort((a, b) => {
            const pA = a.racing_progress || 0;
            const pB = b.racing_progress || 0;
            if (pA !== pB) return pB - pA;
            return getAccumulatedTime(a) - getAccumulatedTime(b);
          });
      const myRank = sortedPlayersList.findIndex((p) => p.id === playerId) + 1;
      const isFinished =
        me?.racing_finished ||
        (me?.racing_progress || 0) >= totalQ ||
        !currentQuestionRender;

      if (isFinished && sessionData.mode !== "TEAM_BLASTER") {
        return (
          <ClientFinished
            gameState="RACING_FINISHED"
            sessionData={sessionData}
            playerId={playerId}
            nickname={nickname}
            selectedAvatar={selectedAvatar}
            resultTab={resultTab}
            setResultTab={setResultTab}
            navigate={navigate}
            formatAccumulatedTime={formatAccumulatedTime}
            formatRhythmTime={formatRhythmTime}
            pin={pin}
          />
        );
      }

      if (sessionData.mode === "TEAM_BLASTER") {
        return (
          <ClientTeamBlaster
            feedbackOverlay={feedbackOverlay}
            penaltyTimeLeft={penaltyTimeLeft}
            isPenaltyActive={isPenaltyActive}
            isLocked={isLocked}
            sessionData={sessionData}
            wrongOptions={wrongOptions}
            selectedOption={selectedOption}
            handleRacingAnswer={handleRacingAnswer}
            shuffledOptions={shuffledOptions}
            nickname={nickname}
            playerId={playerId}
            allPlayers={allPlayers}
            isFinished={isFinished}
            question={currentQuestionRender}
          />
        );
      }

      return (
        <ClientRacing
          activeBossAttack={activeBossAttack}
          feedbackOverlay={feedbackOverlay}
          penaltyTimeLeft={penaltyTimeLeft}
          isPenaltyActive={isPenaltyActive}
          isLocked={isLocked}
          sessionData={sessionData}
          wrongOptions={wrongOptions}
          selectedOption={selectedOption}
          handleRacingAnswer={handleRacingAnswer}
          shuffledOptions={shuffledOptions}
          nickname={nickname}
          playerId={playerId}
          myRank={myRank}
          allPlayers={allPlayers}
          isFinished={isFinished}
          question={currentQuestionRender}
          bossRepair={bossRepair}
          bossIncomingAttack={bossIncomingAttack}
        />
      );
    }

    if (gameState === "RHYTHM_ANSWERING" && sessionData) {
      if (sessionData.mode === "BOSS_RHYTHM") {
        return (
          <ClientBossRhythm
            activeBossAttack={activeBossAttack}
            feedbackOverlay={feedbackOverlay}
            sessionData={sessionData}
            wrongOptions={wrongOptions}
            selectedOption={selectedOption}
            handleRhythmAnswer={handleRhythmAnswer}
            shuffledOptions={shuffledOptions}
            nickname={nickname}
            playerId={playerId}
            selectedAvatar={selectedAvatar}
            qTimeLeft={qTimeLeft}
            formatTime={formatTime}
            allPlayers={allPlayers}
            phase="ANSWERING"
            isLocked={isLocked}
          />
        );
      }
      return (
        <ClientRhythm
          feedbackOverlay={feedbackOverlay}
          sessionData={sessionData}
          wrongOptions={wrongOptions}
          selectedOption={selectedOption}
          handleRhythmAnswer={handleRhythmAnswer}
          shuffledOptions={shuffledOptions}
          nickname={nickname}
          playerId={playerId}
          selectedAvatar={selectedAvatar}
          qTimeLeft={qTimeLeft}
          formatTime={formatTime}
        />
      );
    }

    if (gameState === "RHYTHM_WAITING" && sessionData) {
      if (sessionData.mode === "BOSS_RHYTHM") {
        return (
          <ClientBossRhythm
            activeBossAttack={activeBossAttack}
            feedbackOverlay={feedbackOverlay}
            sessionData={sessionData}
            wrongOptions={wrongOptions}
            selectedOption={selectedOption}
            handleRhythmAnswer={handleRhythmAnswer}
            shuffledOptions={shuffledOptions}
            nickname={nickname}
            playerId={playerId}
            selectedAvatar={selectedAvatar}
            qTimeLeft={qTimeLeft}
            formatTime={formatTime}
            allPlayers={allPlayers}
            phase="WAITING"
            isLocked={isLocked}
          />
        );
      }
      return (
        <ClientRhythmWaiting
          feedbackOverlay={feedbackOverlay}
          selectedAvatar={selectedAvatar}
          nickname={nickname}
          timeSaved={timeSaved}
          qTimeLeft={qTimeLeft}
          formatTime={formatTime}
          sessionData={sessionData}
          formatRhythmTime={formatRhythmTime}
        />
      );
    }

    if (gameState === "RHYTHM_REVEAL" && sessionData) {
      if (sessionData.mode === "BOSS_RHYTHM") {
        return (
          <ClientBossRhythm
            activeBossAttack={activeBossAttack}
            feedbackOverlay={feedbackOverlay}
            sessionData={sessionData}
            wrongOptions={wrongOptions}
            selectedOption={selectedOption}
            handleRhythmAnswer={handleRhythmAnswer}
            shuffledOptions={shuffledOptions}
            nickname={nickname}
            playerId={playerId}
            selectedAvatar={selectedAvatar}
            qTimeLeft={qTimeLeft}
            revealTimeLeft={revealTimeLeft}
            formatTime={formatTime}
            allPlayers={allPlayers}
            phase="REVEAL"
            isLocked={isLocked}
          />
        );
      }
      return (
        <ClientRhythmReveal
          sessionData={sessionData}
          playerId={playerId}
          revealTimeLeft={revealTimeLeft}
          nickname={nickname}
          selectedAvatar={selectedAvatar}
          shuffledOptions={shuffledOptions}
          formatTime={formatTime}
          formatRhythmTime={formatRhythmTime}
        />
      );
    }

    if (gameState === "DICTADO_ANSWERING" && sessionData) {
      return (
        <ClientDictado
          nickname={nickname}
          selectedAvatar={selectedAvatar}
          handleDictadoSubmit={handleDictadoSubmit}
          sessionData={sessionData}
          playerId={playerId}
        />
      );
    }

    if (gameState === "DICTADO_WAITING" && sessionData) {
      return (
        <ClientDictadoWaiting
          nickname={nickname}
          selectedAvatar={selectedAvatar}
          sessionData={sessionData}
          playerId={playerId}
        />
      );
    }

    if (gameState === "RACING_FINISHED" || gameState === "FINISHED") {
      return (
        <ClientFinished
          gameState={gameState}
          sessionData={sessionData}
          playerId={playerId}
          nickname={nickname}
          selectedAvatar={selectedAvatar}
          resultTab={resultTab}
          setResultTab={setResultTab}
          navigate={navigate}
          formatAccumulatedTime={formatAccumulatedTime}
          formatRhythmTime={formatRhythmTime}
          pin={pin}
        />
      );
    }

    return null;
  };

  return (
    <>
      {sessionData?.live_cheer && (
        <SpectatorCheerOverlay sessionData={sessionData} />
      )}
      {renderContent()}
      {gameState !== "LOADING" && (
        <button
          onClick={togglePotatoMode}
          className="fixed bottom-2 right-2 z-50 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full border shadow-md flex items-center gap-1.5 transition-all opacity-85 hover:opacity-100 select-none cursor-pointer"
          style={{
            backgroundColor: potatoMode ? "#854d0e" : "#1f2937",
            color: potatoMode ? "#fef08a" : "#9ca3af",
            borderColor: potatoMode ? "#facc15" : "#4b5563",
          }}
          title={
            potatoMode
              ? "Modo Patata activo: gráficos simplificados para celulares sin aceleración por hardware. Toca para cambiar."
              : "Toca para activar el Modo Patata si tu dispositivo o internet van lentos."
          }
        >
          {potatoMode ? "🥔 Patata: ON" : "⚡ Modo Ligero"}
        </button>
      )}
    </>
  );
}
