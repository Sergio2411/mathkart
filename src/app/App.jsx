import React, { Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext";
import Landing from "../features/landing/pages/Landing";
import Login from "../features/auth/pages/Login";
import ConnectionStatus from "../shared/ui/ConnectionStatus";
import GlobalUserWidget from "../shared/ui/GlobalUserWidget";
import { Toaster } from "sonner";

// Carga Lazy (Diferida) para optimizar el tamaño del paquete inicial
const Dashboard = React.lazy(
  () => import("../features/dashboard/pages/Dashboard"),
);
const CreateQuiz = React.lazy(
  () => import("../features/dashboard/pages/CreateQuiz"),
);
const HostLobby = React.lazy(() => import("../features/game/pages/HostLobby"));
const ClientGame = React.lazy(
  () => import("../features/game/pages/ClientGame"),
);
const SoloGame = React.lazy(() => import("../features/game/pages/SoloGame"));

const ProtectedRoute = ({ children }) => {
  const { user, userRole, loading } = useAuth();
  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-white bg-gray-900 font-bold italic">
        CARGANDO...
      </div>
    );
  if (!user) return <Navigate to="/login" />;
  if (userRole === "GUEST") return <Navigate to="/login" />;
  return children;
};

// Componente de Carga para Suspense
const SuspenseLoader = () => (
  <div className="min-h-screen bg-gray-900 flex items-center justify-center">
    <div className="text-white font-black italic animate-pulse text-2xl tracking-widest uppercase">
      Cargando...
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <ConnectionStatus />
      <GlobalUserWidget />
      <Toaster position="top-right" richColors />
      <Suspense fallback={<SuspenseLoader />}>
        <Routes>
          {/* Zona Pública */}
          <Route path="/" element={<Landing />} />
          <Route path="/game/:pin" element={<ClientGame />} />

          {/* Zona Privada */}
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Ruta para CREAR (Nueva) */}
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreateQuiz />
              </ProtectedRoute>
            }
          />

          {/* Ruta para EDITAR (Existente) */}
          <Route
            path="/edit/:quizId"
            element={
              <ProtectedRoute>
                <CreateQuiz />
              </ProtectedRoute>
            }
          />

          <Route
            path="/lobby/:sessionId"
            element={
              <ProtectedRoute>
                <HostLobby />
              </ProtectedRoute>
            }
          />

          <Route
            path="/solo-game/:quizId/:difficulty"
            element={
              <ProtectedRoute>
                <SoloGame />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <div className="p-10 text-center font-bold">
                404 - Página no encontrada
              </div>
            }
          />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
