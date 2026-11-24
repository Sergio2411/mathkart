import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileText,
  Save,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../auth/context/AuthContext";
import { db } from "../../../shared/config/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { safeUpdateDoc } from "../../../shared/utils/firebaseUtils";
import { parseQuizCSV, syncQuestionsToCSV } from "../utils/quizParser";
import QuestionCard from "../components/QuestionCard";

export default function CreateQuiz() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { quizId } = useParams();

  const [title, setTitle] = useState("");
  const [csvInput, setCsvInput] = useState("");
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Estados para CRUD
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    text: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
  });

  // Estados para Clasificación
  const [courses, setCourses] = useState([]);
  const [levels, setLevels] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");

  // Cargar Cursos y Niveles al inicio
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const cSnap = await getDocs(
          query(collection(db, "courses"), orderBy("name")),
        );
        setCourses(cSnap.docs.map((d) => d.data().name));

        const lSnap = await getDocs(
          query(collection(db, "levels"), orderBy("name")),
        );
        setLevels(lSnap.docs.map((d) => d.data().name));
      } catch (e) {
        console.error("Error cargando metadatos", e);
      }
    };
    loadMetadata();
  }, []);

  // Si estamos en modo EDICIÓN, cargar datos del examen
  useEffect(() => {
    if (quizId) {
      const loadQuiz = async () => {
        setIsLoadingData(true);
        try {
          const docRef = doc(db, "quizzes", quizId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.teacher_id !== user.uid) {
              toast.error("No tienes permiso para editar este examen.");
              navigate("/dashboard");
              return;
            }
            setTitle(data.title);
            setSelectedCourse(data.course || "");
            setSelectedLevel(data.level || "");
            setQuestions(data.questions);
            setCsvInput(syncQuestionsToCSV(data.questions));
          } else {
            toast.error("Examen no encontrado");
            navigate("/dashboard");
          }
        } catch (error) {
          console.error(error);
        }
        setIsLoadingData(false);
      };
      loadQuiz();
    }
  }, [quizId, user.uid, navigate]);

  const handleGenerate = () => {
    const { questions: parsed, error: parseError } = parseQuizCSV(csvInput);
    setError(parseError);
    setQuestions(parsed);
  };

  const handleDeleteQuestion = (id) => {
    const newQuestions = questions.filter((q) => q.id !== id);
    setQuestions(newQuestions);
    setCsvInput(syncQuestionsToCSV(newQuestions));
  };

  const handleEditClick = (q) => {
    setEditingQuestionId(q.id);
    setEditFormData({
      text: q.text,
      options: [...q.options],
      correctAnswer: q.correctAnswer,
    });
  };

  const handleSaveEdit = () => {
    const newQuestions = questions.map((q) =>
      q.id === editingQuestionId ? { ...q, ...editFormData } : q,
    );
    setQuestions(newQuestions);
    setCsvInput(syncQuestionsToCSV(newQuestions));
    setEditingQuestionId(null);
  };

  const loadExample = () => {
    const exampleText = `Resolver: $x^2 - 5x + 6 = 0$ | 2,3 | -2,-3 | 1,6 | 0,5 | 1\nDerivada de $x^2$ | 2x | x | 0 | 1 | 1`;
    setCsvInput(exampleText);
    const { questions: parsed, error: parseError } = parseQuizCSV(exampleText);
    setError(parseError);
    setQuestions(parsed);
    setTitle("Examen Demo");
  };

  const loadDictadoTemplate = () => {
    const num = window.prompt("¿Cuántas preguntas tendrá tu dictado?", "5");
    if (!num || isNaN(num)) return;
    const count = parseInt(num, 10);
    let template = "";
    for (let i = 1; i <= count; i++) {
      template += `Pregunta ${i} | - | - | - | - | 1\n`;
    }
    const cleanTemplate = template.trim();
    setCsvInput(cleanTemplate);
    const { questions: parsed, error: parseError } =
      parseQuizCSV(cleanTemplate);
    setError(parseError);
    setQuestions(parsed);
    setTitle("Examen de Dictado");
  };

  const handleSave = async () => {
    if (!title.trim()) return toast.warning("Falta el título");
    if (!selectedCourse) return toast.warning("Selecciona un Curso");
    if (!selectedLevel) return toast.warning("Selecciona un Nivel");
    if (questions.length === 0)
      return toast.warning("No hay preguntas válidas");

    setSaving(true);
    try {
      const quizData = {
        title: title,
        course: selectedCourse,
        level: selectedLevel,
        teacher_id: user.uid,
        teacher_name: user.displayName,
        questions: questions,
        updated_at: serverTimestamp(),
        active: true,
      };

      if (quizId) {
        await safeUpdateDoc(doc(db, "quizzes", quizId), quizData);
        toast.success("¡Examen actualizado!");
      } else {
        quizData.created_at = serverTimestamp();
        await addDoc(collection(db, "quizzes"), quizData);
        toast.success("¡Examen creado!");
      }
      navigate("/dashboard");
    } catch (e) {
      console.error(e);
      toast.error("Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoadingData)
    return (
      <div className="h-screen flex items-center justify-center">
        Cargando datos...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col h-screen overflow-hidden font-sans text-gray-100">
      <div className="bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center shrink-0 z-10 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-400 hover:text-white transition"
          >
            <ArrowLeft />
          </button>
          <h1 className="text-xl font-bold text-white hidden sm:block">
            {quizId ? "Editar Examen" : "Nuevo Examen"}
          </h1>
        </div>
        <div className="flex gap-2">
          {!quizId && (
            <>
              <button
                onClick={loadDictadoTemplate}
                className="bg-blue-900/50 text-blue-300 border border-blue-500/30 px-4 py-2 rounded-lg font-bold hover:bg-blue-800/50 flex items-center gap-2 text-sm transition"
              >
                <FileText size={18} /> Plantilla Dictado
              </button>
              <button
                onClick={loadExample}
                className="bg-purple-900/50 text-purple-300 border border-purple-500/30 px-4 py-2 rounded-lg font-bold hover:bg-purple-800/50 flex items-center gap-2 text-sm transition"
              >
                <Download size={18} /> Demo
              </button>
            </>
          )}
          <button
            onClick={handleSave}
            disabled={saving || questions.length === 0}
            className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-500 disabled:opacity-50 flex items-center gap-2 transition shadow-sm"
          >
            <Save size={20} /> {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        <div className="w-full md:w-1/2 p-4 bg-gray-800 border-r border-gray-700 flex flex-col h-full relative z-0">
          <div className="mb-4 space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                Título
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white placeholder-gray-500"
                placeholder="Ej: Álgebra Lineal - Unidad 1"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Curso
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 p-2 rounded-lg text-white outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar...</option>
                  {courses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Nivel
                </label>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 p-2 rounded-lg text-white outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar...</option>
                  {levels.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col min-h-[300px]">
            <div className="flex justify-between items-end mb-2">
              <label className="block text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                <FileText size={16} /> Preguntas (Formato CSV)
              </label>
            </div>
            <textarea
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full flex-1 bg-gray-900 border border-gray-700 p-4 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none whitespace-pre-wrap leading-relaxed shadow-inner text-gray-200 placeholder-gray-600"
              placeholder="Pregunta | Opción 1 | Opción 2 | Opción 3 | Opción 4 | RespuestaCorrecta(1-4)"
              spellCheck="false"
            />
            {error && (
              <div className="mt-3 text-red-400 bg-red-900/30 p-3 rounded-lg flex items-start gap-2 text-sm border border-red-800/50">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
            <div className="mt-3 pt-1">
              <button
                onClick={handleGenerate}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
              >
                <Zap size={20} /> Generar Preguntas
              </button>
            </div>
            <p className="mt-3 text-xs text-gray-400 bg-gray-900/50 p-3 rounded border border-gray-700 flex flex-col gap-1">
              <span>
                <strong>Formato:</strong> Pregunta | Opción 1 | Opción 2 |
                Opción 3 | Opción 4 | ÍndiceCorrecto(1-4)
              </span>
              <span>
                <strong>Ejemplo:</strong> $2+2$ | 3 | 4 | 5 | 6 | 2
              </span>
              <span>
                Puedes usar fórmulas LaTeX con $. Ej: $x^2$. Cada línea es una
                pregunta.
              </span>
            </p>
          </div>
        </div>
        <div className="w-full md:w-1/2 p-4 bg-gray-900 flex flex-col h-full overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-300 flex items-center gap-2">
              Vista Previa{" "}
              <span className="bg-blue-900/50 text-blue-400 border border-blue-800 text-xs px-2 py-1 rounded-full">
                {questions.length}
              </span>
            </h2>
          </div>
          <div className="space-y-4">
            {questions.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-gray-700 rounded-xl">
                <FileText size={32} className="mb-2 opacity-50" />
                <p>
                  Escribe en el editor y presiona "Generar" para ver las
                  preguntas.
                </p>
              </div>
            ) : (
              questions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={i}
                  isEditing={editingQuestionId === q.id}
                  editFormData={editFormData}
                  setEditFormData={setEditFormData}
                  onEditClick={handleEditClick}
                  onCancelEdit={() => setEditingQuestionId(null)}
                  onSaveEdit={handleSaveEdit}
                  onDeleteQuestion={handleDeleteQuestion}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
