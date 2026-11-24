import { Trash2, Pencil, Plus } from "lucide-react";

export default function KeysTab({
  keys,
  loading,
  openCreateKeyModal,
  openEditKeyModal,
  handleDeleteKey,
}) {
  return (
    <div>
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          Claves de Acceso
        </h2>
        <button
          onClick={openCreateKeyModal}
          className="bg-black dark:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex gap-2"
        >
          <Plus size={16} /> Nueva Clave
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
                  Clave
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Asignado a
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Correo
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Rol
                </th>
                <th className="px-6 py-3 text-left text-xs uppercase text-gray-700 dark:text-gray-300">
                  Estado
                </th>
                <th className="px-6 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {keys.map((k) => (
                <tr
                  key={k.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4 font-mono text-blue-600 dark:text-blue-400 font-bold">
                    {k.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {k.assigned_name || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {k.used_email || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                    {k.type}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 text-xs rounded-full ${
                        k.status === "AVAILABLE"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {k.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => openEditKeyModal(k)}
                      className="text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    {k.type !== "SUPER_ADMIN" && (
                      <button
                        onClick={() => handleDeleteKey(k)}
                        className="text-red-500 dark:text-red-400 hover:text-red-700"
                        title="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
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
