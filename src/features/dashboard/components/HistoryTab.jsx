import { Trophy, Medal, Calendar, Users, User } from "lucide-react";

export default function HistoryTab({
  user,
  studentHistory,
  historyFilter,
  setHistoryFilter,
  loading,
  navigate,
}) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-8 text-white shadow-lg mb-8">
        <h1 className="text-3xl font-black mb-2">
          ¡Hola, {user.displayName?.split(" ")[0]}!
        </h1>
        <p className="opacity-90">Aquí tienes el resumen de tus carreras.</p>
      </div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <Trophy size={20} className="text-yellow-500" /> Mis Resultados
        </h2>
        <select
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold"
          value={historyFilter}
          onChange={(e) => setHistoryFilter(e.target.value)}
        >
          <option value="ONLINE">Resultados Online</option>
          <option value="SOLO">Resultados en Solitario</option>
        </select>
      </div>
      {loading ? (
        <p className="text-center">Cargando...</p>
      ) : (
        <>
          {historyFilter === "ONLINE" ? (
            <>
              {studentHistory.filter((s) => s.mode !== "SOLO").length === 0 ? (
                <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400">
                    Sin resultados online.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {studentHistory
                    .filter((s) => s.mode !== "SOLO")
                    .map((s) => (
                      <div
                        key={s.id}
                        onClick={() => navigate(`/lobby/${s.id}`)}
                        className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition cursor-pointer flex items-center gap-4 group"
                      >
                        <div
                          className={`relative w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black shrink-0 ${
                            s.my_rank === 1
                              ? "bg-yellow-100 text-yellow-600"
                              : s.my_rank === 2
                                ? "bg-gray-100 text-gray-600"
                                : s.my_rank === 3
                                  ? "bg-orange-100 text-orange-600"
                                  : "bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-300"
                          }`}
                        >
                          {s.my_rank === 1 && (
                            <Medal size={16} className="absolute -mt-8" />
                          )}
                          {s.my_rank}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 transition">
                            {s.quiz_title}
                          </h3>
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />{" "}
                              {s.date?.seconds
                                ? new Date(
                                    s.date.seconds * 1000,
                                  ).toLocaleDateString()
                                : ""}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users size={12} /> {s.total_players} corredores
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-400 uppercase font-bold">
                            Estado
                          </div>
                          {s.my_data?.finished_at ? (
                            <span className="text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded text-sm">
                              Finalizado
                            </span>
                          ) : (
                            <span className="text-orange-500 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-900/30 px-2 py-1 rounded text-sm">
                              {Math.round(s.my_data?.progress || 0)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          ) : (
            <>
              {studentHistory.filter((s) => s.mode === "SOLO").length === 0 ? (
                <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400">
                    Sin resultados en solitario.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {studentHistory
                    .filter((s) => s.mode === "SOLO")
                    .map((s) => (
                      <div
                        key={s.id}
                        onClick={() => navigate(`/lobby/${s.id}`)}
                        className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition cursor-pointer flex items-center gap-4 group"
                      >
                        <div
                          className={`relative w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black shrink-0 ${
                            s.my_rank === 1
                              ? "bg-yellow-100 text-yellow-600"
                              : s.my_rank === 2
                                ? "bg-gray-100 text-gray-600"
                                : s.my_rank === 3
                                  ? "bg-orange-100 text-orange-600"
                                  : "bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-300"
                          }`}
                        >
                          {s.my_rank === 1 && (
                            <Medal size={16} className="absolute -mt-8" />
                          )}
                          {s.my_rank}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-green-600 transition">
                            {s.quiz_title}
                          </h3>
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />{" "}
                              {s.date?.seconds
                                ? new Date(
                                    s.date.seconds * 1000,
                                  ).toLocaleDateString()
                                : ""}
                            </span>
                            <span className="flex items-center gap-1">
                              <User size={12} /> {s.total_players} corredores
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-400 uppercase font-bold">
                            Estado
                          </div>
                          {s.my_data?.finished_at ? (
                            <span className="text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded text-sm">
                              Finalizado
                            </span>
                          ) : (
                            <span className="text-orange-500 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-900/30 px-2 py-1 rounded text-sm">
                              {Math.round(s.my_data?.progress || 0)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
