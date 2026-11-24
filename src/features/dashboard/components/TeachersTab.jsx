import { Eye } from "lucide-react";

export default function TeachersTab({
  teachers,
  loading,
  enterTeacherProfile,
}) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6">
        Directorio de Docentes
      </h2>
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachers.map((t) => (
            <div
              key={t.id || t.uid}
              className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition"
            >
              <img
                src={
                  t.photoURL ||
                  `https://ui-avatars.com/api/?name=${t.displayName}`
                }
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${t.displayName}`;
                }}
                className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700"
                alt={t.displayName}
                loading="lazy"
              />
              <div className="flex-1 overflow-hidden overflow-x-auto">
                <h3 className="font-bold text-gray-900 dark:text-white truncate">
                  {t.displayName}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {t.email}
                </p>
                <p className="text-[10px] bg-gray-100 dark:bg-gray-700 inline-block px-1 rounded mt-1 text-gray-600 dark:text-gray-300">
                  ID: {(t.id || t.uid)?.slice(0, 5)}...
                </p>
              </div>
              <button
                onClick={() =>
                  enterTeacherProfile(t.id || t.uid, t.displayName)
                }
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg dark:hover:bg-blue-900/20"
                title="Ver Exámenes"
              >
                <Eye size={20} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
