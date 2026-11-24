import React, { useState } from "react";
import {
  Hourglass,
  CheckCircle2,
  Trophy,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function ClientDictadoWaiting({
  nickname,
  selectedAvatar,
  sessionData,
  playerId,
}) {
  const me = sessionData?.players?.[playerId];
  const isGraded = me?.dictado_current_graded;
  const score = me?.dictado_current_score || 0;
  const [showRanking, setShowRanking] = useState(false);
  const isWaitingPhase = sessionData?.dictado_phase === "WAITING";

  // Build ranking from session players
  const playersList = Object.entries(sessionData?.players || {}).map(
    ([id, data]) => ({ id, ...data }),
  );
  const rankedPlayers = playersList.sort(
    (a, b) => (b.dictado_total_score || 0) - (a.dictado_total_score || 0),
  );
  const myRank = rankedPlayers.findIndex((p) => p.id === playerId) + 1;
  const myTotalScore = me?.dictado_total_score || 0;

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-3xl p-8 border border-gray-700 shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        {isGraded && (
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-cyan-500" />
        )}

        <div className="text-6xl mb-4 relative">
          {selectedAvatar}
          {isGraded && (
            <div className="absolute -bottom-2 -right-2 bg-gray-800 rounded-full p-1 border border-gray-700">
              <CheckCircle2 size={24} className="text-blue-500" />
            </div>
          )}
        </div>

        <h2 className="text-2xl font-black text-white mb-2">{nickname}</h2>

        {/* Score badges */}
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-gray-500 font-bold uppercase">
              Puesto
            </div>
            <div className="text-xl font-black text-yellow-400">#{myRank}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-gray-500 font-bold uppercase">
              Puntaje Total
            </div>
            <div className="text-xl font-black text-blue-400">
              {myTotalScore} pts
            </div>
          </div>
        </div>

        <div
          className={`w-full p-6 rounded-2xl border ${isGraded ? "bg-blue-900/20 border-blue-500/30" : "bg-gray-900 border-gray-700"} flex flex-col items-center gap-3 transition-colors duration-500`}
        >
          {isGraded ? (
            <>
              <div className="bg-blue-500/20 p-4 rounded-full text-blue-400 mb-2">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-xl font-black text-blue-400 uppercase tracking-widest">
                ¡Calificado!
              </h3>
              <p className="font-bold text-gray-300 text-sm">
                Has recibido{" "}
                <span className="text-yellow-400">{score} puntos</span>.
              </p>
              <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest">
                Espera a la siguiente ronda
              </p>
            </>
          ) : isWaitingPhase ? (
            <>
              <Hourglass className="text-gray-500" size={32} />
              <h3 className="text-lg font-black text-white uppercase tracking-widest">
                Pregunta Finalizada
              </h3>
              <p className="font-bold text-gray-400 text-sm">
                No fuiste calificado o no enviaste respuesta. Prepárate para la
                siguiente ronda.
              </p>
            </>
          ) : (
            <>
              <Hourglass className="text-yellow-500 animate-pulse" size={32} />
              <h3 className="text-lg font-black text-white uppercase tracking-widest">
                Respuesta Enviada
              </h3>
              <p className="font-bold text-gray-400 text-sm">
                Espera a que tu profesor revise y califique tu respuesta.
              </p>
            </>
          )}
        </div>

        {/* Ranking toggle */}
        <button
          onClick={() => setShowRanking(!showRanking)}
          className="mt-6 w-full bg-gray-900 hover:bg-gray-700 text-gray-300 font-bold py-3 rounded-xl border border-gray-700 flex items-center justify-center gap-2 transition text-sm"
        >
          <Trophy size={16} className="text-yellow-400" />
          {showRanking ? "Ocultar Ranking" : "Ver Ranking"}
          {showRanking ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showRanking && (
          <div className="w-full mt-4 space-y-2 animate-fade-in">
            {rankedPlayers.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition text-left ${
                  p.id === playerId
                    ? "bg-violet-900/30 border-violet-500/50"
                    : idx === 0
                      ? "bg-yellow-900/20 border-yellow-500/30"
                      : "bg-gray-900/50 border-gray-700"
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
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
                <span className="flex-1 font-bold text-sm truncate">
                  {p.nickname}
                  {p.id === playerId && (
                    <span className="text-violet-400 ml-1">(Tú)</span>
                  )}
                </span>
                <span className="text-blue-400 font-black text-sm shrink-0">
                  {p.dictado_total_score || 0} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
