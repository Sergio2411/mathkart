import React, { useId } from "react";

/**
 * BossRenderer - Renderizador SVG del Jefe (Dragón del Caos / Rey Calabaza / Krampus)
 * Soporta estados: Normal, Golpeado (isHit), Cansado (isTired con ojos tiernos caídos, sin boca y lagrimitas),
 * Derrotado (isDefeated) y Atacando (Fuego, Hielo, Terremoto).
 */
export default function BossRenderer({
  hpPercent = 100,
  isTired = false,
  isHit = false,
  isDefeated = false,
  isAttacking = null, // "FIRE" | "ICE" | "EARTHQUAKE" | null
  theme = null,
  className = "w-36 h-36 sm:w-48 sm:h-48",
  onClick = null,
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const isChristmas = theme?.isChristmas;
  const isHalloween = theme?.isHalloween;

  // Si no se pasa isTired explícitamente, se calcula si la vida es menor al 25% y no ha muerto
  const actuallyTired = (isTired || hpPercent < 25) && !isDefeated;
  // Estado cabizbajo / abatido (activo tanto en cansancio como en derrota)
  const isDrooping = actuallyTired || isDefeated;

  // Paleta de colores según temática
  const skinBase = isChristmas
    ? "#0284c7"
    : isHalloween
      ? "#ea580c"
      : "#dc2626";
  const skinDark = isChristmas
    ? "#075985"
    : isHalloween
      ? "#9a3412"
      : "#991b1b";
  const skinLight = isChristmas
    ? "#38bdf8"
    : isHalloween
      ? "#fb923c"
      : "#ef4444";
  const bellyColor = isChristmas
    ? "#e0f2fe"
    : isHalloween
      ? "#fef08a"
      : "#fef08a";
  const hornColor = isChristmas
    ? "#f1f5f9"
    : isHalloween
      ? "#78350f"
      : "#f59e0b";
  const hornDark = isChristmas
    ? "#94a3b8"
    : isHalloween
      ? "#451a03"
      : "#b45309";

  const skinGradId = `bossSkinGrad-${safeId}`;
  const bellyGradId = `bossBellyGrad-${safeId}`;
  const hornGradId = `bossHornGrad-${safeId}`;
  const fireBallGradId = `fireBallGrad-${safeId}`;
  const eyeLeftClipId = `bossEyeLeftClip-${safeId}`;
  const eyeRightClipId = `bossEyeRightClip-${safeId}`;

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center select-none ${className} ${
        isHit
          ? "animate-boss-hit scale-110"
          : isDefeated
            ? "scale-95 transition-transform duration-300"
            : actuallyTired
              ? "animate-boss-panting"
              : "animate-boss-float"
      }`}
    >
      <svg
        viewBox="0 0 160 160"
        className="w-full h-full overflow-visible drop-shadow-2xl"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Degradado de cuerpo */}
          <linearGradient id={skinGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skinLight} />
            <stop offset="60%" stopColor={skinBase} />
            <stop offset="100%" stopColor={skinDark} />
          </linearGradient>

          {/* Degradado de pancita */}
          <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={bellyColor} />
          </linearGradient>

          {/* Degradado de cuernos */}
          <linearGradient id={hornGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={hornColor} />
            <stop offset="100%" stopColor={hornDark} />
          </linearGradient>

          {/* Fuego para ataque */}
          <radialGradient id={fireBallGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="30%" stopColor="#FACC15" />
            <stop offset="70%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
          </radialGradient>

          {/* Recortes circulares para párpados y brillos de ojos tiernos */}
          <clipPath id={eyeLeftClipId}>
            <ellipse cx="64" cy="56" rx="8.2" ry="8.2" />
          </clipPath>
          <clipPath id={eyeRightClipId}>
            <ellipse cx="96" cy="56" rx="8.2" ry="8.2" />
          </clipPath>
        </defs>

        {/* --- ALAS DEL DRAGÓN --- */}
        <g opacity={isDefeated ? 0.45 : 1}>
          {/* Ala Izquierda */}
          <path
            d={
              isDrooping
                ? "M 48 80 C 26 80, 8 96, 4 116 C 22 108, 36 110, 46 102 Z" // Ala profundamente caída/agotada
                : "M 48 70 C 26 50, 10 65, 6 88 C 24 82, 36 88, 46 84 Z"
            }
            fill={skinDark}
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d={
              isDrooping
                ? "M 8 112 C 22 104, 34 106, 44 100"
                : "M 8 84 C 22 78, 34 82, 44 80"
            }
            stroke={skinLight}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Ala Derecha */}
          <path
            d={
              isDrooping
                ? "M 112 80 C 134 80, 152 96, 156 116 C 138 108, 124 110, 114 102 Z"
                : "M 112 70 C 134 50, 150 65, 154 88 C 136 82, 124 88, 114 84 Z"
            }
            fill={skinDark}
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d={
              isDrooping
                ? "M 152 112 C 138 104, 126 106, 116 100"
                : "M 152 84 C 138 78, 126 82, 116 80"
            }
            stroke={skinLight}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* --- COLA DEL DRAGÓN --- */}
        <path
          d="M 94 116 C 114 116, 134 130, 142 120 C 146 114, 138 108, 128 106 C 118 104, 108 108, 98 112 Z"
          fill={skinBase}
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        {/* Punta de flecha de la cola */}
        <polygon
          points="144,115 156,118 147,128"
          fill={hornColor}
          stroke={hornDark}
          strokeWidth="1.5"
        />

        {/* --- CUERNOS SUPERIORES --- */}
        {/* Cuerno Izquierdo */}
        <path
          d={
            isDrooping
              ? "M 52 46 C 30 42, 14 56, 12 74 C 24 70, 42 66, 56 52 Z" // Cuernos profundamente cabizbajos
              : "M 54 44 C 36 28, 26 14, 32 2 C 42 16, 52 30, 58 42 Z"
          }
          fill={`url(#${hornGradId})`}
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Cuerno Derecho */}
        <path
          d={
            isDrooping
              ? "M 108 46 C 130 42, 146 56, 148 74 C 136 70, 118 66, 104 52 Z"
              : "M 106 44 C 124 28, 134 14, 128 2 C 118 16, 108 30, 102 42 Z"
          }
          fill={`url(#${hornGradId})`}
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Cresta dorsal de espinas */}
        <g fill={hornColor} stroke={hornDark} strokeWidth="1.2">
          {isDrooping ? (
            <>
              <polygon points="80,15 75,26 85,26" />
              <polygon points="80,25 74,38 86,38" />
            </>
          ) : (
            <>
              <polygon points="80,18 75,29 85,29" />
              <polygon points="80,28 74,40 86,40" />
            </>
          )}
        </g>

        {/* --- CUERPO PRINCIPAL --- */}
        <ellipse
          cx="80"
          cy="104"
          rx="34"
          ry="32"
          fill={`url(#${skinGradId})`}
          stroke="#0F172A"
          strokeWidth="3.5"
        />

        {/* Pancita con escamas */}
        <path
          d="M 64 92 C 64 82, 96 82, 96 92 C 98 112, 94 126, 80 126 C 66 126, 62 112, 64 92 Z"
          fill={`url(#${bellyGradId})`}
          stroke="#0F172A"
          strokeWidth="1.8"
        />
        {/* Rayas de la panza */}
        <line
          x1="68"
          y1="96"
          x2="92"
          y2="96"
          stroke={skinDark}
          strokeWidth="1.5"
          opacity="0.4"
        />
        <line
          x1="66"
          y1="104"
          x2="94"
          y2="104"
          stroke={skinDark}
          strokeWidth="1.5"
          opacity="0.4"
        />
        <line
          x1="70"
          y1="112"
          x2="90"
          y2="112"
          stroke={skinDark}
          strokeWidth="1.5"
          opacity="0.4"
        />

        {/* Patas / Garras delanteras */}
        <g fill={skinDark} stroke="#0F172A" strokeWidth="2">
          <ellipse cx="56" cy="126" rx="8" ry="6" />
          <ellipse cx="104" cy="126" rx="8" ry="6" />
        </g>
        {/* Uñas / Garritas */}
        <g fill={hornColor} stroke="#0F172A" strokeWidth="1">
          <polygon points="50,129 52,133 54,129" />
          <polygon points="55,130 57,134 59,130" />
          <polygon points="60,129 62,133 64,129" />
          <polygon points="98,129 100,133 102,129" />
          <polygon points="103,130 105,134 107,130" />
          <polygon points="108,129 110,133 112,129" />
        </g>

        {/* --- CABEZA DEL DRAGÓN --- */}
        <path
          d={
            isDrooping
              ? "M 46 54 C 44 29, 116 29, 114 54 C 120 72, 116 90, 80 90 C 44 90, 40 72, 46 54 Z"
              : "M 46 50 C 44 32, 116 32, 114 50 C 120 68, 116 84, 80 84 C 44 84, 40 68, 46 50 Z"
          }
          fill={`url(#${skinGradId})`}
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Morro / Hocico (en estado abatido, puente nasal suave sin contorno inferior en U para evitar apariencia de sonrisa) */}
        {isDrooping ? (
          <g>
            <ellipse
              cx="80"
              cy="76"
              rx="23"
              ry="11"
              fill={skinBase}
              opacity="0.7"
            />
            <path
              d="M 59 68 Q 80 62 101 68"
              fill="none"
              stroke={skinDark}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <path
            d="M 54 64 C 54 58, 106 58, 106 64 C 106 80, 54 80, 54 64 Z"
            fill={skinBase}
            stroke="#0F172A"
            strokeWidth="2.5"
          />
        )}

        {/* Fosas nasales / Humo */}
        <ellipse
          cx={isDrooping ? 74 : 72}
          cy={isDrooping ? 71 : 68}
          rx={isDrooping ? 1.8 : 2.5}
          ry={isDrooping ? 2.2 : 3.5}
          fill={isDrooping ? "#0F172A" : "#450A0A"}
          opacity={isDrooping ? 0.55 : 1}
        />
        <ellipse
          cx={isDrooping ? 86 : 88}
          cy={isDrooping ? 71 : 68}
          rx={isDrooping ? 1.8 : 2.5}
          ry={isDrooping ? 2.2 : 3.5}
          fill={isDrooping ? "#0F172A" : "#450A0A"}
          opacity={isDrooping ? 0.55 : 1}
        />

        {/* --- OJOS DEL JEFE --- */}
        {isDefeated ? (
          /* DERROTADO: Ojos en X_X tiernos con rubor suave */
          <g>
            <ellipse
              cx="49"
              cy="67"
              rx="5"
              ry="3"
              fill="#FDA4AF"
              opacity="0.5"
            />
            <ellipse
              cx="111"
              cy="67"
              rx="5"
              ry="3"
              fill="#FDA4AF"
              opacity="0.5"
            />
            <g stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round">
              <line x1="58" y1="50" x2="70" y2="60" />
              <line x1="70" y1="50" x2="58" y2="60" />
              <line x1="90" y1="50" x2="102" y2="60" />
              <line x1="102" y1="50" x2="90" y2="60" />
            </g>
          </g>
        ) : actuallyTired ? (
          /* CANSADO Y TIERNO: Ojos grandes llorosos estilo cachorrito, cejas tristes, sonrojo y lagrimitas limpias */
          <g>
            {/* Sonrojo suave en las mejillas */}
            <ellipse
              cx="48.5"
              cy="67"
              rx="5.5"
              ry="3.2"
              fill="#FDA4AF"
              opacity="0.72"
            />
            <ellipse
              cx="111.5"
              cy="67"
              rx="5.5"
              ry="3.2"
              fill="#FDA4AF"
              opacity="0.72"
            />

            {/* Ojo Izquierdo tierno y cansado */}
            <g>
              <ellipse
                cx="64"
                cy="56"
                rx="8.2"
                ry="8.2"
                fill="#FEF08A"
                stroke="#0F172A"
                strokeWidth="2.4"
              />
              <g clipPath={`url(#${eyeLeftClipId})`}>
                {/* Pupila kawaii grande */}
                <circle cx="64" cy="56.5" r="6.8" fill="#0F172A" />
                {/* Brillo acuoso inferior de lágrimas */}
                <ellipse
                  cx="64"
                  cy="61.5"
                  rx="6"
                  ry="2.5"
                  fill="#38BDF8"
                  opacity="0.92"
                />
                {/* Destellos blancos kawaii debajo del párpado */}
                <circle cx="61.5" cy="54" r="2.7" fill="#FFFFFF" />
                <circle cx="67" cy="58" r="1.4" fill="#FFFFFF" />
                <circle cx="61.8" cy="58.5" r="0.8" fill="#FFFFFF" />
                {/* Párpado superior caído suavemente (\) */}
                <path
                  d="M 54 53 C 60 49, 68 50, 74 53 L 74 45 L 54 45 Z"
                  fill={skinDark}
                />
                <path
                  d="M 54 53 C 60 49, 68 50, 74 53"
                  stroke="#0F172A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
              <ellipse
                cx="64"
                cy="56"
                rx="8.2"
                ry="8.2"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.4"
              />
            </g>

            {/* Ojo Derecho tierno y cansado */}
            <g>
              <ellipse
                cx="96"
                cy="56"
                rx="8.2"
                ry="8.2"
                fill="#FEF08A"
                stroke="#0F172A"
                strokeWidth="2.4"
              />
              <g clipPath={`url(#${eyeRightClipId})`}>
                <circle cx="96" cy="56.5" r="6.8" fill="#0F172A" />
                <ellipse
                  cx="96"
                  cy="61.5"
                  rx="6"
                  ry="2.5"
                  fill="#38BDF8"
                  opacity="0.92"
                />
                <circle cx="93.5" cy="54" r="2.7" fill="#FFFFFF" />
                <circle cx="99" cy="58" r="1.4" fill="#FFFFFF" />
                <circle cx="93.8" cy="58.5" r="0.8" fill="#FFFFFF" />
                {/* Párpado superior caído suavemente (/) */}
                <path
                  d="M 86 53 C 92 50, 100 49, 106 53 L 106 45 L 86 45 Z"
                  fill={skinDark}
                />
                <path
                  d="M 86 53 C 92 50, 100 49, 106 53"
                  stroke="#0F172A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
              <ellipse
                cx="96"
                cy="56"
                rx="8.2"
                ry="8.2"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.4"
              />
            </g>

            {/* Cejitas de aflicción limpiamente ubicadas dentro de la frente */}
            <path
              d="M 56 46 Q 63 45 71 42"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 104 46 Q 97 45 89 42"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Lagrimitas tiernas asomando junto a ambos ojos */}
            <path
              d="M 56.5 61.5 C 56.5 64.5, 53.5 66.5, 53.5 69 C 53.5 71.5, 59 71.5, 59 69 C 59 66.5, 56.5 64.5, 56.5 61.5 Z"
              fill="#38BDF8"
              stroke="#0284C7"
              strokeWidth="1.1"
              className="animate-pulse"
            />
            <circle cx="55.2" cy="68.8" r="1" fill="#FFFFFF" opacity="0.95" />

            <path
              d="M 103.5 61.5 C 103.5 64.5, 101 66.5, 101 69 C 101 71.5, 106.5 71.5, 106.5 69 C 106.5 66.5, 103.5 64.5, 103.5 61.5 Z"
              fill="#38BDF8"
              stroke="#0284C7"
              strokeWidth="1.1"
              className="animate-pulse"
            />
            <circle cx="102.7" cy="68.8" r="1" fill="#FFFFFF" opacity="0.95" />

            {/* Gotita discreta de cansancio en la sien izquierda */}
            <path
              d="M 38 38 C 38 41.5, 33 44, 33 47.5 C 33 50.8, 41 50.8, 41 47.5 C 41 44, 38 41.5, 38 38 Z"
              fill="#38BDF8"
              stroke="#0284C7"
              strokeWidth="1.2"
              className="animate-pulse"
            />
            <circle cx="35.5" cy="47.2" r="1.1" fill="#FFFFFF" opacity="0.9" />
          </g>
        ) : (
          /* NORMAL / FEROZ: Ojos brillantes e imponentes */
          <g>
            {/* Ojo Izquierdo */}
            <ellipse
              cx="65"
              cy="50"
              rx="8"
              ry="9"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            {/* Pupila rasgada de reptil */}
            <ellipse cx="65" cy="50" rx="2.5" ry="7" fill="#0F172A" />
            <circle cx="63" cy="47" r="2" fill="#FFFFFF" />

            {/* Ojo Derecho */}
            <ellipse
              cx="95"
              cy="50"
              rx="8"
              ry="9"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <ellipse cx="95" cy="50" rx="2.5" ry="7" fill="#0F172A" />
            <circle cx="93" cy="47" r="2" fill="#FFFFFF" />

            {/* Cejas fruncidas amenazantes (renderizadas ENCIMA de los ojos para enmarcar la mirada feroz) */}
            <path
              d="M 55 42 L 74 48"
              stroke="#0F172A"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <path
              d="M 105 42 L 86 48"
              stroke="#0F172A"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* --- BOCA Y EXPRESIÓN --- */}
        {isDefeated || actuallyTired ? null : (
          /* NORMAL / FEROZ: Boca con colmillos afilados */
          <g>
            <path
              d="M 60 74 Q 80 84 100 74 Q 80 78 60 74 Z"
              fill="#450A0A"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            {/* Colmillos superiores */}
            <polygon points="66,75 69,82 72,75" fill="#FFFFFF" />
            <polygon points="88,75 91,82 94,75" fill="#FFFFFF" />
            {/* Colmillos inferiores */}
            <polygon points="76,80 78,76 80,80" fill="#FFFFFF" />
            <polygon points="80,80 82,76 84,80" fill="#FFFFFF" />
          </g>
        )}

        {/* --- EFECTO DE ATAQUE VISIBLE SI ESTÁ ATACANDO (Pivote centrado en la boca para CSS transforms) --- */}
        {isAttacking === "FIRE" && (
          <g style={{ transformOrigin: "80px 82px" }} className="animate-pulse">
            <circle cx="80" cy="82" r="14" fill={`url(#${fireBallGradId})`} />
            <circle cx="80" cy="82" r="8" fill="#FFFBEB" opacity="0.8" />
          </g>
        )}
        {isAttacking === "ICE" && (
          <g style={{ transformOrigin: "80px 80px" }} className="animate-spin">
            <polygon
              points="80,68 84,76 92,80 84,84 80,92 76,84 68,80 76,76"
              fill="#38BDF8"
              opacity="0.85"
              stroke="#0284C7"
              strokeWidth="1"
            />
          </g>
        )}
        {isAttacking === "EARTHQUAKE" && (
          <g
            style={{ transformOrigin: "80px 84px" }}
            className="animate-bounce"
          >
            <polygon
              points="72,80 80,74 88,80 86,90 74,90"
              fill="#D97706"
              stroke="#78350F"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
