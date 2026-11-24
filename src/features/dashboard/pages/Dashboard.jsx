import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { useTheme } from "../../../shared/context/ThemeContext";
import { useDashboardData } from "../hooks/useDashboardData";
import { useDashboardActions } from "../hooks/useDashboardActions";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart,
  Book,
  FileText,
  Key,
  LogOut,
  Menu,
  Moon,
  Palette,
  Play,
  Sun,
  Trophy,
  User,
  UserCog,
  Users,
  Wrench,
} from "lucide-react";

import ErrorsTab from "../components/ErrorsTab";
import ExamsTab from "../components/ExamsTab";
import GroupsTab from "../components/GroupsTab";
import KeysTab from "../components/KeysTab";
import SimpleListTab from "../components/SimpleListTab";
import TeachersTab from "../components/TeachersTab";
import UsersTab from "../components/UsersTab";
import RoomsHistoryTab from "../components/RoomsHistoryTab";
import StudentDashboardLayout from "../components/StudentDashboardLayout";
import TeacherSidebar from "../components/TeacherSidebar";
import DashboardModals from "../components/DashboardModals";

export default function Dashboard() {
  const { user, userRole, updateUserLocally } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(
    userRole === "STUDENT" ? "RPG" : "EXAMS",
  );
  const [filterTeacherId, setFilterTeacherId] = useState(null);
  const [filterTeacherName, setFilterTeacherName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const dataContext = useDashboardData(
    user,
    userRole,
    activeTab,
    filterTeacherId,
  );
  const dataCtxCombined = {
    ...dataContext,
    activeTab,
    setActiveTab,
    filterTeacherId,
    setFilterTeacherId,
    filterTeacherName,
    setFilterTeacherName,
  };

  const {
    loading,
    quizzes,
    sessions,
    teachers,
    keys,
    courses,
    levels,
    groups,
    errorLogs,
    usersList,
    studentHistory,
  } = dataContext;

  const {
    searchTerm,
    setSearchTerm,
    filterCourse,
    setFilterCourse,
    filterLevel,
    setFilterLevel,
    historyFilter,
    setHistoryFilter,
    showLaunchModal,
    setShowLaunchModal,
    launchConfig,
    setLaunchConfig,
    newGroupName,
    setNewGroupName,
    newGroupCsv,
    setNewGroupCsv,
    showUserModal,
    setShowUserModal,
    editingUserId,
    userForm,
    setUserForm,
    showKeyModal,
    setShowKeyModal,
    editingKeyOldCode,
    newKeyForm,
    setNewKeyForm,
    newItemName,
    setNewItemName,
    handleLogout,
    enterTeacherProfile,
    exitTeacherProfile,
    openLaunchModal,
    confirmLaunch,
    handleSaveGroup,
    loadGroupDemo,
    handleDeleteGroup,
    handleUpdateGroupName,
    handleUpdateGroupStudents,
    handleClearErrors,
    handleDeleteQuiz,
    handleDuplicateQuiz,
    handleCreateSimple,
    handleDeleteSimple,
    openCreateUserModal,
    openEditUserModal,
    handleSaveUser,
    handleDeleteUser,
    openCreateKeyModal,
    openEditKeyModal,
    handleSaveKey,
    handleDeleteKey,
    getFilteredQuizzes,
  } = useDashboardActions(dataCtxCombined);

  const getWinnerName = (playersObj) => {
    if (!playersObj) return "-";
    const list = Object.values(playersObj);
    if (list.length === 0) return "-";
    list.sort((a, b) => {
      if (a.finished_at && b.finished_at)
        return new Date(a.finished_at) - new Date(b.finished_at);
      return -1;
    });
    const winner = list.find((p) => p.finished_at);
    return winner ? `${winner.avatar} ${winner.nickname}` : "Sin finalistas";
  };

  const filteredQuizzesList = getFilteredQuizzes(quizzes);

  // ─── Sidebar items para Teacher/Admin ────────────────────────────
  const getTeacherSidebarItems = () => {
    const items = [];
    if (userRole === "TEACHER" || filterTeacherId) {
      items.push(
        {
          id: "EXAMS",
          label: "Mis Exámenes",
          icon: FileText,
          color: "text-blue-400",
        },
        {
          id: "GROUPS",
          label: "Mis Grupos",
          icon: Users,
          color: "text-emerald-400",
        },
        {
          id: "RANKINGS",
          label: "Historial",
          icon: Trophy,
          color: "text-yellow-400",
        },
      );
    }
    if (userRole === "SUPER_ADMIN" && !filterTeacherId) {
      items.push(
        {
          id: "TEACHERS",
          label: "Docentes",
          icon: Users,
          color: "text-blue-400",
        },
        {
          id: "USERS",
          label: "Usuarios",
          icon: UserCog,
          color: "text-cyan-400",
        },
        { id: "KEYS", label: "Claves", icon: Key, color: "text-amber-400" },
        {
          id: "ERRORS",
          label: "Errores",
          icon: AlertTriangle,
          color: "text-red-400",
        },
        {
          id: "COURSES",
          label: "Cursos",
          icon: Book,
          color: "text-indigo-400",
        },
        {
          id: "LEVELS",
          label: "Niveles",
          icon: BarChart,
          color: "text-purple-400",
        },
      );
    }
    return items;
  };

  // ─── Student bottom navigation items ─────────────────────────────
  const studentNavItems = [
    { id: "RPG", label: "Perfil", icon: User, color: "purple" },
    { id: "AVATAR", label: "Avatar", icon: Palette, color: "pink" },
    { id: "STORE", label: "Taller", icon: Wrench, color: "yellow" },
    { id: "HISTORY", label: "Historial", icon: Trophy, color: "green" },
    { id: "PRACTICE", label: "Práctica", icon: Play, color: "blue" },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  };

  const modalsProps = {
    showKeyModal,
    setShowKeyModal,
    editingKeyOldCode,
    newKeyForm,
    setNewKeyForm,
    handleSaveKey,
    showUserModal,
    setShowUserModal,
    editingUserId,
    userForm,
    setUserForm,
    handleSaveUser,
    showLaunchModal,
    setShowLaunchModal,
    launchConfig,
    setLaunchConfig,
    groups,
    confirmLaunch,
  };

  // ═══════════════════════════════════════════════════════════
  // STUDENT LAYOUT
  // ═══════════════════════════════════════════════════════════
  if (userRole === "STUDENT") {
    return (
      <>
        <StudentDashboardLayout
          user={user}
          updateUserLocally={updateUserLocally}
          theme={theme}
          toggleTheme={toggleTheme}
          handleLogout={handleLogout}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          studentNavItems={studentNavItems}
          studentHistory={studentHistory}
          historyFilter={historyFilter}
          setHistoryFilter={setHistoryFilter}
          loading={loading}
          navigate={navigate}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterCourse={filterCourse}
          setFilterCourse={setFilterCourse}
          filterLevel={filterLevel}
          setFilterLevel={setFilterLevel}
          courses={courses}
          levels={levels}
          filteredQuizzesList={filteredQuizzesList}
        />
        <DashboardModals {...modalsProps} />
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // TEACHER / ADMIN LAYOUT (Sidebar)
  // ═══════════════════════════════════════════════════════════
  const sidebarItems = getTeacherSidebarItems();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 font-sans text-gray-800 dark:text-gray-100 transition-colors duration-300 flex">
      <TeacherSidebar
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        userRole={userRole}
        filterTeacherId={filterTeacherId}
        navigate={navigate}
        sidebarItems={sidebarItems}
        activeTab={activeTab}
        handleNavClick={handleNavClick}
        user={user}
        theme={theme}
        toggleTheme={toggleTheme}
        handleLogout={handleLogout}
      />

      {/* ─── Main Content Area ─── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-20 h-16 flex items-center px-4 lg:px-6 gap-4">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
          >
            <Menu size={20} />
          </button>

          <span
            className={`hidden sm:inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              userRole === "SUPER_ADMIN"
                ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-sm"
                : "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm"
            }`}
          >
            {userRole === "SUPER_ADMIN" ? "Super Admin" : "Profesor"}
          </span>

          <div className="flex-1" />

          {/* Mobile only: Logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <span className="text-xl">🏎️</span>
            <span className="font-black text-base tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
              MathKart
            </span>
          </div>

          <div className="flex-1 lg:hidden" />

          {/* User info desktop */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {user.displayName}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {user.email}
              </p>
            </div>
          </div>

          {/* Mobile theme/logout */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {/* Auditing Banner */}
            {filterTeacherId && (
              <div className="mb-6 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full text-blue-600 dark:text-blue-300">
                    <Users size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-blue-500 dark:text-blue-300 font-bold uppercase">
                      Auditando a:
                    </p>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {filterTeacherName || "Docente"}
                    </h2>
                  </div>
                </div>
                <button
                  onClick={exitTeacherProfile}
                  className="flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:text-gray-900 hover:bg-white dark:hover:bg-gray-700 px-4 py-2 rounded-lg transition shadow-sm border border-transparent hover:border-gray-200"
                >
                  <ArrowLeft size={16} /> Volver al Directorio
                </button>
              </div>
            )}

            {/* Tab Content */}
            {activeTab === "EXAMS" && (
              <ExamsTab
                quizzes={quizzes}
                loading={loading}
                userRole={userRole}
                filterTeacherId={filterTeacherId}
                filterTeacherName={filterTeacherName}
                exitTeacherProfile={exitTeacherProfile}
                courses={courses}
                levels={levels}
                openLaunchModal={openLaunchModal}
                handleDuplicateQuiz={handleDuplicateQuiz}
                handleDeleteQuiz={handleDeleteQuiz}
              />
            )}

            {activeTab === "GROUPS" && (
              <GroupsTab
                groups={groups}
                loading={loading}
                handleSaveGroup={handleSaveGroup}
                newGroupName={newGroupName}
                setNewGroupName={setNewGroupName}
                newGroupCsv={newGroupCsv}
                setNewGroupCsv={setNewGroupCsv}
                loadGroupDemo={loadGroupDemo}
                handleDeleteGroup={handleDeleteGroup}
                handleUpdateGroupName={handleUpdateGroupName}
                handleUpdateGroupStudents={handleUpdateGroupStudents}
              />
            )}

            {activeTab === "RANKINGS" && (
              <RoomsHistoryTab
                sessions={sessions}
                loading={loading}
                userRole={userRole}
                navigate={navigate}
                getWinnerName={getWinnerName}
              />
            )}

            {activeTab === "TEACHERS" && (
              <TeachersTab
                teachers={teachers}
                loading={loading}
                enterTeacherProfile={enterTeacherProfile}
              />
            )}

            {activeTab === "USERS" && (
              <UsersTab
                usersList={usersList}
                loading={loading}
                openCreateUserModal={openCreateUserModal}
                openEditUserModal={openEditUserModal}
                handleDeleteUser={handleDeleteUser}
              />
            )}

            {activeTab === "KEYS" && (
              <KeysTab
                keys={keys}
                loading={loading}
                openCreateKeyModal={openCreateKeyModal}
                openEditKeyModal={openEditKeyModal}
                handleDeleteKey={handleDeleteKey}
              />
            )}

            {activeTab === "ERRORS" && (
              <ErrorsTab
                errorLogs={errorLogs}
                loading={loading}
                handleClearErrors={handleClearErrors}
              />
            )}

            {activeTab === "COURSES" && (
              <SimpleListTab
                title="Gestión de Cursos"
                placeholder="Ej: Álgebra, RM..."
                items={courses}
                newItemName={newItemName}
                setNewItemName={setNewItemName}
                handleCreateSimple={handleCreateSimple}
                handleDeleteSimple={handleDeleteSimple}
                collName="courses"
                activeTab="COURSES"
              />
            )}

            {activeTab === "LEVELS" && (
              <SimpleListTab
                title="Gestión de Niveles"
                placeholder="Ej: Primaria A1, Secundaria..."
                items={levels}
                newItemName={newItemName}
                setNewItemName={setNewItemName}
                handleCreateSimple={handleCreateSimple}
                handleDeleteSimple={handleDeleteSimple}
                collName="levels"
                activeTab="LEVELS"
              />
            )}
          </div>
        </main>
      </div>

      <DashboardModals {...modalsProps} />
    </div>
  );
}
