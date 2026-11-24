import { useState } from "react";
import { db } from "../../../shared/config/firebase";
import {
  collection,
  serverTimestamp,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  addDoc,
  writeBatch,
  getDocs,
} from "firebase/firestore";
import { safeUpdateDoc } from "../../../shared/utils/firebaseUtils";
import { useAuth } from "../../auth/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function useDashboardActions(dataContext) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    setActiveTab,
    setFilterTeacherId,
    setFilterTeacherName,
    groups,
    loadGroups,
    loadQuizzes,
    loadErrorLogs,
    setCourses,
    setLevels,
    loadSimpleCollection,
    loadUsers,
    loadKeys,
    setLoading,
  } = dataContext;

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [historyFilter, setHistoryFilter] = useState("ONLINE");

  // Modals Launch
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [launchConfig, setLaunchConfig] = useState({
    quiz: null,
    mode: "RHYTHM",
    groupId: "",
    theme: "AUTO",
  });

  // Groups Form
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupCsv, setNewGroupCsv] = useState("");

  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState({
    displayName: "",
    password: "",
    role: "STUDENT",
    banned: false,
  });

  // Modals Keys
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [editingKeyOldCode, setEditingKeyOldCode] = useState(null);
  const [newKeyForm, setNewKeyForm] = useState({
    code: "",
    type: "TEACHER",
    name: "",
  });

  const [newItemName, setNewItemName] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error al salir", error);
    }
  };

  const enterTeacherProfile = (teacherId, teacherName) => {
    setFilterTeacherId(teacherId);
    setFilterTeacherName(teacherName);
    setActiveTab("EXAMS");
  };

  const exitTeacherProfile = () => {
    setFilterTeacherId(null);
    setFilterTeacherName("");
    setActiveTab("TEACHERS");
  };

  const openLaunchModal = (quiz) => {
    setLaunchConfig({ quiz, mode: "RHYTHM", groupId: "" });
    setShowLaunchModal(true);
  };

  const confirmLaunch = async () => {
    const { quiz, mode, groupId, theme = "AUTO" } = launchConfig;
    const pin = Math.floor(100000 + Math.random() * 900000).toString();

    let groupStudents = [];
    if (groupId) {
      const selectedGroup = groups.find((g) => g.id === groupId);
      if (selectedGroup) groupStudents = selectedGroup.students;
    }

    try {
      const sessionData = {
        id: pin,
        quiz_id: quiz.id,
        quiz_title: quiz.title,
        quiz_data: quiz.questions || [],
        host_id: user.uid,
        host_name: user.displayName,
        status: "WAITING",
        created_at: new Date(),
        players: {},
        player_uids: [],
        group_id: groupId || null,
        group_students: groupStudents,
        theme: theme || "AUTO",
      };

      if (mode === "RHYTHM" || mode === "BOSS_RHYTHM") {
        sessionData.mode = mode;
        sessionData.rhythm_phase = "QUESTION_ACTIVE";
        sessionData.rhythm_question_index = 0;
      } else if (mode === "DICTADO") {
        sessionData.mode = "DICTADO";
        sessionData.dictado_phase = "ANSWERING";
        sessionData.dictado_question_index = 0;
      } else if (mode === "TEAM_BLASTER") {
        sessionData.mode = "TEAM_BLASTER";
        sessionData.teams = {
          RED: { id: "RED", name: "Equipo Fuego", emoji: "🔥", score: 0 },
          BLUE: { id: "BLUE", name: "Equipo Hielo", emoji: "⚡", score: 0 },
        };
      } else {
        sessionData.mode = mode;
      }

      await setDoc(doc(db, "sessions", pin), sessionData);
      setShowLaunchModal(false);
      navigate(`/lobby/${pin}`);
    } catch (error) {
      console.error(error);
      toast.error("Error iniciando sesión.");
    }
  };

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupCsv.trim()) return;

    const lines = newGroupCsv
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n");
    const students = lines.map((l) => l.trim()).filter((l) => l !== "");

    if (students.length === 0)
      return toast.error("El CSV no contiene estudiantes válidos.");

    try {
      await addDoc(collection(db, "groups"), {
        name: newGroupName.trim(),
        students: students,
        teacher_id: user.uid,
        created_at: serverTimestamp(),
      });
      setNewGroupName("");
      setNewGroupCsv("");
      toast.success("Grupo creado con éxito.");
      loadGroups();
    } catch (err) {
      console.error(err);
      toast.error("Error al guardar el grupo.");
    }
  };

  const loadGroupDemo = () => {
    setNewGroupName("1ro Secundaria - Demo");
    setNewGroupCsv(
      "Perez Garcia, Juan\nLopez Rojas, Maria\nSalazar Cruz, Pedro\nRamirez Villa, Ana",
    );
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm("¿Eliminar este grupo?")) return;
    try {
      await deleteDoc(doc(db, "groups", groupId));
      loadGroups();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateGroupName = async (groupId, newName) => {
    if (!newName.trim()) return;
    try {
      await safeUpdateDoc(doc(db, "groups", groupId), { name: newName.trim() });
      loadGroups();
    } catch (e) {
      console.error(e);
      toast.error("Error al actualizar el nombre del grupo.");
    }
  };

  const handleUpdateGroupStudents = async (groupId, newStudentsArray) => {
    try {
      await safeUpdateDoc(doc(db, "groups", groupId), {
        students: newStudentsArray,
      });
      loadGroups();
    } catch (e) {
      console.error(e);
      toast.error("Error al actualizar los estudiantes.");
    }
  };

  const handleClearErrors = async () => {
    if (
      !window.confirm(
        "¿Seguro que deseas borrar todos los registros de errores?",
      )
    )
      return;
    try {
      const snap = await getDocs(collection(db, "error_logs"));
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(doc(db, "error_logs", d.id)));
      await batch.commit();
      loadErrorLogs();
      toast.success("Logs eliminados");
    } catch (e) {
      toast.error("Error limpiando logs: " + e.message);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm("¿Borrar examen?")) return;
    await deleteDoc(doc(db, "quizzes", quizId));
    loadQuizzes();
  };

  const handleDuplicateQuiz = async (quiz) => {
    if (!window.confirm(`¿Estás seguro de duplicar "${quiz.title}"?`)) return;
    setLoading(true);
    try {
      const newQuiz = { ...quiz };
      delete newQuiz.id;
      newQuiz.title = `${quiz.title} (Copia)`;
      newQuiz.created_at = serverTimestamp();
      newQuiz.teacher_id = user.uid;
      newQuiz.teacher_name = user.displayName || "Profesor";

      await addDoc(collection(db, "quizzes"), newQuiz);
      await loadQuizzes();
      toast.success("Examen duplicado con éxito.");
    } catch (error) {
      console.error("Error al duplicar examen:", error);
      toast.error("Error al duplicar el examen.");
    }
    setLoading(false);
  };

  const handleCreateSimple = async (e, collName) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    try {
      await setDoc(doc(collection(db, collName)), { name: newItemName.trim() });
      setNewItemName("");
      if (collName === "courses") loadSimpleCollection("courses", setCourses);
      if (collName === "levels") loadSimpleCollection("levels", setLevels);
      toast.success("Creado exitosamente.");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteSimple = async (id, collName) => {
    if (!window.confirm("¿Borrar?")) return;
    try {
      await deleteDoc(doc(db, collName, id));
      if (collName === "courses") loadSimpleCollection("courses", setCourses);
      if (collName === "levels") loadSimpleCollection("levels", setLevels);
    } catch (error) {
      console.error(error);
    }
  };

  // USUARIOS
  const openCreateUserModal = () => {
    setEditingUserId(null);
    setUserForm({
      displayName: "",
      password: "",
      role: "STUDENT",
      banned: false,
    });
    setShowUserModal(true);
  };

  const openEditUserModal = (userData) => {
    setEditingUserId(userData.id);
    setUserForm({
      displayName: userData.displayName || "",
      password: userData.password || "",
      role: userData.role || "STUDENT",
      banned: userData.banned || false,
    });
    setShowUserModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!userForm.displayName.trim() || !userForm.password.trim()) return;
    try {
      if (editingUserId) {
        await safeUpdateDoc(doc(db, "users", editingUserId), {
          displayName: userForm.displayName.trim(),
          password: userForm.password,
          role: userForm.role,
          banned: userForm.banned,
        });
      } else {
        await addDoc(collection(db, "users"), {
          displayName: userForm.displayName.trim(),
          password: userForm.password,
          role: userForm.role,
          banned: userForm.banned,
          created_at: serverTimestamp(),
        });
      }
      setShowUserModal(false);
      loadUsers();
      toast.success("Usuario guardado con éxito.");
    } catch (error) {
      console.error(error);
      toast.error("Error guardando usuario");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("¿Borrar este usuario permanentemente?")) return;
    try {
      await deleteDoc(doc(db, "users", userId));
      loadUsers();
    } catch (error) {
      console.error(error);
    }
  };

  // CLAVES
  const openCreateKeyModal = () => {
    setEditingKeyOldCode(null);
    setNewKeyForm({ code: "", type: "TEACHER", name: "" });
    setShowKeyModal(true);
  };

  const openEditKeyModal = (keyData) => {
    setEditingKeyOldCode(keyData.id);
    setNewKeyForm({
      code: keyData.id,
      type: keyData.type,
      name: keyData.assigned_name || "",
    });
    setShowKeyModal(true);
  };

  const handleSaveKey = async (e) => {
    e.preventDefault();
    if (!newKeyForm.code) return;
    const code = newKeyForm.code.toUpperCase().trim();
    try {
      if (editingKeyOldCode) {
        if (editingKeyOldCode !== code) {
          const newRef = doc(db, "access_keys", code);
          const oldRef = doc(db, "access_keys", editingKeyOldCode);
          const newSnap = await getDoc(newRef);
          if (newSnap.exists()) {
            toast.error("Error: Ya existe otra clave con ese código nuevo.");
            return;
          }
          const oldSnap = await getDoc(oldRef);
          const oldData = oldSnap.data();
          await setDoc(newRef, {
            ...oldData,
            code: code,
            type: newKeyForm.type,
            assigned_name: newKeyForm.name,
            updated_at: serverTimestamp(),
          });
          await deleteDoc(oldRef);
        } else {
          await safeUpdateDoc(doc(db, "access_keys", code), {
            type: newKeyForm.type,
            assigned_name: newKeyForm.name,
            updated_at: serverTimestamp(),
          });
        }
        toast.success("Clave actualizada.");
      } else {
        await setDoc(doc(db, "access_keys", code), {
          code: code,
          type: newKeyForm.type,
          assigned_name: newKeyForm.name,
          status: "AVAILABLE",
          generated_by: user.uid,
          created_at: serverTimestamp(),
        });
        toast.success("Clave creada.");
      }
      setShowKeyModal(false);
      loadKeys();
    } catch (error) {
      console.error(error);
      toast.error("Error al guardar clave.");
    }
  };

  const handleDeleteKey = async (key) => {
    if (key.type === "SUPER_ADMIN") {
      toast.error("No puedes eliminar una clave de Administrador.");
      return;
    }
    if (window.confirm("¿Borrar esta clave permanentemente?")) {
      await deleteDoc(doc(db, "access_keys", key.id));
      loadKeys();
    }
  };

  const getFilteredQuizzes = (quizzes) => {
    return quizzes.filter((q) => {
      const matchesSearch = q.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCourse = filterCourse ? q.course === filterCourse : true;
      const matchesLevel = filterLevel ? q.level === filterLevel : true;
      return matchesSearch && matchesCourse && matchesLevel;
    });
  };

  return {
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
    setEditingUserId,
    userForm,
    setUserForm,
    showKeyModal,
    setShowKeyModal,
    editingKeyOldCode,
    setEditingKeyOldCode,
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
  };
}
