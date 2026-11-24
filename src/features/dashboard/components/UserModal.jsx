export default function UserModal({
  showUserModal,
  setShowUserModal,
  editingUserId,
  userForm,
  setUserForm,
  handleSaveUser,
}) {
  if (!showUserModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h3 className="font-bold mb-4 dark:text-white">
          {editingUserId ? "Editar Usuario" : "Nuevo Usuario"}
        </h3>
        <form onSubmit={handleSaveUser}>
          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Nombre o Apodo
            </label>
            <input
              className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Juanito123"
              value={userForm.displayName}
              onChange={(e) =>
                setUserForm({ ...userForm, displayName: e.target.value })
              }
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Contraseña
            </label>
            <input
              className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={editingUserId ? "Mantener igual" : "Requerido"}
              type="text"
              value={userForm.password}
              onChange={(e) =>
                setUserForm({ ...userForm, password: e.target.value })
              }
              required={!editingUserId}
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-400 uppercase mb-1">
              Rol
            </label>
            <select
              className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              value={userForm.role}
              onChange={(e) =>
                setUserForm({ ...userForm, role: e.target.value })
              }
            >
              <option value="STUDENT">Estudiante</option>
              <option value="TEACHER">Profesor</option>
              <option value="SUPER_ADMIN">Admin</option>
            </select>
          </div>

          <div className="mb-6 flex items-center gap-2">
            <input
              type="checkbox"
              id="bannedCheckbox"
              checked={userForm.banned}
              onChange={(e) =>
                setUserForm({ ...userForm, banned: e.target.checked })
              }
              className="w-4 h-4 text-red-600 rounded focus:ring-red-500 border-gray-300 dark:border-gray-600"
            />
            <label
              htmlFor="bannedCheckbox"
              className="text-sm font-bold text-red-600 dark:text-red-400 cursor-pointer"
            >
              Bloquear acceso a este usuario
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUserModal(false)}
              className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded dark:text-gray-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded font-bold hover:bg-indigo-700"
            >
              {editingUserId ? "Guardar Cambios" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
