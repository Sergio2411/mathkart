import { useParams } from "react-router-dom";
import { useHostLobby } from "../hooks/useHostLobby";
import HostLobbyView from "../components/host/HostLobbyView";
import HostRhythmActive from "../components/host/HostRhythmActive";
import HostRhythmReveal from "../components/host/HostRhythmReveal";
import HostDictadoActive from "../components/host/HostDictadoActive";
import HostRacingView from "../components/host/HostRacingView";
import HostBossView from "../components/host/HostBossView";
import HostTeamBlasterView from "../components/host/HostTeamBlasterView";
import HostPodiumView from "../components/host/HostPodiumView";
import ManageStudentsModal from "../components/host/ManageStudentsModal";

export default function HostLobby() {
  const { sessionId } = useParams();

  const {
    sessionData,
    players,
    view,
    sortMode,
    setSortMode,
    qTimerMins,
    setQTimerMins,
    qTimerSecs,
    setQTimerSecs,
    autoAdvanceReveal,
    setAutoAdvanceReveal,
    qTimeLeft,
    revealTimeLeft,
    activeBoosts,
    hostBossAttack,
    lobbyStartTimerMins,
    setLobbyStartTimerMins,
    lobbyStartTimerSecs,
    setLobbyStartTimerSecs,
    isLobbyTimerRunning,
    lobbyTimeLeft,
    handleStartLobbyTimer,
    handleCancelLobbyTimer,
    showManageStudents,
    setShowManageStudents,
    newStudentName,
    setNewStudentName,
    handleAddStudent,
    handleRemoveStudent,
    handleKickPlayer,
    handleStartGame,
    handleCancelGame,
    handleFinishRhythm,
    handleNextQuestion,
    handleRevealQuestion,
    handleTogglePauseRhythm,
    handleBossAttack,
    handleDictadoNextQuestion,
    handleDictadoEndQuestion,
    handleDictadoGradeStudent,
    handleDictadoFinish,
    formatTime,
    formatRhythmTime,
    copyInviteLink,
    navigate,
  } = useHostLobby(sessionId);

  const renderManageModal = () => {
    return (
      <ManageStudentsModal
        showManageStudents={showManageStudents}
        setShowManageStudents={setShowManageStudents}
        sessionData={sessionData}
        newStudentName={newStudentName}
        setNewStudentName={setNewStudentName}
        handleAddStudent={handleAddStudent}
        handleRemoveStudent={handleRemoveStudent}
      />
    );
  };

  if (!sessionData)
    return (
      <div className="h-screen bg-black text-white flex items-center justify-center">
        Cargando...
      </div>
    );

  if (view === "LOBBY") {
    return (
      <HostLobbyView
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        qTimerMins={qTimerMins}
        setQTimerMins={setQTimerMins}
        qTimerSecs={qTimerSecs}
        setQTimerSecs={setQTimerSecs}
        autoAdvanceReveal={autoAdvanceReveal}
        setAutoAdvanceReveal={setAutoAdvanceReveal}
        handleStartGame={handleStartGame}
        handleCancelGame={handleCancelGame}
        handleKickPlayer={handleKickPlayer}
        copyInviteLink={copyInviteLink}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
        lobbyStartTimerMins={lobbyStartTimerMins}
        setLobbyStartTimerMins={setLobbyStartTimerMins}
        lobbyStartTimerSecs={lobbyStartTimerSecs}
        setLobbyStartTimerSecs={setLobbyStartTimerSecs}
        isLobbyTimerRunning={isLobbyTimerRunning}
        lobbyTimeLeft={lobbyTimeLeft}
        handleStartLobbyTimer={handleStartLobbyTimer}
        handleCancelLobbyTimer={handleCancelLobbyTimer}
      />
    );
  }

  if (
    view === "RACING" &&
    sessionData.mode === "RHYTHM" &&
    sessionData.rhythm_phase === "QUESTION_ACTIVE"
  ) {
    return (
      <HostRhythmActive
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        qTimeLeft={qTimeLeft}
        formatTime={formatTime}
        handleRevealQuestion={handleRevealQuestion}
        handleFinishRhythm={handleFinishRhythm}
        handleTogglePauseRhythm={handleTogglePauseRhythm}
        handleKickPlayer={handleKickPlayer}
        copyInviteLink={copyInviteLink}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
      />
    );
  }

  if (
    view === "RACING" &&
    sessionData.mode === "RHYTHM" &&
    sessionData.rhythm_phase === "QUESTION_REVEALED"
  ) {
    return (
      <HostRhythmReveal
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        revealTimeLeft={revealTimeLeft}
        formatTime={formatTime}
        formatRhythmTime={formatRhythmTime}
        handleNextQuestion={handleNextQuestion}
        handleFinishRhythm={handleFinishRhythm}
        handleKickPlayer={handleKickPlayer}
        copyInviteLink={copyInviteLink}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
      />
    );
  }

  if (view === "RACING" && sessionData.mode === "DICTADO") {
    return (
      <HostDictadoActive
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        handleDictadoNextQuestion={handleDictadoNextQuestion}
        handleDictadoEndQuestion={handleDictadoEndQuestion}
        handleDictadoFinish={handleDictadoFinish}
        handleDictadoGradeStudent={handleDictadoGradeStudent}
        handleKickPlayer={handleKickPlayer}
        copyInviteLink={copyInviteLink}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
      />
    );
  }

  if (view === "RACING" && sessionData.mode === "TEAM_BLASTER") {
    return (
      <HostTeamBlasterView
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        handleKickPlayer={handleKickPlayer}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
      />
    );
  }

  if (view === "RACING" && sessionData.mode === "RACING") {
    return (
      <HostRacingView
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        activeBoosts={activeBoosts}
        qTimeLeft={qTimeLeft}
        formatTime={formatTime}
        handleKickPlayer={handleKickPlayer}
        copyInviteLink={copyInviteLink}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
      />
    );
  }

  if (
    view === "RACING" &&
    (sessionData.mode === "BOSS" || sessionData.mode === "BOSS_RHYTHM")
  ) {
    return (
      <HostBossView
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        hostBossAttack={hostBossAttack}
        qTimeLeft={qTimeLeft}
        revealTimeLeft={revealTimeLeft}
        formatTime={formatTime}
        formatRhythmTime={formatRhythmTime}
        handleBossAttack={handleBossAttack}
        handleKickPlayer={handleKickPlayer}
        setShowManageStudents={setShowManageStudents}
        renderManageModal={renderManageModal}
        isRhythmMode={sessionData.mode === "BOSS_RHYTHM"}
        handleRevealQuestion={handleRevealQuestion}
        handleNextQuestion={handleNextQuestion}
        handleFinishRhythm={handleFinishRhythm}
        handleTogglePauseRhythm={handleTogglePauseRhythm}
      />
    );
  }

  if (view === "PODIUM") {
    return (
      <HostPodiumView
        sessionId={sessionId}
        sessionData={sessionData}
        players={players}
        sortMode={sortMode}
        setSortMode={setSortMode}
        formatRhythmTime={formatRhythmTime}
        navigate={navigate}
      />
    );
  }

  return null;
}
