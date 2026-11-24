import { ChevronDown, Lock, LogIn, User, Users } from "lucide-react";

export default function StudentLoginForm({
  onSubmit,
  selectedGroupId,
  onGroupChange,
  loadingGroups,
  allGroups,
  selectedStudentName,
  onStudentNameChange,
  studentsInGroup,
  password,
  onPasswordChange,
  isProcessing,
  onGoogleAdminLogin,
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right duration-300">
      <h2 className="text-2xl font-black text-white mb-6 text-center">
        ¡Bienvenido!
      </h2>
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Paso 1: Elegir grupo */}
        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">
            Tu Grupo
          </label>
          <div className="relative">
            <Users className="absolute left-3 top-3 text-gray-400" size={20} />
            <select
              value={selectedGroupId}
              onChange={(e) => onGroupChange(e.target.value)}
              className="w-full text-white pl-10 pr-10 py-3 bg-slate-800 border-2 border-white/10 rounded-xl focus:border-blue-500 outline-none transition appearance-none cursor-pointer"
              required
            >
              <option className="bg-slate-800 text-white" value="">
                -- Selecciona tu grupo --
              </option>
              {loadingGroups ? (
                <option className="bg-slate-800 text-white" disabled>
                  Cargando grupos...
                </option>
              ) : (
                allGroups.map((g) => (
                  <option
                    className="bg-slate-800 text-white"
                    key={g.id}
                    value={g.id}
                  >
                    {g.name}
                  </option>
                ))
              )}
            </select>
            <ChevronDown
              className="absolute right-3 top-3 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
        </div>

        {/* Paso 2: Elegir nombre de la lista */}
        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">
            Tu Nombre
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" size={20} />
            <select
              value={selectedStudentName}
              onChange={(e) => onStudentNameChange(e.target.value)}
              className="w-full text-white pl-10 pr-10 py-3 bg-slate-800 border-2 border-white/10 rounded-xl focus:border-blue-500 outline-none transition appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              required
              disabled={!selectedGroupId}
            >
              <option className="bg-slate-800 text-white" value="">
                {selectedGroupId
                  ? "-- Selecciona tu nombre --"
                  : "-- Elige un grupo primero --"}
              </option>
              {[...studentsInGroup]
                .sort((a, b) => a.localeCompare(b))
                .map((studentName) => (
                  <option
                    className="bg-slate-800 text-white"
                    key={studentName}
                    value={studentName}
                  >
                    {studentName}
                  </option>
                ))}
            </select>
            <ChevronDown
              className="absolute right-3 top-3 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
        </div>

        {/* Paso 3: Contraseña */}
        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              id="student-password"
              name="student-password"
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              className="w-full text-white pl-10 pr-4 py-3 bg-black/20 border-2 border-white/10 rounded-xl focus:border-blue-500 outline-none transition disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Tu contraseña"
              required
              disabled={!selectedStudentName}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isProcessing || !selectedStudentName || !password}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg flex justify-center items-center gap-2"
        >
          {isProcessing ? (
            "Iniciando..."
          ) : (
            <>
              <LogIn size={18} /> Ingresar
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-white/10">
        <button
          onClick={onGoogleAdminLogin}
          disabled={isProcessing}
          className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-900 font-bold py-3 px-4 rounded-xl transition shadow-sm"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5 h-5"
            alt="G"
          />
          Acceso Admin (Google)
        </button>
      </div>
    </div>
  );
}
