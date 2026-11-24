import { useState } from "react";
import {
  Zap,
  Shield,
  Navigation,
  Settings,
  Wind,
  Scissors,
  Crosshair,
  Flame,
  Sparkles,
  Coins,
} from "lucide-react";
import KartRenderer from "../../../shared/components/KartRenderer";
import { doc } from "firebase/firestore";
import { db } from "../../../shared/config/firebase";
import { safeUpdateDoc } from "../../../shared/utils/firebaseUtils";
import { toast } from "sonner";

export default function StoreTab({ user, updateUserLocally }) {
  const [loading, setLoading] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const monedas = user.monedas || 0;

  const inventory = user.inventory || [];
  const equipped_pieces = user.equipped_pieces || {
    motor: null,
    llantas: null,
    turbo: null,
    chasis: null,
  };

  const storeItems = [
    // MOTOR
    {
      id: "motor_zafiro",
      category: "motor",
      title: "Fuego Zafiro",
      description: "Fuego de escape azul intenso.",
      icon: Settings,
      color: "text-blue-400",
      bg: "bg-blue-500",
      price: 100,
    },
    {
      id: "motor_rosa",
      category: "motor",
      title: "Fuego Rosa",
      description: "Fuego de escape rosa chicle vibrante.",
      icon: Settings,
      color: "text-pink-400",
      bg: "bg-pink-500",
      price: 120,
    },
    {
      id: "motor_infernal",
      category: "motor",
      title: "Fuego Infernal",
      description: "Llamarada gigante naranja y roja.",
      icon: Settings,
      color: "text-red-500",
      bg: "bg-red-600",
      price: 200,
    },

    // LLANTAS
    {
      id: "llantas_esmeralda",
      category: "llantas",
      title: "Aros Esmeralda",
      description: "Llantas con luces verdes brillantes.",
      icon: Navigation,
      color: "text-emerald-400",
      bg: "bg-emerald-500",
      price: 80,
    },
    {
      id: "llantas_neon",
      category: "llantas",
      title: "Aros Neón",
      description: "Rines azules futuristas.",
      icon: Navigation,
      color: "text-cyan-400",
      bg: "bg-cyan-500",
      price: 110,
    },
    {
      id: "llantas_rubi",
      category: "llantas",
      title: "Aros Rubí",
      description: "Rines rojos oscuros con luz intensa.",
      icon: Navigation,
      color: "text-rose-500",
      bg: "bg-rose-600",
      price: 150,
    },

    // TURBO
    {
      id: "turbo_agil",
      category: "turbo",
      title: "Salto Ágil",
      description: "Salto rápido y ligero al acertar.",
      icon: Zap,
      color: "text-yellow-400",
      bg: "bg-yellow-500",
      price: 100,
    },
    {
      id: "turbo_acrobata",
      category: "turbo",
      title: "Salto Acrobático",
      description: "Salto con mayor altura y rebote.",
      icon: Zap,
      color: "text-orange-400",
      bg: "bg-orange-500",
      price: 140,
    },
    {
      id: "turbo_extremo",
      category: "turbo",
      title: "Salto Extremo",
      description: "Salto gigantesco con giro en el aire.",
      icon: Zap,
      color: "text-purple-400",
      bg: "bg-purple-500",
      price: 250,
    },

    // CHASIS
    {
      id: "chasis_zafiro",
      category: "chasis",
      title: "Aura Zafiro",
      description: "Cuerpo del auto cubierto en neón azul.",
      icon: Shield,
      color: "text-blue-400",
      bg: "bg-blue-500",
      price: 150,
    },
    {
      id: "chasis_amatista",
      category: "chasis",
      title: "Aura Amatista",
      description: "Brillo intenso color púrpura místico.",
      icon: Shield,
      color: "text-purple-400",
      bg: "bg-purple-500",
      price: 180,
    },
    {
      id: "chasis_dorada",
      category: "chasis",
      title: "Aura Dorada",
      description: "El aura VIP definitiva, color oro puro.",
      icon: Shield,
      color: "text-yellow-500",
      bg: "bg-yellow-600",
      price: 300,
    },

    // ALERÓN (Alas)
    {
      id: "alas_angel",
      category: "aleron",
      title: "Alas de Ángel",
      description: "Alas celestiales a los lados del kart.",
      icon: Wind,
      color: "text-white",
      bg: "bg-gray-400",
      price: 150,
    },
    {
      id: "aleron_carbono",
      category: "aleron",
      title: "Alerón de Carbono",
      description: "Alerón aerodinámico deportivo oscuro.",
      icon: Wind,
      color: "text-gray-900",
      bg: "bg-gray-800",
      price: 100,
    },
    {
      id: "alas_murcielago",
      category: "aleron",
      title: "Alas de Murciélago",
      description: "Alas oscuras y vampíricas.",
      icon: Crosshair,
      color: "text-purple-900",
      bg: "bg-purple-900",
      price: 150,
    },

    // PARACHOQUES (Puntas)
    {
      id: "puntas_acero",
      category: "parachoques",
      title: "Puntas de Acero",
      description: "Pinchos afilados al frente del kart.",
      icon: Scissors,
      color: "text-gray-400",
      bg: "bg-gray-500",
      price: 120,
    },
    {
      id: "puntas_neon",
      category: "parachoques",
      title: "Puntas de Neón",
      description: "Pinchos de energía brillante.",
      icon: Scissors,
      color: "text-cyan-400",
      bg: "bg-cyan-500",
      price: 180,
    },
    {
      id: "taladro",
      category: "parachoques",
      title: "Taladro Perforador",
      description: "Un taladro giratorio frontal demoledor.",
      icon: Crosshair,
      color: "text-yellow-600",
      bg: "bg-yellow-700",
      price: 200,
    },

    // EFECTO (Animaciones)
    {
      id: "efecto_rayos",
      category: "efecto",
      title: "Aura Eléctrica",
      description: "Rayos y chispas de alto voltaje constantes.",
      icon: Zap,
      color: "text-yellow-300",
      bg: "bg-yellow-400",
      price: 300,
    },
    {
      id: "efecto_fuego",
      category: "efecto",
      title: "Llantas en Llamas",
      description: "Fuego ardiente bajo el chasis continuo.",
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-600",
      price: 300,
    },
    {
      id: "efecto_estelar",
      category: "efecto",
      title: "Rastro Estelar",
      description: "Estrellas brillantes mágicas alrededor.",
      icon: Sparkles,
      color: "text-purple-300",
      bg: "bg-purple-400",
      price: 350,
    },
  ];

  const handleBuy = async (item) => {
    if (monedas < item.price) {
      toast.warning("No tienes suficientes monedas.");
      return;
    }
    setLoading(true);
    try {
      const newMonedas = monedas - item.price;
      const newInventory = [...inventory, item.id];
      const newEquipped = { ...equipped_pieces, [item.category]: item.id };

      const userRef = doc(db, "users", user.uid);
      await safeUpdateDoc(userRef, {
        monedas: newMonedas,
        inventory: newInventory,
        equipped_pieces: newEquipped,
      });

      updateUserLocally({
        monedas: newMonedas,
        inventory: newInventory,
        equipped_pieces: newEquipped,
      });
    } catch (e) {
      console.error(e);
      toast.error("Error al comprar mejora.");
    }
    setLoading(false);
  };

  const handleToggleEquip = async (item) => {
    setLoading(true);
    try {
      const isEquipped = equipped_pieces[item.category] === item.id;
      const newEquipped = {
        ...equipped_pieces,
        [item.category]: isEquipped ? null : item.id,
      };

      const userRef = doc(db, "users", user.uid);
      await safeUpdateDoc(userRef, { equipped_pieces: newEquipped });
      updateUserLocally({ equipped_pieces: newEquipped });
    } catch {
      toast.error("Error al equipar.");
    }
    setLoading(false);
  };

  const handleRedeemCode = async () => {
    if (promoCode.trim().toUpperCase() === "INFINITOMONEY") {
      setLoading(true);
      try {
        const newMonedas = monedas + 999999;
        const userRef = doc(db, "users", user.uid);
        await safeUpdateDoc(userRef, { monedas: newMonedas });
        updateUserLocally({ monedas: newMonedas });
        toast.success(
          "¡Código secreto activado! Has recibido dinero infinito.",
        );
        setPromoCode("");
      } catch {
        toast.error("Error al canjear código.");
      }
      setLoading(false);
    } else {
      toast.warning("Código inválido.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header Monedas */}
      <div className="bg-gray-900 rounded-3xl p-8 border border-yellow-500/30 shadow-[0_0_30px_rgba(234,179,8,0.15)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2"></div>

        <div>
          <h2 className="text-3xl font-black text-white italic uppercase tracking-wider mb-2">
            Tienda de Trajes
          </h2>
          <p className="text-gray-400 font-bold">
            Compra piezas exclusivas y combina tu estilo en la pista.
          </p>
        </div>

        <div className="mt-6 md:mt-0 bg-gray-800 border-2 border-yellow-500/50 rounded-2xl p-4 flex items-center gap-4 shadow-xl">
          <div className="bg-yellow-500/20 p-3 rounded-xl animate-pulse">
            <Coins className="text-yellow-400" size={32} />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">
              Saldo Actual
            </div>
            <div className="text-4xl font-black text-yellow-400 font-mono drop-shadow-md">
              {monedas}
            </div>
          </div>
        </div>
      </div>

      {/* Promo Code Section */}
      <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider">
            ¿Tienes un código promocional?
          </h3>
          <p className="text-sm text-gray-400">
            Canjea códigos secretos para obtener monedas extra.
          </p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Introduce el código..."
            className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white outline-none focus:border-purple-500 w-full md:w-64"
          />
          <button
            onClick={handleRedeemCode}
            disabled={loading || !promoCode.trim()}
            className="bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold px-6 py-2 rounded-xl transition"
          >
            Canjear
          </button>
        </div>
      </div>

      {/* Showroom / Preview Panel */}
      <div className="bg-gray-800 rounded-2xl p-8 border-2 border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.1)] flex flex-col items-center justify-center relative overflow-hidden min-h-[250px]">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, #a855f7 2px, transparent 2px)",
            backgroundSize: "30px 30px",
          }}
        ></div>

        <h3 className="absolute top-6 left-6 text-xl font-black text-purple-400 italic uppercase tracking-widest z-10">
          Tu Auto
        </h3>

        <div className="relative z-20 scale-[2] md:scale-[2.5] mt-6 flex items-center justify-center">
          <KartRenderer
            pieces={equipped_pieces}
            avatar={user.avatar || "😎"}
            isBoosting={true}
            style={{ position: "relative", transform: "none", top: 0, left: 0 }}
          />
        </div>
      </div>

      {/* Upgrades Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {storeItems.map((item) => {
          const Icon = item.icon;
          const isOwned = inventory.includes(item.id);
          const isEquipped = equipped_pieces[item.category] === item.id;
          const canAfford = monedas >= item.price;

          return (
            <div
              key={item.id}
              className={`bg-gray-900 border ${isEquipped ? `border-${item.color.split("-")[1]}-500 shadow-[0_0_20px_rgba(0,0,0,0.5)]` : "border-gray-800 hover:border-gray-700"} rounded-3xl p-6 relative overflow-hidden group transition-all flex flex-col`}
            >
              {isEquipped && (
                <div
                  className={`absolute top-4 right-4 bg-${item.color.split("-")[1]}-500 text-white text-[10px] font-black uppercase px-2 py-1 rounded-md shadow-lg animate-pulse`}
                >
                  Puesto
                </div>
              )}

              <div className="flex items-center gap-4 mb-4">
                <div
                  className={`p-4 rounded-2xl bg-gray-800 ${item.color} shadow-inner group-hover:scale-110 transition-transform`}
                >
                  <Icon size={28} />
                </div>
                <div>
                  <h3
                    className={`text-lg font-black italic uppercase tracking-wider ${item.color} leading-tight`}
                  >
                    {item.title}
                  </h3>
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    {item.category}
                  </div>
                </div>
              </div>

              <p className="text-gray-400 text-sm mb-6 flex-1">
                {item.description}
              </p>

              {!isOwned ? (
                <button
                  onClick={() => handleBuy(item)}
                  disabled={!canAfford || loading}
                  className={`w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2
                    ${
                      !canAfford
                        ? "bg-gray-800 text-red-500/50 cursor-not-allowed border border-red-900/30"
                        : `${item.bg} hover:brightness-110 text-white shadow-lg active:scale-95`
                    }
                  `}
                >
                  Comprar{" "}
                  <span className="bg-black/20 px-2 py-1 rounded-lg flex items-center gap-1">
                    <Coins size={14} /> {item.price}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => handleToggleEquip(item)}
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all
                    ${
                      isEquipped
                        ? "bg-gray-800 text-white hover:bg-red-600/80 border border-gray-700 hover:border-red-500 active:scale-95"
                        : "bg-white text-black hover:bg-gray-200 shadow-xl active:scale-95"
                    }
                  `}
                >
                  {isEquipped ? "Quitar" : "Equipar"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
