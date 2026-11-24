import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../../shared/config/firebase";
import { toast } from "sonner";
import { Send, Sparkles, CheckCircle2, RotateCcw } from "lucide-react";
import { cn } from "../../../../shared/utils/tailwind";

const CATEGORIES = [
  {
    id: "IDEA",
    label: "💡 ¿Qué te gustaría que haya?",
    placeholder:
      "Ej: Me gustaría que haya poderes de velocidad, más personajes, modo supervivencia, pistas en el espacio...",
  },
  {
    id: "IMPROVE",
    label: "⚡ ¿Qué se puede mejorar?",
    placeholder:
      "Ej: Dar un poco más de tiempo para preguntas difíciles, música con más energía, ver las soluciones con más calma...",
  },
  {
    id: "REMOVE",
    label: "❌ ¿Qué quitarías del juego?",
    placeholder:
      "Ej: Quitaría el terremoto del dragón porque marea, no me gustaron las trampas muy seguidas...",
  },
  {
    id: "OTHER",
    label: "💬 Mensaje para el profesor",
    placeholder:
      "Escribe cualquier duda, sugerencia o mensaje que quieras compartir...",
  },
];

const RATINGS = [
  { value: 5, emoji: "🤩", label: "¡Increíble!" },
  { value: 4, emoji: "😃", label: "Muy bueno" },
  { value: 3, emoji: "😐", label: "Normal" },
  { value: 2, emoji: "🙁", label: "Regular" },
  { value: 1, emoji: "🥱", label: "Aburrido" },
];

export default function FinishedFeedbackTab({
  sessionData,
  playerId,
  nickname,
  selectedAvatar,
}) {
  const [selectedCategory, setSelectedCategory] = useState("IDEA");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedComment, setSubmittedComment] = useState(null);

  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Por favor escribe tu comentario antes de enviar.");
      return;
    }

    setIsSubmitting(true);
    try {
      const feedbackPayload = {
        sessionId: sessionData?.id || sessionData?.pin || null,
        sessionPin: sessionData?.pin || null,
        quizId: sessionData?.quiz_id || null,
        quizTitle:
          sessionData?.title ||
          sessionData?.quiz_title ||
          (sessionData?.quiz_data?.length
            ? `Quiz de ${sessionData.quiz_data.length} preguntas`
            : "Examen"),
        mode: sessionData?.mode || "UNKNOWN",
        studentId: playerId || null,
        studentNickname: nickname || "Estudiante",
        studentAvatar: selectedAvatar || null,
        category: selectedCategory,
        categoryLabel: activeCategoryObj.label,
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
        createdAtLocal: new Date().toISOString(),
      };

      await addDoc(collection(db, "feedback"), feedbackPayload);
      setSubmittedComment(comment.trim());
      setComment("");
      toast.success("¡Muchas gracias! Tu opinión fue guardada.");
    } catch (err) {
      console.error("Error al guardar feedback en Firestore:", err);
      toast.error("No se pudo enviar el comentario. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 sm:p-8 rounded-3xl border border-gray-700 shadow-2xl space-y-6">
      <div className="flex items-center gap-3 border-b border-gray-700 pb-4">
        <div className="w-12 h-12 bg-purple-600/30 text-purple-400 rounded-2xl flex items-center justify-center border border-purple-500/40 text-2xl">
          💬
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <span>Buzón de Sugerencias</span>
            <Sparkles size={18} className="text-yellow-400" />
          </h3>
          <p className="text-xs sm:text-sm text-gray-400">
            Cuéntale a tu profesor tus ideas para seguir mejorando MathKart.
          </p>
        </div>
      </div>

      {submittedComment ? (
        <div className="bg-emerald-950/60 border border-emerald-500/50 rounded-2xl p-6 text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-3xl">
            <CheckCircle2 size={36} />
          </div>
          <div>
            <h4 className="text-xl font-black text-emerald-300">
              ¡Comentario Enviado con Éxito!
            </h4>
            <p className="text-sm text-emerald-200/80 mt-1 max-w-md mx-auto">
              Tu profesor y el equipo revisarán tu comentario para las próximas
              carreras.
            </p>
          </div>
          <div className="bg-gray-900/80 p-4 rounded-xl border border-emerald-500/30 text-gray-300 text-sm italic text-left max-w-lg mx-auto">
            "{submittedComment}"
          </div>
          <button
            onClick={() => setSubmittedComment(null)}
            className="inline-flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition active:scale-95"
          >
            <RotateCcw size={14} />
            <span>Escribir otro comentario</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Calificación rápida con emojis */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              ¿Cómo calificarías esta partida?
            </label>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {RATINGS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRating(r.value)}
                  className={cn(
                    "flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl border transition-all select-none",
                    rating === r.value
                      ? "bg-purple-600/30 border-purple-500 scale-105 shadow-md shadow-purple-600/20"
                      : "bg-gray-900/60 border-gray-700 hover:border-gray-600 text-gray-400 hover:text-white",
                  )}
                >
                  <span className="text-2xl sm:text-3xl mb-1">{r.emoji}</span>
                  <span className="text-[10px] sm:text-xs font-bold text-center leading-tight">
                    {r.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Selector de Categoría / Enfoque */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              ¿Sobre qué quieres opinar?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "text-left p-3 rounded-xl border text-xs sm:text-sm font-bold transition flex items-center gap-2.5",
                    selectedCategory === cat.id
                      ? "bg-purple-600 text-white border-purple-500 shadow-md"
                      : "bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-750",
                  )}
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Caja de Texto */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Tu mensaje o sugerencia:
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={activeCategoryObj.placeholder}
              rows={4}
              maxLength={800}
              className="w-full bg-gray-900 border border-gray-700 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-purple-500 transition resize-none placeholder:text-gray-500"
            />
            <div className="flex justify-between items-center text-[11px] text-gray-500 mt-1 px-1">
              <span>Sé respetuoso y constructivo con tu clase.</span>
              <span>{comment.length} / 800</span>
            </div>
          </div>

          {/* Botón de Enviar */}
          <button
            type="submit"
            disabled={isSubmitting || !comment.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl text-base shadow-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Guardando en la base de datos...</span>
              </>
            ) : (
              <>
                <Send size={18} />
                <span>Enviar Comentario al Profesor 🚀</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
