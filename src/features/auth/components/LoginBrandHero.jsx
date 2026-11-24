export default function LoginBrandHero() {
  return (
    <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-indigo-600 to-purple-800 flex-col items-center justify-center text-white p-12 relative overflow-hidden">
      {/* Efectos decorativos de fondo */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

      <div className="z-10 text-center">
        <div className="text-8xl mb-6 animate-bounce">🏎️</div>
        <h1 className="text-6xl font-black tracking-tighter italic mb-4">
          MathKart
        </h1>
        <p className="text-xl text-purple-200">
          El portal hacia el conocimiento.
        </p>
      </div>
    </div>
  );
}
