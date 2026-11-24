import { AlertTriangle, Trash2 } from "lucide-react";

export default function ErrorsTab({ errorLogs, loading, handleClearErrors }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <AlertTriangle className="text-red-500" /> Registros de Errores
        </h2>
        <button
          onClick={handleClearErrors}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex gap-2 transition"
        >
          <Trash2 size={16} /> Limpiar Todo
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : errorLogs.length === 0 ? (
        <div className="bg-green-100 text-green-800 p-4 rounded-lg font-bold border border-green-200">
          No hay errores registrados. ¡Todo funciona perfecto!
        </div>
      ) : (
        <div className="space-y-4">
          {errorLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow border-l-4 border-red-500 p-4 relative"
            >
              <div className="text-xs text-gray-400 absolute top-4 right-4">
                {log.timestamp?.seconds
                  ? new Date(log.timestamp.seconds * 1000).toLocaleString()
                  : "Reciente"}
              </div>
              <h3 className="font-black text-gray-900 dark:text-white mb-2">
                {log.message}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-mono mb-2">
                <strong>Fuente:</strong> {log.source}:{log.lineno}:{log.colno}
              </p>
              <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 p-2 rounded">
                <strong>URL:</strong> {log.url}
                <br />
                <strong>Navegador:</strong> {log.userAgent}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
