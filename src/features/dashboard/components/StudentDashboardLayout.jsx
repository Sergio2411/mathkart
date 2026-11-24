import { LogOut, Moon, Sun } from "lucide-react";
import RPGTab from "./RPGTab";
import AvatarTab from "./AvatarTab";
import StoreTab from "./StoreTab";
import HistoryTab from "./HistoryTab";
import PracticeTab from "./PracticeTab";

export default function StudentDashboardLayout({
  user,
  updateUserLocally,
  theme,
  toggleTheme,
  handleLogout,
  activeTab,
  setActiveTab,
  studentNavItems,
  studentHistory,
  historyFilter,
  setHistoryFilter,
  loading,
  navigate,
  searchTerm,
  setSearchTerm,
  filterCourse,
  setFilterCourse,
  filterLevel,
  setFilterLevel,
  courses,
  levels,
  filteredQuizzesList,
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-100 transition-colors duration-300 pb-20 md:pb-0">
      {/* Student Top Bar */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex justify-between h-14">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🏎️</span>
              <span className="font-black text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">
                MathKart
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-sm">
                ESTUDIANTE
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <img
                src={
                  user.photoURL ||
                  `https://ui-avatars.com/api/?name=${user.displayName}`
                }
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${user.displayName}`;
                }}
                className="h-8 w-8 rounded-full border-2 border-purple-500/50"
                alt="avatar"
              />
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Student Desktop Tabs */}
      <div className="hidden md:block bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-14 z-20">
        <div className="max-w-5xl mx-auto px-4 flex gap-1">
          {studentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
                  isActive
                    ? `border-${item.color}-500 text-${item.color}-600 dark:text-${item.color}-400 dark:border-${item.color}-400`
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === "RPG" && <RPGTab user={user} />}
        {activeTab === "AVATAR" && (
          <AvatarTab user={user} updateUserLocally={updateUserLocally} />
        )}
        {activeTab === "STORE" && (
          <StoreTab user={user} updateUserLocally={updateUserLocally} />
        )}
        {activeTab === "HISTORY" && (
          <HistoryTab
            user={user}
            studentHistory={studentHistory}
            historyFilter={historyFilter}
            setHistoryFilter={setHistoryFilter}
            loading={loading}
            navigate={navigate}
          />
        )}
        {activeTab === "PRACTICE" && (
          <PracticeTab
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterCourse={filterCourse}
            setFilterCourse={setFilterCourse}
            filterLevel={filterLevel}
            setFilterLevel={setFilterLevel}
            courses={courses}
            levels={levels}
            filteredQuizzesList={filteredQuizzesList}
            navigate={navigate}
          />
        )}
      </main>

      {/* Student Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-40 safe-bottom">
        <div className="flex justify-around items-center h-16 px-2">
          {studentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
                  isActive
                    ? "text-purple-600 dark:text-purple-400 scale-110"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span
                  className={`text-[10px] font-bold ${isActive ? "" : "font-medium"}`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <div className="w-1 h-1 rounded-full bg-purple-500 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
