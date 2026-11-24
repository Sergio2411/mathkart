export default function KeyModal({
  showKeyModal,
  setShowKeyModal,
  editingKeyOldCode,
  newKeyForm,
  setNewKeyForm,
  handleSaveKey,
}) {
  if (!showKeyModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h3 className="font-bold mb-4 dark:text-white">
          {editingKeyOldCode ? "Editar Clave" : "Nueva Clave"}
        </h3>
        <form onSubmit={handleSaveKey}>
          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Código
            </label>
            <input
              className="w-full border p-2 rounded uppercase dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="EJE: PROFE-JUAN-2026"
              value={newKeyForm.code}
              onChange={(e) =>
                setNewKeyForm({
                  ...newKeyForm,
                  code: e.target.value.toUpperCase(),
                })
              }
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Nombre Asignado (Opcional)
            </label>
            <input
              className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Prof. Juan Pérez"
              value={newKeyForm.name}
              onChange={(e) =>
                setNewKeyForm({ ...newKeyForm, name: e.target.value })
              }
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Rol
            </label>
            <select
              className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              value={newKeyForm.type}
              onChange={(e) =>
                setNewKeyForm({ ...newKeyForm, type: e.target.value })
              }
            >
              <option value="TEACHER">Profesor</option>
              <option value="SUPER_ADMIN">Admin</option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowKeyModal(false)}
              className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded dark:text-gray-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-black dark:bg-gray-700 text-white px-4 py-2 rounded font-bold hover:bg-gray-800 dark:hover:bg-gray-600"
            >
              {editingKeyOldCode ? "Guardar Cambios" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
