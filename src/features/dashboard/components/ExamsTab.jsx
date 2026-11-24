import {
  ArrowLeft,
  Brain,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit,
  FileText,
  Play,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ExamsTab({
  quizzes,
  loading,
  userRole,
  filterTeacherId,
  filterTeacherName,
  exitTeacherProfile,
  courses,
  levels,
  openLaunchModal,
  handleDuplicateQuiz,
  handleDeleteQuiz,
}) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [practiceMenuOpen, setPracticeMenuOpen] = useState(null);
  const ITEMS_PER_PAGE = 10;

  const togglePracticeMenu = (quizId) => {
    if (practiceMenuOpen === quizId) setPracticeMenuOpen(null);
    else setPracticeMenuOpen(quizId);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCourseChange = (e) => {
    setFilterCourse(e.target.value);
    setCurrentPage(1);
  };

  const handleLevelChange = (e) => {
    setFilterLevel(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCourse("");
    setFilterLevel("");
    setCurrentPage(1);
  };

  const filteredQuizzesList = quizzes.filter((q) => {
    const matchesSearch = q.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourse ? q.course === filterCourse : true;
    const matchesLevel = filterLevel ? q.level === filterLevel : true;
    return matchesSearch && matchesCourse && matchesLevel;
  });

  const totalPages = Math.ceil(filteredQuizzesList.length / ITEMS_PER_PAGE);
  const currentQuizzes = filteredQuizzesList.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        {filterTeacherId ? (
          <div className="flex items-center gap-4">
            <button
              onClick={exitTeacherProfile}
              className="bg-gray-200 dark:bg-gray-700 p-2 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              title="Volver a Profesores"
            >
              <ArrowLeft
                size={20}
                className="text-gray-700 dark:text-gray-300"
              />
            </button>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <FileText className="text-blue-500" /> Exámenes de{" "}
              {filterTeacherName}
            </h2>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <FileText className="text-blue-500" /> Mis Exámenes
            </h2>
            {userRole !== "SUPER_ADMIN" && (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate("/create")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition active:scale-95 flex items-center gap-2"
                  title="Crear un nuevo examen"
                >
                  <Plus size={18} /> Crear Examen
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mb-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              id="exams-search"
              name="exams-search"
              type="text"
              placeholder="Buscar por título..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex w-full md:w-auto gap-2">
            <select
              id="exams-filter-course"
              name="exams-filter-course"
              className="flex-1 md:w-48 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={filterCourse}
              onChange={handleCourseChange}
            >
              <option value="">Todos los Cursos</option>
              {courses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              id="exams-filter-level"
              name="exams-filter-level"
              className="flex-1 md:w-48 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={filterLevel}
              onChange={handleLevelChange}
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
                onClick={clearFilters}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                title="Limpiar filtros"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-10 dark:text-gray-400">Cargando...</p>
      ) : filteredQuizzesList.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
          <FileText size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-400">
            {quizzes.length === 0
              ? "Aún no tienes exámenes."
              : "No se encontraron exámenes con estos filtros."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3">
            {currentQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition group flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {quiz.course && (
                      <span className="text-[10px] uppercase font-bold bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">
                        {quiz.course}
                      </span>
                    )}
                    {quiz.level && (
                      <span className="text-[10px] uppercase font-bold bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                        {quiz.level}
                      </span>
                    )}
                  </div>
                  <h3
                    className="font-bold text-gray-900 dark:text-white truncate text-lg"
                    title={quiz.title}
                  >
                    {quiz.title}
                  </h3>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 gap-4 mt-1">
                    <span>{quiz.questions?.length || 0} preguntas</span>
                    {(userRole === "SUPER_ADMIN" || filterTeacherId) && (
                      <span className="flex items-center gap-1">
                        <Users size={14} /> {quiz.teacher_name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 relative mt-2 md:mt-0 justify-end w-full md:w-auto border-t md:border-t-0 border-gray-100 dark:border-gray-700 pt-3 md:pt-0">
                  {userRole !== "SUPER_ADMIN" ? (
                    <>
                      <button
                        onClick={() => openLaunchModal(quiz)}
                        className="p-2 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 hover:bg-violet-200 dark:hover:bg-violet-900/50 rounded-lg transition"
                        title="Iniciar Juego"
                      >
                        <Play size={20} fill="currentColor" />
                      </button>

                      <div className="relative">
                        <button
                          onClick={() => togglePracticeMenu(quiz.id)}
                          className={`p-2 rounded-lg transition ${practiceMenuOpen === quiz.id ? "bg-blue-200 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50"}`}
                          title="Práctica Individual"
                        >
                          <Brain size={20} />
                        </button>
                        {practiceMenuOpen === quiz.id && (
                          <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-lg p-2 flex flex-col gap-1 z-10 w-32">
                            <span className="text-[10px] font-bold text-gray-400 uppercase px-2 mb-1">
                              Dificultad
                            </span>
                            <button
                              onClick={() =>
                                navigate(`/solo-game/${quiz.id}/Easy`)
                              }
                              className="text-left px-2 py-1.5 text-sm hover:bg-blue-50 dark:hover:bg-gray-700 rounded text-blue-600 dark:text-blue-400 font-medium"
                            >
                              Fácil
                            </button>
                            <button
                              onClick={() =>
                                navigate(`/solo-game/${quiz.id}/Normal`)
                              }
                              className="text-left px-2 py-1.5 text-sm hover:bg-green-50 dark:hover:bg-gray-700 rounded text-green-600 dark:text-green-400 font-medium"
                            >
                              Normal
                            </button>
                            <button
                              onClick={() =>
                                navigate(`/solo-game/${quiz.id}/Hard`)
                              }
                              className="text-left px-2 py-1.5 text-sm hover:bg-orange-50 dark:hover:bg-gray-700 rounded text-orange-600 dark:text-orange-400 font-medium"
                            >
                              Difícil
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1 hidden md:block"></div>

                      <button
                        onClick={() => navigate(`/edit/${quiz.id}`)}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDuplicateQuiz(quiz)}
                        className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                        title="Duplicar"
                      >
                        <Copy size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                        title="Borrar"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  ) : (
                    <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 px-3 py-1 rounded-full font-medium">
                      Solo Lectura
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-4 mb-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
