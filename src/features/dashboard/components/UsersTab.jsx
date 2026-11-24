import { Trash2, Pencil, Plus } from "lucide-react";

export default function UsersTab({
  usersList,
  loading,
  openCreateUserModal,
  openEditUserModal,
  handleDeleteUser,
}) {
  return (
    <div>
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          Usuarios del Sistema
        </h2>
        <button
          onClick={openCreateUserModal}
          className="bg-black dark:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex gap-2"
        >
          <Plus size={16} /> Agregar Usuario
        </button>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Contraseña
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Rol
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Creado
                </th>
                <th className="px-6 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {usersList.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                        {u.displayName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">
                          {u.displayName}
                        </div>
                        {u.email && (
                          <div className="text-xs text-gray-500">{u.email}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-gray-600 dark:text-gray-300">
                    {u.password || (
                      <span className="italic text-gray-400">
                        Sin contraseña
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-bold rounded-full ${
                        u.role === "SUPER_ADMIN"
                          ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300"
                          : u.role === "TEACHER"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                            : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      }`}
                    >
                      {u.role || "STUDENT"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-bold rounded-full ${
                        u.banned
                          ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                          : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      }`}
                    >
                      {u.banned ? "Bloqueado" : "Activo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {u.created_at?.seconds
                      ? new Date(
                          u.created_at.seconds * 1000,
                        ).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => openEditUserModal(u)}
                      className="text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400"
                      title="Editar"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-red-500 dark:text-red-400 hover:text-red-700"
                      title="Borrar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
