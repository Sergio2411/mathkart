import { Check, Pencil, Plus, Settings, Trash2, Users, X } from "lucide-react";
import { useState } from "react";

export default function GroupsTab({
  groups,
  loading,
  handleSaveGroup,
  newGroupName,
  setNewGroupName,
  newGroupCsv,
  setNewGroupCsv,
  loadGroupDemo,
  handleDeleteGroup,
  handleUpdateGroupName,
  handleUpdateGroupStudents,
}) {
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editGroupName, setEditGroupName] = useState("");

  const [managingGroup, setManagingGroup] = useState(null);
  const [studentInput, setStudentInput] = useState("");
  const [editingStudentIndex, setEditingStudentIndex] = useState(null);

  const startEditingGroup = (group) => {
    setEditingGroupId(group.id);
    setEditGroupName(group.name);
  };

  const saveGroupName = (groupId) => {
    if (editGroupName.trim() !== "") {
      handleUpdateGroupName(groupId, editGroupName);
    }
    setEditingGroupId(null);
  };

  const openManageStudents = (group) => {
    // Cloned to avoid direct state mutation issues if we modify it locally
    setManagingGroup({ ...group, students: [...(group.students || [])] });
    setStudentInput("");
    setEditingStudentIndex(null);
  };

  const closeManageStudents = () => {
    setManagingGroup(null);
  };

  const handleSaveStudent = () => {
    if (!studentInput.trim()) return;
    let newStudents = [...managingGroup.students];
    if (editingStudentIndex !== null) {
      newStudents[editingStudentIndex] = studentInput.trim();
    } else {
      newStudents.push(studentInput.trim());
    }

    newStudents.sort((a, b) => a.localeCompare(b));
    handleUpdateGroupStudents(managingGroup.id, newStudents);
    setManagingGroup({ ...managingGroup, students: newStudents });
    setStudentInput("");
    setEditingStudentIndex(null);
  };

  const handleEditStudent = (student, index) => {
    setStudentInput(student);
    setEditingStudentIndex(index);
  };

  const handleDeleteStudent = (index) => {
    if (!confirm("¿Eliminar este estudiante?")) return;
    let newStudents = [...managingGroup.students];
    newStudents.splice(index, 1);
    handleUpdateGroupStudents(managingGroup.id, newStudents);
    setManagingGroup({ ...managingGroup, students: newStudents });
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-4">
          <Users className="text-blue-500" /> Mis Grupos / Aulas
        </h2>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">
              Crear Nuevo Grupo
            </h3>
            <form onSubmit={handleSaveGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Nombre del Grupo
                </label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Ej: 1ro de Secundaria"
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex justify-between">
                  <span>Lista de Estudiantes (CSV / Texto)</span>
                  <button
                    type="button"
                    onClick={loadGroupDemo}
                    className="text-blue-500 hover:text-blue-600 underline"
                  >
                    Ver Formato Ejemplo
                  </button>
                </label>
                <textarea
                  value={newGroupCsv}
                  onChange={(e) => setNewGroupCsv(e.target.value)}
                  rows={5}
                  placeholder="Perez Garcia, Juan&#10;Lopez Rojas, Maria"
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono text-sm"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 flex items-center gap-2 transition"
              >
                <Plus size={18} /> Guardar Grupo
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.length === 0 && !loading && (
          <div className="col-span-full text-center py-10 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400">
              No has creado ningún grupo aún.
            </p>
          </div>
        )}
        {groups.map((group) => (
          <div
            key={group.id}
            className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition flex flex-col"
          >
            <div className="flex justify-between items-start mb-2">
              {editingGroupId === group.id ? (
                <div className="flex items-center gap-2 w-full mr-2">
                  <input
                    type="text"
                    value={editGroupName}
                    onChange={(e) => setEditGroupName(e.target.value)}
                    className="flex-1 border border-gray-300 dark:border-gray-600 p-1 rounded text-sm dark:bg-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  <button
                    onClick={() => saveGroupName(group.id)}
                    className="text-green-500 hover:text-green-700 p-1 bg-green-50 dark:bg-green-900/30 rounded"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    onClick={() => setEditingGroupId(null)}
                    className="text-gray-400 hover:text-gray-600 p-1 bg-gray-100 dark:bg-gray-700 rounded"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <h3
                  className="font-bold text-lg text-gray-900 dark:text-white truncate"
                  title={group.name}
                >
                  {group.name}
                </h3>
              )}

              {editingGroupId !== group.id && (
                <div className="flex gap-2">
                  <button
                    onClick={() => startEditingGroup(group)}
                    className="text-gray-400 hover:text-blue-500"
                    title="Editar Nombre"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteGroup(group.id)}
                    className="text-red-400 hover:text-red-600"
                    title="Borrar Grupo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Users size={14} /> {group.students?.length || 0} Estudiantes
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-xs font-mono text-gray-600 dark:text-gray-400 h-24 overflow-y-auto custom-scrollbar flex-1">
              {[...(group.students || [])]
                .sort((a, b) => a.localeCompare(b))
                .slice(0, 5)
                .map((s, i) => (
                  <div key={i}>{s}</div>
                ))}
              {(group.students?.length || 0) > 5 && (
                <div className="text-center mt-1 text-blue-500 font-bold">
                  +{(group.students?.length || 0) - 5} más...
                </div>
              )}
            </div>

            <button
              onClick={() => openManageStudents(group)}
              className="mt-4 w-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold py-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 flex items-center justify-center gap-2 transition"
            >
              <Settings size={16} /> Gestionar Estudiantes
            </button>
          </div>
        ))}
      </div>

      {/* Modal para Gestionar Estudiantes */}
      {managingGroup && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Users className="text-blue-500" /> Grupo: {managingGroup.name}
              </h3>
              <button
                onClick={closeManageStudents}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={studentInput}
                onChange={(e) => setStudentInput(e.target.value)}
                placeholder="Nombre del estudiante (Ej: Perez, Juan)"
                className="flex-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveStudent();
                }}
              />
              <button
                onClick={handleSaveStudent}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 flex items-center gap-2"
              >
                {editingStudentIndex !== null ? (
                  <Check size={18} />
                ) : (
                  <Plus size={18} />
                )}
                {editingStudentIndex !== null ? "Guardar" : "Añadir"}
              </button>
              {editingStudentIndex !== null && (
                <button
                  onClick={() => {
                    setStudentInput("");
                    setEditingStudentIndex(null);
                  }}
                  className="bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-bold hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                  Cancelar
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              {managingGroup.students.length === 0 ? (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                  No hay estudiantes en este grupo.
                </div>
              ) : (
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {managingGroup.students.map((student, index) => (
                    <li
                      key={index}
                      className="flex justify-between items-center p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                    >
                      <span className="font-mono text-gray-800 dark:text-gray-200 font-medium">
                        {student}
                      </span>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEditStudent(student, index)}
                          className="text-gray-400 hover:text-blue-500 bg-white dark:bg-gray-700 p-1.5 rounded border border-gray-200 dark:border-gray-600 shadow-sm"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(index)}
                          className="text-red-400 hover:text-red-600 bg-white dark:bg-gray-700 p-1.5 rounded border border-gray-200 dark:border-gray-600 shadow-sm"
                          title="Eliminar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 text-sm text-gray-500 dark:text-gray-400 flex justify-between items-center">
              <span>Total: {managingGroup.students.length} estudiantes</span>
              <button
                onClick={closeManageStudents}
                className="bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
