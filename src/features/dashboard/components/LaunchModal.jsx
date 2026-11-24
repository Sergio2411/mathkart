import { Play, Sparkles } from "lucide-react";
import {
  getActiveCalendarSeason,
  SEASONS,
} from "../../../shared/utils/seasonTheme";

export default function LaunchModal({
  showLaunchModal,
  setShowLaunchModal,
  launchConfig,
  setLaunchConfig,
  groups,
  confirmLaunch,
}) {
  if (!showLaunchModal) return null;

  const activeSeason = getActiveCalendarSeason();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-black mb-4 dark:text-white flex items-center gap-2">
          <Play className="text-violet-500" /> Iniciar Juego
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 font-medium">
          Juego:{" "}
          <span className="font-bold text-gray-900 dark:text-white">
            {launchConfig.quiz?.title}
          </span>
        </p>

        <div className="mb-4">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-400 uppercase mb-2">
            Modo de Juego
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 p-3 rounded-lg dark:bg-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            value={launchConfig.mode}
            onChange={(e) =>
              setLaunchConfig({ ...launchConfig, mode: e.target.value })
            }
          >
            <option value="RHYTHM">RHYTHM (Preguntas guiadas)</option>
            <option value="RACING">CARRERA (Al propio ritmo)</option>
            <option value="TEAM_BLASTER">
              ⚔️ TEAM BLASTER (Batalla por Equipos con Disparos)
            </option>
            <option value="BOSS">JEFE (Cada uno contra su Jefe)</option>
            <option value="BOSS_RHYTHM">
              JEFE AL RITMO (Jefe guiado por el profesor)
            </option>
            <option value="DICTADO">DICTADO (Respuesta libre)</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-400 uppercase mb-2 flex items-center justify-between">
            <span>Temática de Temporada</span>
            {activeSeason === SEASONS.CHRISTMAS && (
              <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 font-extrabold flex items-center gap-1">
                <Sparkles size={12} /> 🎄 ¡Navidad Activa!
              </span>
            )}
            {activeSeason === SEASONS.HALLOWEEN && (
              <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/30 font-extrabold flex items-center gap-1">
                <Sparkles size={12} /> ¡Halloween Activo!
              </span>
            )}
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 p-3 rounded-lg dark:bg-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
            value={launchConfig.theme || "AUTO"}
            onChange={(e) =>
              setLaunchConfig({ ...launchConfig, theme: e.target.value })
            }
          >
            <option value="AUTO">
              {activeSeason === SEASONS.CHRISTMAS
                ? "🎄 Automático (Navidad Activa)"
                : activeSeason === SEASONS.HALLOWEEN
                  ? "🎃 Automático (Halloween Activo)"
                  : "🌐 Automático por fecha"}
            </option>
            <option value="CHRISTMAS">🎄 Especial Navideño (Navidad)</option>
            <option value="HALLOWEEN">
              🎃 Especial Noche de Brujas (Halloween)
            </option>
            <option value="DEFAULT">🏎️ Clásico (Sin Temática)</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-400 uppercase mb-2">
            ¿Asignar un Grupo? (Opcional)
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 p-3 rounded-lg dark:bg-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            value={launchConfig.groupId}
            onChange={(e) =>
              setLaunchConfig({ ...launchConfig, groupId: e.target.value })
            }
          >
            <option value="">-- Sin Grupo (Ingreso Libre) --</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.students.length} estudiantes)
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Si eliges un grupo, los estudiantes seleccionarán su nombre de una
            lista en lugar de escribirlo.
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowLaunchModal(false)}
            className="px-5 py-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg dark:text-gray-300 font-bold transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmLaunch}
            className="px-5 py-2 text-white rounded-lg font-bold shadow-md transition bg-violet-600 hover:bg-violet-700"
          >
            Iniciar Sala
          </button>
        </div>
      </div>
    </div>
  );
}
