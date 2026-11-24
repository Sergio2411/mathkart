import { Users, UserX } from "lucide-react";

export default function ManageStudentsModal({
  showManageStudents,
  setShowManageStudents,
  sessionData,
  newStudentName,
  setNewStudentName,
  handleAddStudent,
  handleRemoveStudent,
}) {
  if (!showManageStudents) return null;
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <Users className="text-blue-400" /> Gestionar Alumnos
          </h3>
          <button
            onClick={() => setShowManageStudents(false)}
            className="text-gray-400 hover:text-white"
          >
            <UserX size={24} />
          </button>
        </div>

        {!sessionData?.group_id ? (
          <div className="text-red-400 text-sm mb-4 font-bold bg-red-900/30 p-3 rounded-lg border border-red-500/30">
            Esta sesión es de acceso libre. No tiene un grupo asignado.
          </div>
        ) : (
          <>
            <form onSubmit={handleAddStudent} className="flex gap-2 mb-6">
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Ej: Perez, Juan"
                className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                required
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold transition"
              >
                Añadir
              </button>
            </form>

            <div className="max-h-60 overflow-y-auto pr-2 custom-scrollbar space-y-2">
              {[...(sessionData.group_students || [])]
                .sort((a, b) => a.localeCompare(b))
                .map((student, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center bg-gray-900 p-3 rounded-lg border border-gray-700"
                  >
                    <span className="font-bold text-gray-200">{student}</span>
                    <button
                      onClick={() => handleRemoveStudent(student)}
                      className="text-red-400 hover:text-red-300"
                      title="Eliminar del grupo"
                    >
                      <UserX size={18} />
                    </button>
                  </div>
                ))}
              {(!sessionData.group_students ||
                sessionData.group_students.length === 0) && (
                <div className="text-gray-500 text-center py-4">
                  No hay estudiantes en la lista.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
