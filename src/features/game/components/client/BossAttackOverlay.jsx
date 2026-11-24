import { getSeasonTheme } from "../../../../shared/utils/seasonTheme";

export default function BossAttackOverlay({ activeBossAttack, theme }) {
  if (!activeBossAttack) return null;

  const seasonTheme = getSeasonTheme(theme);
  const labels = seasonTheme.boss.attackLabels;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center text-center p-4 backdrop-blur-xs
      ${activeBossAttack.type === "FIRE" ? "bg-red-950/80" : activeBossAttack.type === "ICE" ? "bg-cyan-950/80" : "bg-amber-950/80"}`}
    >
      {activeBossAttack.type === "FIRE" && (
        <div className="animate-pulse flex flex-col items-center">
          <span className="text-8xl filter drop-shadow-[0_0_20px_#ef4444]">
            {labels.FIRE?.icon || "🔥"}
          </span>
          <h2 className="text-4xl font-black italic text-red-500 mt-4 uppercase tracking-wider">
            {labels.FIRE?.title || "¡Llamarada Aturdidora!"}
          </h2>
          <p className="text-red-200 font-bold mt-2 text-lg">
            {labels.FIRE?.desc}
          </p>
          <span className="text-6xl font-mono font-black mt-6 text-white bg-red-900/60 px-6 py-2 rounded-2xl border border-red-500/50">
            {activeBossAttack.durationLeft}s
          </span>
        </div>
      )}
      {activeBossAttack.type === "ICE" && (
        <div className="animate-pulse flex flex-col items-center">
          <span className="text-8xl filter drop-shadow-[0_0_20px_#06b6d4]">
            {labels.ICE?.icon || "❄️"}
          </span>
          <h2 className="text-4xl font-black italic text-cyan-400 mt-4 uppercase tracking-wider">
            {labels.ICE?.title || "¡Congelación Absoluta!"}
          </h2>
          <p className="text-cyan-200 font-bold mt-2 text-lg">
            {labels.ICE?.desc}
          </p>
          <span className="text-6xl font-mono font-black mt-6 text-white bg-cyan-900/60 px-6 py-2 rounded-2xl border border-cyan-500/50">
            {activeBossAttack.durationLeft}s
          </span>
        </div>
      )}
      {activeBossAttack.type === "EARTHQUAKE" && (
        <div className="animate-pulse flex flex-col items-center">
          <span className="text-8xl filter drop-shadow-[0_0_20px_#f59e0b]">
            {labels.EARTHQUAKE?.icon || "🪨"}
          </span>
          <h2 className="text-4xl font-black italic text-amber-500 mt-4 uppercase tracking-wider">
            {labels.EARTHQUAKE?.title || "¡Terremoto Terrenal!"}
          </h2>
          <p className="text-amber-200 font-bold mt-2 text-lg">
            {labels.EARTHQUAKE?.desc}
          </p>
          <span className="text-6xl font-mono font-black mt-6 text-white bg-amber-900/60 px-6 py-2 rounded-2xl border border-amber-500/50">
            {activeBossAttack.durationLeft}s
          </span>
        </div>
      )}
    </div>
  );
}
