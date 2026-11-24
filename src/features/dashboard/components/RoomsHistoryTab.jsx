import { Trophy } from "lucide-react";

export default function RoomsHistoryTab({
  sessions,
  loading,
  userRole,
  navigate,
  getWinnerName,
}) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
        <Trophy className="text-yellow-500" /> Historial de Salas
      </h2>
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">
                  Examen
                </th>
                {userRole === "SUPER_ADMIN" && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Host
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">
                  Ganador
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {sessions.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="p-4 text-center dark:text-gray-400"
                  >
                    Sin historial.
                  </td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {new Date(
                        s.created_at?.seconds * 1000,
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">
                      {s.quiz_title}
                    </td>
                    {userRole === "SUPER_ADMIN" && (
                      <td className="px-6 py-4 text-sm text-blue-600 dark:text-blue-400">
                        {s.host_name || "Desconocido"}
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm">
                      {s.status === "FINISHED" && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-bold dark:bg-gray-700 dark:text-gray-300">
                          FINALIZADA
                        </span>
                      )}
                      {s.status === "RACING" && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold dark:bg-green-900/40 dark:text-green-400 animate-pulse">
                          EN CURSO
                        </span>
                      )}
                      {s.status === "LOBBY" && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold dark:bg-blue-900/40 dark:text-blue-400">
                          EN ESPERA
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400 font-medium">
                      {s.status === "FINISHED" ? getWinnerName(s.players) : "-"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {s.status === "FINISHED" ? (
                        <button
                          onClick={() => navigate(`/lobby/${s.id}`)}
                          className="text-blue-600 dark:text-blue-400 hover:underline text-sm font-bold"
                        >
                          Ver Podium
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/lobby/${s.id}`)}
                          className="text-green-600 dark:text-green-400 hover:underline text-sm font-bold border border-green-600 dark:border-green-400 px-3 py-1 rounded-lg"
                        >
                          Reconectar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
