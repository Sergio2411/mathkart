import { useState, useEffect } from "react";
import { AlertCircle, LogIn, ShieldCheck } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { db } from "../../../shared/config/firebase";
import { collection, getDocs } from "firebase/firestore";
import LoginBrandHero from "../components/LoginBrandHero";
import StudentLoginForm from "../components/StudentLoginForm";
import TeacherAuthFlow from "../components/TeacherAuthFlow";

export default function Login() {
  const {
    user,
    userRole,
    loginWithDb,
    loginGoogleAdmin,
    loginGoogleTeacher,
    registerGoogleTeacher,
    linkGoogleAdmin,
    registerWithDb,
    registerWithKey,
    checkKeyAvailability,
    loginWithKeyAndPassword,
    loading,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "login",
  );

  // Flujo Docente
  const [step, setStep] = useState(1);
  const [accessKey, setAccessKey] = useState("");
  const [validatedKeyData, setValidatedKeyData] = useState(null);
  const [teacherMode, setTeacherMode] = useState(null);

  // Formulario estudiante
  const [allGroups, setAllGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedStudentName, setSelectedStudentName] = useState("");
  const [loadingGroups, setLoadingGroups] = useState(false);

  // Formulario compartido
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isProcessing && user) {
      navigate("/dashboard");
    }
  }, [user, userRole, navigate, isProcessing]);

  // Cargar todos los grupos al montar (para la pestaña de estudiantes)
  useEffect(() => {
    const fetchGroups = async () => {
      setLoadingGroups(true);
      try {
        const snapshot = await getDocs(collection(db, "groups"));
        const groups = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        groups.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        setAllGroups(groups);
      } catch (err) {
        console.error("Error cargando grupos:", err);
      }
      setLoadingGroups(false);
    };
    fetchGroups();
  }, []);

  // Obtener estudiantes del grupo seleccionado
  const selectedGroup = allGroups.find((g) => g.id === selectedGroupId);
  const studentsInGroup = selectedGroup?.students || [];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setStep(1);
    setAccessKey("");
    setValidatedKeyData(null);
    setTeacherMode(null);
    setName("");
    setPassword("");
    setSelectedGroupId("");
    setSelectedStudentName("");
    setError("");
  };

  // --- LÓGICA DOCENTE ---
  const handleValidateKey = async (e) => {
    e.preventDefault();
    setError("");
    setIsProcessing(true);
    try {
      const keyData = await checkKeyAvailability(
        accessKey.toUpperCase().trim(),
      );
      setValidatedKeyData(keyData);
      if (keyData.status === "USED") {
        setTeacherMode("login");
      } else {
        setTeacherMode("register");
      }
      setStep(2);
    } catch (err) {
      setError(err.message || "Clave inválida");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTeacherLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsProcessing(true);
    try {
      await loginWithKeyAndPassword(accessKey.toUpperCase().trim(), password);
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Error al iniciar sesión.");
      setIsProcessing(false);
    }
  };

  const handleTeacherRegister = async (e) => {
    e.preventDefault();
    setError("");
    setIsProcessing(true);
    try {
      await registerWithDb(name, password, validatedKeyData.type || "TEACHER");
      await registerWithKey(accessKey.toUpperCase().trim());
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError("Error al registrar docente. " + err.message);
      setIsProcessing(false);
    }
  };

  const handleGoogleAdminLink = async () => {
    setError("");
    setIsProcessing(true);
    try {
      await linkGoogleAdmin(accessKey.toUpperCase().trim());
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  const handleGoogleAdminLogin = async () => {
    setError("");
    setIsProcessing(true);
    try {
      await loginGoogleAdmin();
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  const handleGoogleTeacherLogin = async () => {
    setError("");
    setIsProcessing(true);
    try {
      await loginGoogleTeacher(accessKey.toUpperCase().trim());
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  // --- LÓGICA ESTUDIANTE ---
  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!selectedStudentName) {
      setError("Selecciona tu nombre de la lista.");
      return;
    }
    setIsProcessing(true);
    try {
      await loginWithDb(selectedStudentName, password);
      setIsProcessing(false);
      navigate("/dashboard");
    } catch {
      setError("Credenciales incorrectas. Verifica tu nombre y contraseña.");
      setIsProcessing(false);
    }
  };

  const handleGoogleTeacherRegister = async () => {
    setError("");
    setIsProcessing(true);
    try {
      await registerGoogleTeacher(accessKey.toUpperCase().trim());
      setIsProcessing(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Error al registrar con Google.");
      setIsProcessing(false);
    }
  };

  const handleResetStep = (targetStep, clearName = false) => {
    setStep(targetStep);
    setPassword("");
    setError("");
    if (clearName) {
      setName("");
    }
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center">
        Cargando...
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-900">
      {/* Lado Izquierdo: Branding / Arte */}
      <LoginBrandHero />

      {/* Lado Derecho: Formulario de Login */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-12 relative bg-slate-900">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-purple-500"></div>

          {/* Header Tabs */}
          <div className="flex border-b border-white/10">
            <button
              onClick={() => handleTabChange("login")}
              className={`flex-1 py-4 text-sm font-bold transition flex items-center justify-center gap-2 ${
                activeTab === "login"
                  ? "text-blue-400 border-b-2 border-blue-400 bg-white/5"
                  : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
              }`}
            >
              <LogIn size={16} /> Entrar
            </button>
            <button
              onClick={() => handleTabChange("teacher")}
              className={`flex-1 py-4 text-sm font-bold transition flex items-center justify-center gap-2 ${
                activeTab === "teacher"
                  ? "text-purple-400 border-b-2 border-purple-400 bg-white/5"
                  : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
              }`}
            >
              <ShieldCheck size={16} /> Docente
            </button>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2 border border-red-200 animate-pulse">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {/* TAB: LOGIN ESTUDIANTE */}
            {activeTab === "login" && (
              <StudentLoginForm
                onSubmit={handleStudentLogin}
                selectedGroupId={selectedGroupId}
                onGroupChange={(groupId) => {
                  setSelectedGroupId(groupId);
                  setSelectedStudentName("");
                  setError("");
                }}
                loadingGroups={loadingGroups}
                allGroups={allGroups}
                selectedStudentName={selectedStudentName}
                onStudentNameChange={(studentName) => {
                  setSelectedStudentName(studentName);
                  setError("");
                }}
                studentsInGroup={studentsInGroup}
                password={password}
                onPasswordChange={setPassword}
                isProcessing={isProcessing}
                onGoogleAdminLogin={handleGoogleAdminLogin}
              />
            )}

            {/* TAB: DOCENTE */}
            {activeTab === "teacher" && (
              <TeacherAuthFlow
                step={step}
                teacherMode={teacherMode}
                accessKey={accessKey}
                onAccessKeyChange={setAccessKey}
                password={password}
                onPasswordChange={setPassword}
                name={name}
                onNameChange={setName}
                validatedKeyData={validatedKeyData}
                isProcessing={isProcessing}
                onValidateKey={handleValidateKey}
                onTeacherLogin={handleTeacherLogin}
                onTeacherRegister={handleTeacherRegister}
                onGoogleAdminLink={handleGoogleAdminLink}
                onGoogleAdminLogin={handleGoogleAdminLogin}
                onGoogleTeacherLogin={handleGoogleTeacherLogin}
                onGoogleTeacherRegister={handleGoogleTeacherRegister}
                onResetStep={handleResetStep}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
