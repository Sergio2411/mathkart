import { Play, FileText, Search, Users, X } from "lucide-react";

export default function PracticeTab({
  searchTerm,
  setSearchTerm,
  filterCourse,
  setFilterCourse,
  filterLevel,
  setFilterLevel,
  courses,
  levels,
  filteredQuizzesList,
  navigate,
}) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            Práctica Solitario
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              id="practice-search"
              name="practice-search"
              type="text"
              placeholder="Buscar por título..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex w-full md:w-auto gap-2">
            <select
              id="practice-filter-course"
              name="practice-filter-course"
              className="flex-1 md:w-48 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
            >
              <option value="">Todos los Cursos</option>
              {courses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              id="practice-filter-level"
              name="practice-filter-level"
              className="flex-1 md:w-48 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
            >
              <option value="">Todos los Niveles</option>
              {levels.map((l) => (
                <option key={l.id} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
            {(searchTerm || filterCourse || filterLevel) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterCourse("");
                  setFilterLevel("");
                }}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                title="Limpiar filtros"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredQuizzesList.map((quiz) => (
          <div
            key={quiz.id}
            className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="min-w-0 flex-1">
                <h3
                  className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition truncate"
                  title={quiz.title}
                >
                  {quiz.title}
                </h3>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400 font-bold">
                  <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {quiz.course || "General"}
                  </span>
                  <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {quiz.level || "Básico"}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText size={14} /> {quiz.questions?.length || 0}{" "}
                    Preguntas
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} /> Autor: {quiz.teacher_name}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => navigate(`/solo-game/${quiz.id}/Easy`)}
                className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-800/50"
              >
                <Play size={18} fill="currentColor" /> Jugar Fácil
              </button>
              <button
                onClick={() => navigate(`/solo-game/${quiz.id}/Normal`)}
                className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-800/50"
              >
                <Play size={18} fill="currentColor" /> Jugar Normal
              </button>
              <button
                onClick={() => navigate(`/solo-game/${quiz.id}/Hard`)}
                className="flex-1 bg-orange-100 hover:bg-orange-200 text-orange-700 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition dark:bg-orange-900/30 dark:text-orange-400 dark:hover:bg-orange-800/50"
              >
                <Play size={18} fill="currentColor" /> Jugar Difícil
              </button>
            </div>
          </div>
        ))}
        {filteredQuizzesList.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
            <Search
              size={48}
              className="mx-auto text-gray-300 dark:text-gray-600 mb-4"
            />
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              No se encontraron exámenes para practicar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
