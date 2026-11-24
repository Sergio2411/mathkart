import React, { useState, useEffect } from "react";
import {
  Share2,
  UserX,
  ChevronRight,
  Trophy,
  FileText,
  CheckCircle2,
  BarChart3,
  Hourglass,
} from "lucide-react";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function HostDictadoActive({
  sessionId,
  sessionData,
  players,
  handleDictadoNextQuestion,
  handleDictadoEndQuestion,
  handleDictadoFinish,
  handleDictadoGradeStudent,
  handleKickPlayer,
  copyInviteLink,
  setShowManageStudents,
  renderManageModal,
}) {
  const qIndex = sessionData.dictado_question_index || 0;
  const totalQ = sessionData.quiz_data?.length || 0;
  const isLastQuestion = qIndex >= totalQ - 1;

  // Sort players alphabetically
  const sortedPlayers = [...players].sort((a, b) =>
    a.nickname.localeCompare(b.nickname),
  );

  // Ranking sorted by score descending
  const rankedPlayers = [...players].sort(
    (a, b) => (b.dictado_total_score || 0) - (a.dictado_total_score || 0),
  );

  const answeredCount = players.filter(
    (p) => p.dictado_answered_current,
  ).length;
  const gradedCount = players.filter((p) => p.dictado_current_graded).length;

  const [selectedPlayerId, setSelectedPlayerId] = useState(null);
  const [showRanking, setShowRanking] = useState(false);

  // Escuchar por tecla Esc para cerrar el modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPlayerId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openGradingModal = (playerId) => {
    setSelectedPlayerId(playerId);
  };

  const closeGradingModal = () => {
    setSelectedPlayerId(null);
  };

  const handleGrade = (score) => {
    if (!selectedPlayerId) return;
    const player = players.find((p) => p.id === selectedPlayerId);
    if (!player) return;

    handleDictadoGradeStudent(
      selectedPlayerId,
      score,
      player.dictado_current_answer || "",
    );

    // Buscar al siguiente que haya respondido y NO haya sido calificado
    // Usamos sortedPlayers para mantener orden alfabético
    const remaining = sortedPlayers.filter(
      (p) =>
        p.dictado_answered_current &&
        !p.dictado_current_graded &&
        p.id !== selectedPlayerId,
    );

    if (remaining.length > 0) {
      setSelectedPlayerId(remaining[0].id);
    } else {
      setSelectedPlayerId(null);
    }
  };

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col relative">
      {/* Grading Modal */}
      {selectedPlayerId && selectedPlayer && (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-gray-800 rounded-3xl p-8 max-w-2xl w-full border border-gray-700 shadow-2xl flex flex-col relative">
            <button
              onClick={closeGradingModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition font-bold"
            >
              Cerrar (Esc)
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="text-6xl">{selectedPlayer.avatar}</div>
              <div>
                <h3 className="text-2xl font-black">
                  {selectedPlayer.nickname}
                </h3>
                <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                  Respuesta del estudiante
                </span>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-700 p-6 rounded-2xl mb-8">
              <p className="text-2xl font-medium leading-relaxed whitespace-pre-wrap">
                {selectedPlayer.dictado_current_answer || (
                  <span className="text-gray-600 italic">
                    No escribió nada...
                  </span>
                )}
              </p>
            </div>

            <h4 className="text-center font-bold text-gray-400 uppercase tracking-widest mb-4">
              Asignar Puntaje
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button
                onClick={() => handleGrade(0)}
                className="bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white font-black py-4 rounded-2xl transition shadow flex flex-col items-center justify-center gap-1 active:scale-95"
              >
                <span className="text-3xl text-gray-400">0</span>
                <span className="text-[10px] uppercase text-gray-400">
                  Vacío
                </span>
              </button>
              <button
                onClick={() => handleGrade(2)}
                className="bg-red-900/50 hover:bg-red-800 border border-red-500 text-white font-black py-4 rounded-2xl transition shadow flex flex-col items-center justify-center gap-1 active:scale-95"
              >
                <span className="text-3xl text-red-400">2</span>
                <span className="text-[10px] uppercase text-red-400">
                  Incorrecto
                </span>
              </button>
              <button
                onClick={() => handleGrade(5)}
                className="bg-yellow-900/50 hover:bg-yellow-800 border border-yellow-500 text-white font-black py-4 rounded-2xl transition shadow flex flex-col items-center justify-center gap-1 active:scale-95"
              >
                <span className="text-3xl text-yellow-400">5</span>
                <span className="text-[10px] uppercase text-yellow-400 text-center leading-tight">
                  Parcial
                </span>
              </button>
              <button
                onClick={() => handleGrade(10)}
                className="bg-green-900/50 hover:bg-green-800 border border-green-500 text-white font-black py-4 rounded-2xl transition shadow flex flex-col items-center justify-center gap-1 active:scale-95"
              >
                <span className="text-3xl text-green-400">10</span>
                <span className="text-[10px] uppercase text-green-400">
                  Correcto
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ranking Sidebar */}
      {showRanking && (
        <div className="fixed inset-0 bg-black/60 z-40 flex justify-end backdrop-blur-sm animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setShowRanking(false)}
          />
          <div className="relative w-full max-w-sm bg-gray-800 border-l border-gray-700 shadow-2xl flex flex-col h-full z-10 animate-slide-in-right">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-black uppercase tracking-widest flex items-center gap-2">
                <Trophy size={20} className="text-yellow-400" /> Ranking en Vivo
              </h3>
              <button
                onClick={() => setShowRanking(false)}
                className="text-gray-500 hover:text-white transition font-bold text-sm"
              >
                Cerrar
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {rankedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                    idx === 0
                      ? "bg-yellow-900/20 border-yellow-500/40"
                      : idx === 1
                        ? "bg-gray-700/40 border-gray-500/30"
                        : idx === 2
                          ? "bg-amber-900/20 border-amber-600/30"
                          : "bg-gray-900/50 border-gray-700"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0 ${
                      idx === 0
                        ? "bg-yellow-400 text-black"
                        : idx === 1
                          ? "bg-gray-300 text-black"
                          : idx === 2
                            ? "bg-amber-600 text-white"
                            : "bg-gray-700 text-gray-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <CustomAvatar
                    config={p.avatarConfig}
                    seed={p.nickname || p.avatar || "player"}
                    className="w-8 h-8 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-sm truncate block">
                      {p.nickname}
                    </span>
                  </div>
                  <div className="text-blue-400 font-black text-lg shrink-0">
                    {p.dictado_total_score || 0}
                    <span className="text-xs text-gray-500 ml-1">pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gray-800 p-4 shadow-md flex justify-between items-center border-b border-gray-700 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="bg-violet-600/20 border border-violet-500/40 px-4 py-2 rounded-xl flex items-center gap-4">
            <div>
              <span className="text-xs text-violet-400 font-bold uppercase">
                Ronda / Pregunta
              </span>
              <div className="text-2xl font-black text-white">
                {qIndex + 1}{" "}
                <span className="text-gray-500 text-lg font-normal">
                  / {totalQ}
                </span>
              </div>
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400 font-bold">RESPONDIERON</div>
            <div className="text-2xl font-black text-green-400">
              {answeredCount}{" "}
              <span className="text-gray-500 text-sm font-normal">
                / {players.length}
              </span>
            </div>
          </div>
          <div className="ml-4 pl-4 border-l border-gray-700">
            <div className="text-xs text-gray-400 font-bold">CALIFICADOS</div>
            <div className="text-2xl font-black text-blue-400">
              {gradedCount}{" "}
              <span className="text-gray-500 text-sm font-normal">
                / {answeredCount}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center hidden sm:flex">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            PIN DE ACCESO
          </span>
          <div
            className="text-2xl font-black text-yellow-400 cursor-pointer hover:scale-105 transition flex items-center gap-2 group"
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
        <div className="flex gap-2">
          <button
            onClick={() => setShowRanking(true)}
            className="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition flex items-center gap-1"
            title="Ver Ranking"
          >
            <BarChart3 size={18} /> Ranking
          </button>
          {sessionData?.group_id && (
            <button
              onClick={() => setShowManageStudents(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
              title="Añadir/Eliminar Estudiantes"
            >
              👥 Gestionar Lista
            </button>
          )}
          <button
            onClick={() =>
              window.open(`/edit/${sessionData?.quiz_id}`, "_blank")
            }
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
            title="Añadir o editar preguntas"
          >
            ✏️ Editar Examen
          </button>
          <button
            onClick={handleDictadoFinish}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition"
          >
            🛑 Terminar Juego
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div
        className={`border-b p-4 flex items-center justify-center gap-3 ${sessionData?.dictado_phase === "WAITING" ? "bg-yellow-900/30 border-yellow-700" : "bg-gray-800/50 border-gray-700"}`}
      >
        {sessionData?.dictado_phase === "WAITING" ? (
          <>
            <Hourglass className="text-yellow-400 animate-pulse" />
            <span className="font-bold text-lg text-yellow-300 uppercase tracking-widest">
              Modo de Espera - Revisa el Ranking
            </span>
          </>
        ) : (
          <>
            <FileText className="text-violet-400" />
            <span className="font-bold text-lg text-gray-300">
              Escribe la pregunta en tu pizarra o díctala de forma oral.
            </span>
          </>
        )}
      </div>

      {/* Players grid */}
      <div className="flex-1 p-8 overflow-y-auto">
        <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-6 text-center">
          Haz clic en cualquier estudiante para calificar su respuesta (A-Z)
        </p>

        {sortedPlayers.length === 0 ? (
          <div className="text-center text-gray-600 py-20">
            Sin jugadores conectados
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-6 justify-items-center">
            {sortedPlayers.map((p) => {
              const answered = p.dictado_answered_current;
              const graded = p.dictado_current_graded;

              return (
                <div
                  key={p.id}
                  className={`relative flex flex-col items-center gap-2 transition-all duration-300 group ${
                    !graded
                      ? answered
                        ? "scale-110 cursor-pointer hover:scale-125"
                        : "cursor-pointer hover:scale-110 opacity-90"
                      : "opacity-40 grayscale"
                  }`}
                  onClick={() => {
                    if (!graded) openGradingModal(p.id);
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleKickPlayer(p.id, p.nickname);
                    }}
                    className="absolute -top-2 -right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition z-10 bg-gray-900 rounded-full p-1"
                    title="Eliminar participante"
                  >
                    <UserX size={16} />
                  </button>

                  {graded && (
                    <div className="absolute -top-3 -right-3 z-20 bg-gray-900 rounded-full border-2 border-gray-800 p-0.5">
                      <CheckCircle2 size={24} className="text-blue-500" />
                    </div>
                  )}

                  <div
                    className={`text-6xl transition-all duration-500 ${
                      answered && !graded
                        ? "drop-shadow-[0_0_20px_rgba(139,92,246,0.8)] animate-pulse"
                        : ""
                    }`}
                  >
                    <CustomAvatar
                      config={p.avatarConfig}
                      seed={p.nickname || p.avatar || "player"}
                      className="w-14 h-14"
                      animated={answered && !graded}
                    />
                  </div>
                  <span
                    className={`text-xs font-bold truncate max-w-[80px] text-center ${
                      answered && !graded
                        ? "text-violet-400"
                        : graded
                          ? "text-blue-400"
                          : "text-gray-600"
                    }`}
                  >
                    {p.nickname}
                  </span>
                  {/* Show accumulated score under each player */}
                  <span className="text-[10px] font-black text-yellow-400/70 bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">
                    {p.dictado_total_score || 0} pts
                  </span>
                  {graded && (
                    <span className="text-[10px] font-black text-green-400 bg-green-900/30 px-2 py-0.5 rounded-full border border-green-700/50">
                      +{p.dictado_current_score} pts
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom action */}
      <div className="bg-gray-800 p-6 border-t border-gray-700 flex justify-center gap-4 sticky bottom-0 z-20">
        {sessionData?.dictado_phase !== "WAITING" ? (
          <button
            onClick={handleDictadoEndQuestion}
            className="bg-red-600 hover:bg-red-500 text-white text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
          >
            FINALIZAR PREGUNTA <ChevronRight size={28} />
          </button>
        ) : isLastQuestion ? (
          <button
            onClick={handleDictadoFinish}
            className="bg-yellow-500 hover:bg-yellow-400 text-black text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
          >
            <Trophy size={24} /> VER RESULTADOS FINALES
          </button>
        ) : (
          <button
            onClick={handleDictadoNextQuestion}
            className="bg-violet-600 hover:bg-violet-500 text-white text-xl font-black py-4 px-16 rounded-2xl shadow-xl flex items-center gap-3 transition active:scale-95"
          >
            SIGUIENTE PREGUNTA <ChevronRight size={28} />
          </button>
        )}
      </div>
      {renderManageModal()}
    </div>
  );
}
