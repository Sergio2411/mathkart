import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Key,
  Lock,
  LogIn,
} from "lucide-react";

export default function TeacherAuthFlow({
  step,
  teacherMode,
  accessKey,
  onAccessKeyChange,
  password,
  onPasswordChange,
  name,
  onNameChange,
  validatedKeyData,
  isProcessing,
  onValidateKey,
  onTeacherLogin,
  onTeacherRegister,
  onGoogleAdminLink,
  onGoogleAdminLogin,
  onGoogleTeacherLogin,
  onGoogleTeacherRegister,
  onResetStep,
}) {
  return (
    <div className="animate-in fade-in slide-in-from-left duration-300">
      <h2 className="text-2xl font-black text-white mb-2 text-center">
        {step === 1
          ? "Acceso Docente"
          : teacherMode === "login"
            ? "Bienvenido, Docente"
            : "Activación Docente"}
      </h2>

      {/* PASO 1: Ingresar clave */}
      {step === 1 && (
        <div>
          <p className="text-gray-300 text-sm text-center mb-6">
            Ingresa tu clave de acceso para continuar
          </p>
          <form onSubmit={onValidateKey} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1">
                Clave de Acceso
              </label>
              <div className="relative">
                <Key
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  id="access-key"
                  name="access-key"
                  type="text"
                  value={accessKey}
                  onChange={(e) =>
                    onAccessKeyChange(e.target.value.toUpperCase())
                  }
                  className="w-full pl-10 pr-4 py-3 bg-black/20 border-2 border-white/10 rounded-xl focus:border-purple-500 outline-none uppercase font-mono font-bold tracking-widest transition text-white placeholder-gray-500"
                  placeholder="XXXX-XXXX"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg flex justify-center items-center gap-2"
            >
              {isProcessing ? (
                "Verificando..."
              ) : (
                <>
                  Continuar <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* PASO 2 (Login docente o admin) */}
      {step === 2 && teacherMode === "login" && (
        <div className="animate-in fade-in zoom-in duration-300">
          <div className="mb-5 bg-purple-900/30 p-3 rounded-xl border border-purple-500/30 flex items-center gap-2">
            <CheckCircle size={16} className="text-purple-400 shrink-0" />
            <p className="text-purple-300 text-sm font-semibold">
              Clave <span className="font-mono text-white">{accessKey}</span>{" "}
              reconocida
            </p>
          </div>

          {validatedKeyData?.type === "SUPER_ADMIN" ? (
            <div className="space-y-4">
              <p className="text-gray-300 text-sm text-center mb-2">
                Inicia sesión con tu cuenta de Google vinculada.
              </p>
              <button
                onClick={onGoogleAdminLogin}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-900 font-bold py-4 px-4 rounded-xl transition shadow-md"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-6 h-6"
                  alt="G"
                />
                {isProcessing ? "Conectando..." : "Ingresar con Google"}
              </button>
            </div>
          ) : (
            <form onSubmit={onTeacherLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-1">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-3 text-gray-400"
                    size={20}
                  />
                  <input
                    id="teacher-password"
                    name="teacher-password"
                    type="password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    className="w-full text-white pl-10 pr-4 py-3 bg-black/20 border-2 border-white/10 rounded-xl focus:border-purple-500 outline-none transition"
                    placeholder="Tu contraseña"
                    required
                    autoFocus
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg flex justify-center items-center gap-2"
              >
                {isProcessing ? (
                  "Ingresando..."
                ) : (
                  <>
                    <LogIn size={18} /> Ingresar
                  </>
                )}
              </button>

              <div className="relative flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-gray-400 font-semibold">
                  o también
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <button
                type="button"
                onClick={onGoogleTeacherLogin}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-900 font-bold py-3 px-4 rounded-xl transition shadow-sm"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-5 h-5"
                  alt="G"
                />
                Ingresar con Google
              </button>
            </form>
          )}

          <button
            onClick={() => onResetStep(1)}
            className="mt-5 w-full flex items-center justify-center gap-1 text-gray-400 hover:text-white text-sm transition"
          >
            <ArrowLeft size={14} /> Cambiar clave
          </button>
        </div>
      )}

      {/* PASO 2 (Registro docente o vincular admin) */}
      {step === 2 && teacherMode === "register" && (
        <div className="animate-in fade-in zoom-in duration-300">
          <div className="mb-5 bg-purple-900/30 p-3 rounded-xl border border-purple-500/30 flex items-center gap-2">
            <CheckCircle size={16} className="text-purple-400 shrink-0" />
            <p className="text-purple-300 text-sm font-semibold">
              Clave válida — Crea tu cuenta docente
            </p>
          </div>

          {validatedKeyData?.type === "SUPER_ADMIN" ? (
            <div className="space-y-4">
              <p className="text-gray-300 text-sm text-center mb-2">
                Como administrador, vincula tu cuenta con Google para mayor
                seguridad.
              </p>
              <button
                onClick={onGoogleAdminLink}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-900 font-bold py-4 px-4 rounded-xl transition shadow-md"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-6 h-6"
                  alt="G"
                />
                {isProcessing ? "Vinculando..." : "Vincular con Google"}
              </button>
            </div>
          ) : (
            <form onSubmit={onTeacherRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-1">
                  Nombre o Apodo
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-400 font-bold text-sm">
                    👤
                  </span>
                  <input
                    id="register-name"
                    name="register-name"
                    type="text"
                    value={name}
                    onChange={(e) => onNameChange(e.target.value)}
                    className="w-full text-white pl-10 pr-4 py-3 bg-black/20 border-2 border-white/10 rounded-xl focus:border-purple-500 outline-none transition"
                    required
                    autoFocus
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-1">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-3 text-gray-400"
                    size={20}
                  />
                  <input
                    id="register-password"
                    name="register-password"
                    type="password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    className="w-full text-white pl-10 pr-4 py-3 bg-black/20 border-2 border-white/10 rounded-xl focus:border-purple-500 outline-none transition"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg flex justify-center items-center gap-2"
              >
                {isProcessing ? "Registrando..." : "Crear Cuenta y Vincular"}
              </button>

              <div className="relative flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-gray-400 font-semibold">
                  o también
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <button
                type="button"
                onClick={onGoogleTeacherRegister}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-900 font-bold py-3 px-4 rounded-xl transition shadow-sm"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-5 h-5"
                  alt="G"
                />
                {isProcessing ? "Conectando..." : "Registrarse con Google"}
              </button>
            </form>
          )}

          <button
            onClick={() => onResetStep(1, true)}
            className="mt-5 w-full flex items-center justify-center gap-1 text-gray-400 hover:text-white text-sm transition"
          >
            <ArrowLeft size={14} /> Cambiar clave
          </button>
        </div>
      )}
    </div>
  );
}
