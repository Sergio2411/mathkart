import React, { useState } from "react";
import { Send, FileText, Trophy, ChevronUp, ChevronDown } from "lucide-react";
import CustomAvatar from "../../../../shared/components/CustomAvatar";

export default function ClientDictado({
  nickname,
  selectedAvatar,
  handleDictadoSubmit,
  sessionData,
  playerId,
}) {
  const [answer, setAnswer] = useState("");
  const [showRanking, setShowRanking] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    handleDictadoSubmit(answer);
  };

  // Build ranking from session players
  const playersList = Object.entries(sessionData?.players || {}).map(
    ([id, data]) => ({ id, ...data }),
  );
  const rankedPlayers = playersList.sort(
    (a, b) => (b.dictado_total_score || 0) - (a.dictado_total_score || 0),
  );
  const myRank = rankedPlayers.findIndex((p) => p.id === playerId) + 1;
  const myScore = sessionData?.players?.[playerId]?.dictado_total_score || 0;

  const me = sessionData?.players?.[playerId];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-3xl p-8 border border-gray-700 shadow-2xl flex flex-col items-center text-center">
        <div className="text-6xl mb-4 flex items-center justify-center">
          {me?.avatarConfig ? (
            <CustomAvatar config={me.avatarConfig} className="w-24 h-24" />
          ) : (
            selectedAvatar
          )}
        </div>
        <h2 className="text-2xl font-black text-white mb-2">{nickname}</h2>
        <span className="text-xs font-bold text-violet-400 uppercase tracking-widest bg-violet-900/30 px-3 py-1 rounded-full mb-4">
          Modo Dictado
        </span>

        {/* Score badge */}
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-gray-500 font-bold uppercase">
              Puesto
            </div>
            <div className="text-xl font-black text-yellow-400">#{myRank}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-gray-500 font-bold uppercase">
              Puntaje
            </div>
            <div className="text-xl font-black text-blue-400">
              {myScore} pts
            </div>
          </div>
        </div>

        <div className="w-full bg-gray-900 border border-gray-700 p-6 rounded-2xl mb-6 flex flex-col items-center gap-3">
          <FileText className="text-gray-400" size={32} />
          <p className="font-bold text-gray-300 text-sm">
            Atento a tu profesor. Escribe aquí tu respuesta cuando estés listo.
          </p>
        </div>

        <form onSubmit={onSubmit} className="w-full">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Escribe tu respuesta..."
            className="w-full bg-gray-900 text-white border-2 border-gray-600 rounded-2xl p-4 min-h-[120px] focus:outline-none focus:border-violet-500 transition resize-none font-medium mb-4"
          />
          <button
            type="submit"
            disabled={!answer.trim()}
            className="w-full bg-violet-600 disabled:bg-gray-700 hover:bg-violet-500 text-white font-black py-4 rounded-2xl transition shadow flex items-center justify-center gap-2 active:scale-95"
          >
            ENVIAR RESPUESTA <Send size={20} />
          </button>
        </form>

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
                <div className="text-xl">
                  {p.avatarConfig ? (
                    <CustomAvatar config={p.avatarConfig} className="w-8 h-8" />
                  ) : (
                    p.avatar
                  )}
                </div>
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
