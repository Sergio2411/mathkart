import { Check, Edit, Trash2, X } from "lucide-react";
import MathRenderer from "../../../shared/components/MathRenderer";

export default function QuestionCard({
  question: q,
  index: i,
  isEditing,
  editFormData,
  setEditFormData,
  onEditClick,
  onCancelEdit,
  onSaveEdit,
  onDeleteQuestion,
}) {
  if (isEditing) {
    return (
      <div className="bg-gray-800 p-5 rounded-xl shadow-lg border border-blue-500 relative transition">
        <div className="mb-3">
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
            Pregunta {i + 1}
          </label>
          <textarea
            value={editFormData.text}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                text: e.target.value,
              })
            }
            className="w-full bg-gray-900 border border-gray-700 p-2 rounded-lg text-white outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {editFormData.options.map((opt, optIdx) => (
            <div key={optIdx}>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                Opción {["A", "B", "C", "D"][optIdx]}
              </label>
              <input
                type="text"
                value={opt}
                onChange={(e) => {
                  const newOpts = [...editFormData.options];
                  newOpts[optIdx] = e.target.value;
                  setEditFormData({
                    ...editFormData,
                    options: newOpts,
                  });
                }}
                className="w-full bg-gray-900 border border-gray-700 p-2 rounded-lg text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between items-end">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
              Respuesta Correcta
            </label>
            <select
              value={editFormData.correctAnswer}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  correctAnswer: parseInt(e.target.value, 10),
                })
              }
              className="bg-gray-900 border border-gray-700 p-2 rounded-lg text-white outline-none focus:ring-2 focus:ring-blue-500 w-32"
            >
              <option value={0}>Opción A</option>
              <option value={1}>Opción B</option>
              <option value={2}>Opción C</option>
              <option value={3}>Opción D</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onCancelEdit}
              className="p-2 text-gray-400 hover:text-white bg-gray-700 hover:bg-gray-600 rounded-lg transition"
              title="Cancelar"
            >
              <X size={18} />
            </button>
            <button
              onClick={onSaveEdit}
              className="p-2 text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition"
              title="Guardar Cambios"
            >
              <Check size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-5 rounded-xl shadow-md border border-gray-700 relative group transition">
      <div className="absolute top-0 left-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-br-lg rounded-tl-xl">
        {i + 1}
      </div>

      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEditClick(q)}
          className="p-1.5 text-gray-400 hover:text-blue-400 bg-gray-900/50 hover:bg-gray-700 rounded-md transition"
          title="Editar"
        >
          <Edit size={16} />
        </button>
        <button
          onClick={() => onDeleteQuestion(q.id)}
          className="p-1.5 text-gray-400 hover:text-red-400 bg-gray-900/50 hover:bg-gray-700 rounded-md transition"
          title="Borrar"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <MathRenderer
        as="h3"
        className="font-bold text-gray-100 text-lg mb-4 mt-2 pr-12"
        content={q.text}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((opt, oIndex) => (
          <div
            key={oIndex}
            className={`p-3 rounded-lg border text-sm font-medium transition ${
              oIndex === q.correctAnswer
                ? "bg-green-900/30 border-green-500/50 text-green-300 shadow-sm"
                : "bg-gray-900 border-gray-700 text-gray-400"
            }`}
          >
            <span
              className={`inline-block w-6 h-6 text-center rounded-full text-xs leading-6 mr-2 ${
                oIndex === q.correctAnswer
                  ? "bg-green-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
            >
              {["A", "B", "C", "D"][oIndex]}
            </span>
            <MathRenderer as="span" content={opt} />
          </div>
        ))}
      </div>
    </div>
  );
}
