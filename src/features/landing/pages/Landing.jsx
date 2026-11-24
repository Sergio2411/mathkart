import { useState } from "react";
import { Home, LogIn, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { toast } from "sonner";

export default function Landing() {
  const [pin, setPin] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleJoin = (e) => {
    e.preventDefault();
    if (pin.length < 5) return toast.warning("El PIN parece muy corto.");
    // Redirigir a la sala de juego del estudiante
    navigate(`/game/${pin}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-700 flex flex-col font-sans text-white relative">
      {/* Header / Navbar */}
      <nav className="w-full p-4 flex justify-end items-center absolute top-0 z-10 gap-3">
        {user ? (
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-full font-bold transition text-sm shadow-sm"
          >
            <Home size={16} /> Ir al Dashboard
          </button>
        ) : (
          <>
            <button
              onClick={() => navigate("/login?tab=login")}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2 rounded-full font-bold transition text-sm"
            >
              <LogIn size={16} /> Iniciar Sesión
            </button>
          </>
        )}
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 mt-16">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl text-center">
          {/* Logo Animado */}
          <div className="mb-8">
            <div className="text-6xl mb-2 animate-bounce">🏎️</div>
            <h1 className="text-4xl font-black tracking-tighter italic">
              MathKart
            </h1>
            <p className="text-purple-200 text-sm">
              La carrera del conocimiento
            </p>
          </div>

          {/* Formulario PIN */}
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <input
                id="session-pin"
                name="session-pin"
                type="text"
                inputMode="numeric"
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Ingresa el PIN"
                className="w-full bg-white text-gray-900 text-center text-3xl font-bold py-4 rounded-xl border-4 border-transparent focus:border-yellow-400 outline-none placeholder:text-gray-300 tracking-widest"
                autoComplete="off"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-yellow-900 text-xl font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition flex items-center justify-center gap-2"
            >
              <Play fill="currentColor" />
              ENTRAR
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10">
            <a
              href="/login"
              className="text-xs text-purple-200 hover:text-white underline opacity-60 hover:opacity-100 transition"
            >
              Acceso Docente / Administrador
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
