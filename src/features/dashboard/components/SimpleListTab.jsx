import { Trash2 } from "lucide-react";

export default function SimpleListTab({
  title,
  placeholder,
  items,
  newItemName,
  setNewItemName,
  handleCreateSimple,
  handleDeleteSimple,
  collName,
  activeTab,
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          {title}
        </h2>
      </div>
      <form
        onSubmit={(e) => handleCreateSimple(e, collName, activeTab)}
        className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6 flex gap-2"
      >
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder={placeholder}
          className="flex-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          required
        />
        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700"
        >
          Agregar
        </button>
      </form>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex justify-between items-center"
          >
            <span className="font-medium text-gray-700 dark:text-gray-200">
              {item.name}
            </span>
            <button
              onClick={() => handleDeleteSimple(item.id, collName)}
              className="text-red-400 hover:text-red-600"
              title="Eliminar"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
