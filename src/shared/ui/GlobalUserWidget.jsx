import { Play, Presentation } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { db } from "../config/firebase";
import CustomAvatar from "../components/CustomAvatar";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";

export default function GlobalUserWidget() {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isHostUser, setIsHostUser] = useState(false);

  useEffect(() => {
    if (!user) {
      setActiveSessionId(null);
      setIsHostUser(false);
      return;
    }

    const checkActiveGame = async () => {
      try {
        if (userRole === "TEACHER" || userRole === "SUPER_ADMIN") {
          // Lógica para profesores: buscar partidas donde sea el host
          const q = query(
            collection(db, "sessions"),
            where("host_id", "==", user.uid),
          );
          const snap = await getDocs(q);
          let foundActive = null;
          snap.forEach((docSnap) => {
            if (docSnap.data().status !== "FINISHED") {
              foundActive = docSnap.id;
            }
          });

          if (foundActive) {
            setActiveSessionId(foundActive);
            setIsHostUser(true);
          } else {
            setActiveSessionId(null);
            setIsHostUser(false);
          }
        } else {
          // Lógica para estudiantes
          const q = query(
            collection(db, "sessions"),
            where("player_uids", "array-contains", user.uid),
            orderBy("created_at", "desc"),
            limit(1),
          );
          const snap = await getDocs(q);
          if (!snap.empty) {
            const session = snap.docs[0].data();
            if (session.status !== "FINISHED") {
              setActiveSessionId(snap.docs[0].id);
              setIsHostUser(false);
            } else {
              setActiveSessionId(null);
              setIsHostUser(false);
            }
          } else {
            setActiveSessionId(null);
            setIsHostUser(false);
          }
        }
      } catch (error) {
        console.error("Error checking active game:", error);
      }
    };

    checkActiveGame();
    const interval = setInterval(checkActiveGame, 10000);
    return () => clearInterval(interval);
  }, [user, userRole]);

  if (!user) return null;

  const isDashboard = location.pathname.startsWith("/dashboard");
  const isGame = location.pathname.startsWith("/game/");
  const isLobby = location.pathname.startsWith("/lobby/");

  // No mostrar el botón de "Volver al Juego" si el usuario ya está en esa vista
  const showReturnButton = activeSessionId && !isGame && !isLobby;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {/* Botón de Perfil */}
      {!isDashboard && (
        <button
          onClick={() => navigate("/dashboard")}
          className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-xl rounded-full p-2 pr-4 flex items-center gap-3 hover:scale-105 transition-transform border border-gray-200 dark:border-gray-700"
        >
          <CustomAvatar
            config={user.avatarConfig}
            seed={user.displayName || "user"}
            className="w-10 h-10 rounded-full shrink-0"
            animated
          />
          <div className="text-left hidden sm:block">
            <p className="text-sm font-bold truncate max-w-[120px]">
              {user.displayName}
            </p>
            <p className="text-xs text-gray-500 font-medium">Mi Perfil</p>
          </div>
        </button>
      )}

      {/* Botón de Volver al Juego */}
      {showReturnButton && (
        <button
          onClick={() =>
            navigate(
              isHostUser
                ? `/lobby/${activeSessionId}`
                : `/game/${activeSessionId}`,
            )
          }
          className={`shadow-xl rounded-full px-5 py-3 font-black text-sm flex items-center gap-2 hover:scale-105 transition-transform animate-bounce ${isHostUser ? "bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white" : "bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-yellow-900"}`}
        >
          {isHostUser ? (
            <Presentation size={16} />
          ) : (
            <Play fill="currentColor" size={16} />
          )}
          VOLVER {isHostUser ? "AL PANEL" : "AL JUEGO"}
        </button>
      )}
    </div>
  );
}
