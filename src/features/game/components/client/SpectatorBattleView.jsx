import React, { memo } from "react";
import { Eye, Flame, CheckCircle2 } from "lucide-react";
import BossRenderer from "../boss/BossRenderer";

export default memo(function SpectatorBattleView({
  sessionData: _sessionData,
  remainingStudents = [],
  finishedStudents = [],
  selectedTarget,
  onSelectTarget,
  seasonTheme,
  totalQuestions = 10,
  isBoss = false,
}) {
  const activeStudent = selectedTarget || remainingStudents[0] || null;

  const totalPlayersCount = remainingStudents.length + finishedStudents.length;

  if (remainingStudents.length === 0) {
    return (
      <div className="bg-gray-800/80 border border-green-500/40 rounded-3xl p-6 sm:p-8 text-center backdrop-blur-md shadow-2xl animate-fade-in my-4">
        <div className="text-7xl mb-4 animate-bounce">
          {seasonTheme.boss?.defeatEmoji || "🎉"}
        </div>
        <h3 className="text-3xl font-black italic uppercase text-green-400 mb-2">
          {isBoss
            ? "¡Todos han derrotado a sus jefes!"
            : "¡Todos han llegado a la meta!"}
        </h3>
        <p className="text-gray-300 text-sm sm:text-base max-w-md mx-auto">
          Toda la clase ha completado el desafío con éxito. El podio final y las
          estadísticas se mostrarán en la pantalla del profesor.
        </p>
      </div>
    );
  }

  // Cálculos de vida del jefe o progreso del estudiante seleccionado
  const studentProgress = activeStudent?.racing_progress || 0;
  const bossMaxHp = totalQuestions;
  const bossCurrentHp = Math.max(0, bossMaxHp - studentProgress);
  const bossHpPercent = Math.max(
    0,
    Math.min(100, (bossCurrentHp / bossMaxHp) * 100),
  );
  const studentPercent = Math.min(
    100,
    Math.round((studentProgress / totalQuestions) * 100),
  );
  const streak = activeStudent?.racing_streak || 0;

  return (
    <div className="bg-gray-800/80 border border-gray-700/80 rounded-3xl p-4 sm:p-6 backdrop-blur-md shadow-2xl my-4">
      {/* HEADER DE MODO ESPECTADOR */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-700/60">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
            <Eye size={18} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black italic uppercase tracking-wider text-white">
              Cámara de Espectador
            </h3>
            <p className="text-[11px] text-gray-400">
              Observa los combates en vivo ({remainingStudents.length} de{" "}
              {totalPlayersCount} aún en batalla)
            </p>
          </div>
        </div>

        {/* CONTADOR DE VICTORIAS */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-950/60 border border-green-500/40 text-[11px] font-bold text-green-300">
          <CheckCircle2 size={14} />
          <span>{finishedStudents.length} ya derrotaron a su jefe</span>
        </div>
      </div>

      {/* SELECTOR DE ESTUDIANTES RESTANTES */}
      <div className="mb-4">
        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <span>Selecciona a quién observar:</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-2">
          {remainingStudents.map((student) => {
            const isSelected = activeStudent?.id === student.id;
            const sProg = student.racing_progress || 0;
            return (
              <button
                key={student.id}
                onClick={() => onSelectTarget(student)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border text-xs font-black shrink-0 transition-all active:scale-95 ${
                  isSelected
                    ? "bg-purple-600 border-purple-400 text-white shadow-lg scale-105"
                    : "bg-gray-900/80 border-gray-700 text-gray-300 hover:bg-gray-750 hover:text-white"
                }`}
              >
                <span className="text-base">{student.avatar || "👾"}</span>
                <span className="max-w-[85px] truncate">
                  {student.nickname}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-lg bg-black/50 text-yellow-300">
                  {sProg}/{totalQuestions}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TARJETA DE DUELO PRINCIPAL DEL ESTUDIANTE ENFOCADO */}
      {activeStudent && (
        <div className="bg-gray-950/90 border-2 border-purple-500/40 rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-inner">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* LADO IZQUIERDO: ESTUDIANTE */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative">
                <div className="text-5xl sm:text-6xl drop-shadow-lg animate-bounce">
                  {activeStudent.avatar || "👾"}
                </div>
                {streak >= 2 && (
                  <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-orange-600 border border-orange-400 text-[10px] font-black text-white flex items-center gap-0.5 shadow">
                    <Flame size={10} className="fill-white" />
                    <span>{streak}</span>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-base sm:text-lg font-black uppercase text-white truncate max-w-[160px]">
                  {activeStudent.nickname}
                </div>
                <div className="text-xs text-purple-300 font-bold">
                  {studentProgress} de {totalQuestions} acertadas (
                  {studentPercent}%)
                </div>
                {/* Mini barra de progreso del estudiante */}
                <div className="w-full sm:w-36 h-2 bg-gray-900 rounded-full overflow-hidden mt-1 border border-purple-500/40">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-300"
                    style={{ width: `${studentPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* CENTRO: VS O COMBATE */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="text-xl sm:text-2xl font-black italic text-yellow-400 drop-shadow">
                ⚔️ VS ⚔️
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                {isBoss ? "Duelo 1v1" : "En Carrera"}
              </span>
            </div>

            {/* LADO DERECHO: EL JEFE PERSONAL DEL ESTUDIANTE */}
            {isBoss ? (
              <div className="flex items-center justify-end gap-3 w-full sm:w-auto">
                <div className="text-right min-w-0 flex-1">
                  <div className="text-xs font-black uppercase tracking-wider text-red-400 truncate max-w-[150px]">
                    {seasonTheme.boss?.name || "El Jefe"}
                  </div>
                  <div className="text-xs font-mono font-bold text-yellow-400">
                    {bossCurrentHp}/{bossMaxHp} HP
                  </div>
                  {/* Barra de vida del jefe */}
                  <div className="w-full sm:w-36 h-2 bg-gray-900 rounded-full overflow-hidden mt-1 border border-red-500/50">
                    <div
                      className={`h-full transition-all duration-300 ${
                        seasonTheme.isChristmas
                          ? "bg-gradient-to-r from-red-600 via-emerald-500 to-green-400"
                          : "bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400"
                      }`}
                      style={{ width: `${bossHpPercent}%` }}
                    />
                  </div>
                </div>

                <div className="shrink-0">
                  <BossRenderer
                    hpPercent={bossHpPercent}
                    isTired={bossHpPercent < 25 && bossCurrentHp > 0}
                    isDefeated={bossCurrentHp === 0}
                    theme={seasonTheme}
                    className="w-16 h-16 sm:w-20 sm:h-20"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <div className="text-right">
                  <div className="text-xs font-black text-yellow-400">
                    🏁 META
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Faltan {Math.max(0, totalQuestions - studentProgress)}{" "}
                    preguntas
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
