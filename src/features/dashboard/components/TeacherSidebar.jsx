import {
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  Moon,
  Plus,
  Sun,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { exportAllFeedbackAsPdf } from "../../../shared/utils/feedbackPdfExport";

export default function TeacherSidebar({
  mobileSidebarOpen,
  setMobileSidebarOpen,
  sidebarOpen,
  setSidebarOpen,
  userRole,
  filterTeacherId,
  navigate,
  sidebarItems,
  activeTab,
  handleNavClick,
  user,
  theme,
  toggleTheme,
  handleLogout,
}) {
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportFeedback = async () => {
    setExportingPdf(true);
    const toastId = toast.loading("Generando PDF de comentarios...");
    try {
      await exportAllFeedbackAsPdf();
      toast.success("PDF descargado correctamente.", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Error al generar el PDF.", { id: toastId });
    } finally {
      setExportingPdf(false);
    }
  };
  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen
          bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
          flex flex-col transition-all duration-300 ease-in-out shrink-0
          ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${sidebarOpen ? "w-64" : "w-[72px]"}
        `}
      >
        {/* Sidebar Header */}
        <div
          className={`flex items-center ${
            sidebarOpen ? "justify-between" : "justify-center"
          } h-16 px-4 border-b border-gray-200 dark:border-gray-800`}
        >
          {sidebarOpen && (
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">🏎️</span>
              <span className="font-black text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 truncate">
                MathKart
              </span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-300 transition"
          >
            {sidebarOpen ? (
              <ChevronLeft size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Create Exam Button */}
        {(userRole === "TEACHER" || filterTeacherId) && (
          <div className={`px-3 pt-4 pb-2 ${!sidebarOpen && "px-2"}`}>
            <button
              onClick={() => navigate("/create")}
              className={`w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 ${
                sidebarOpen ? "px-4 py-2.5 text-sm" : "p-2.5"
              }`}
              title="Crear Examen"
            >
              <Plus size={18} />
              {sidebarOpen && "Crear Examen"}
            </button>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                className={`w-full flex items-center gap-3 rounded-xl transition-all duration-200 ${
                  sidebarOpen ? "px-3 py-2.5" : "px-0 py-2.5 justify-center"
                } ${
                  isActive
                    ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-900/50"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
              >
                <Icon
                  size={20}
                  className={`shrink-0 ${isActive ? item.color : ""}`}
                />
                {sidebarOpen && (
                  <span className="text-sm font-semibold truncate">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer - User Info */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-3">
          <div
            className={`flex items-center ${
              sidebarOpen ? "gap-3" : "justify-center"
            }`}
          >
            <img
              src={
                user.photoURL ||
                `https://ui-avatars.com/api/?name=${user.displayName}&background=6366f1&color=fff`
              }
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${user.displayName}&background=6366f1&color=fff`;
              }}
              className="h-9 w-9 rounded-full border-2 border-indigo-500/30 shrink-0"
              alt="avatar"
            />
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {user.displayName}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {userRole === "SUPER_ADMIN" ? "Super Admin" : "Profesor"}
                </p>
              </div>
            )}
            {sidebarOpen && (
              <div className="flex items-center gap-1">
                {/* Botón descargar comentarios PDF */}
                <button
                  onClick={handleExportFeedback}
                  disabled={exportingPdf}
                  className="p-1.5 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition disabled:opacity-50"
                  title="Descargar comentarios (PDF)"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                  title="Cambiar tema"
                >
                  {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </button>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  title="Cerrar sesión"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
