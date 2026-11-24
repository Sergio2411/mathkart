import {
  Shield,
  Zap,
  Target,
  Sparkles,
  Activity,
  Coins,
  User,
} from "lucide-react";
import CustomAvatar from "../../../shared/components/CustomAvatar";

export default function RPGTab({ user }) {
  // Atributos por defecto si el usuario aún no los tiene
  const rpgStats = user.rpg_stats || {
    inteligencia: 0,
    velocidad: 0,
    precision: 0,
    suerte: 0,
    fuerza: 0,
  };

  // Calcular el nivel (Suma de stats / 10 + 1)
  const totalStats = Object.values(rpgStats).reduce((a, b) => a + b, 0);
  const playerLevel = Math.floor(totalStats / 10) + 1;
  const xpToNextLevel = 10 - (totalStats % 10);
  const xpPercentage = ((totalStats % 10) / 10) * 100;

  const statConfig = [
    {
      key: "inteligencia",
      label: "Inteligencia",
      icon: Sparkles,
      color: "text-blue-500",
      bg: "bg-blue-500",
      max: Math.max(100, rpgStats.inteligencia + 20),
    },
    {
      key: "velocidad",
      label: "Velocidad",
      icon: Zap,
      color: "text-yellow-500",
      bg: "bg-yellow-500",
      max: Math.max(100, rpgStats.velocidad + 20),
    },
    {
      key: "precision",
      label: "Precisión",
      icon: Target,
      color: "text-green-500",
      bg: "bg-green-500",
      max: Math.max(100, rpgStats.precision + 20),
    },
    {
      key: "fuerza",
      label: "Fuerza",
      icon: Shield,
      color: "text-red-500",
      bg: "bg-red-500",
      max: Math.max(100, rpgStats.fuerza + 20),
    },
    {
      key: "suerte",
      label: "Suerte",
      icon: Activity,
      color: "text-purple-500",
      bg: "bg-purple-500",
      max: Math.max(100, rpgStats.suerte + 20),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tarjeta de Perfil Principal */}
      <div className="bg-gray-900 rounded-3xl p-8 border border-gray-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"></div>

        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-purple-500 bg-gray-800 p-1 shadow-[0_0_15px_rgba(168,85,247,0.5)] flex items-center justify-center overflow-hidden">
              {user.avatarConfig ? (
                <CustomAvatar
                  config={user.avatarConfig}
                  className="w-full h-full"
                />
              ) : (
                <img
                  src={
                    user.photoURL ||
                    `https://ui-avatars.com/api/?name=${user.displayName}`
                  }
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://ui-avatars.com/api/?name=${user.displayName}`;
                  }}
                  alt="Avatar"
                  className="w-full h-full rounded-full object-cover"
                />
              )}
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-black px-4 py-1.5 rounded-full border border-purple-400 shadow-lg whitespace-nowrap flex items-center gap-2">
              NIVEL {playerLevel}
              <div className="flex items-center gap-1 bg-black/30 px-2 py-0.5 rounded-full text-yellow-300">
                <Coins size={12} /> {user.monedas || 0}
              </div>
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-black text-white italic uppercase tracking-wider mb-2">
              {user.displayName}
            </h2>
            <div className="inline-flex items-center gap-2 bg-gray-800 border border-gray-700 px-3 py-1 rounded-full text-xs font-bold text-gray-400 mb-6 uppercase tracking-widest">
              <User size={14} />
              Piloto de Carreras
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-400">
                <span>XP Total: {totalStats}</span>
                <span>
                  Faltan {xpToNextLevel} pts para Nivel {playerLevel + 1}
                </span>
              </div>
              <div className="h-3 w-full bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-1000 ease-out relative"
                  style={{ width: `${xpPercentage}%` }}
                >
                  <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Atributos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {statConfig.map((stat, idx) => {
          const Icon = stat.icon;
          const value = rpgStats[stat.key];
          const percentage = Math.min(100, (value / stat.max) * 100);

          return (
            <div
              key={idx}
              className="bg-gray-900 border border-gray-800 p-6 rounded-2xl hover:border-gray-700 transition-colors shadow-lg group"
            >
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl bg-gray-800 ${stat.color} group-hover:scale-110 transition-transform`}
                  >
                    <Icon size={20} />
                  </div>
                  <span className="font-bold text-gray-300 uppercase tracking-wider text-sm">
                    {stat.label}
                  </span>
                </div>
                <span className={`text-2xl font-black ${stat.color}`}>
                  {value}
                </span>
              </div>

              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${stat.bg} transition-all duration-1000 ease-out`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
