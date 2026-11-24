import React from "react";

/**
 * Returns the exact clipping SVG geometry for the given body shape
 * so that patterns, highlights, and textures never bleed outside the body outline.
 */
export function BodyClipElement({ bodyShape }) {
  if (bodyShape === "blob") {
    return (
      <path d="M 24 94 C 10 94 10 65 24 50 C 34 35 44 22 60 22 C 76 22 86 35 96 50 C 110 65 110 94 96 94 C 82 102 38 102 24 94 Z" />
    );
  }
  if (bodyShape === "bean") {
    return <rect x="25" y="22" width="70" height="78" rx="35" />;
  }
  if (bodyShape === "cyclops") {
    return (
      <path d="M 22 95 C 16 80 32 50 46 28 C 52 18 68 18 74 28 C 88 50 104 80 98 95 C 90 104 30 104 22 95 Z" />
    );
  }
  if (bodyShape === "squircle") {
    return <rect x="22" y="24" width="76" height="76" rx="24" />;
  }
  if (bodyShape === "ghost") {
    return (
      <path d="M 24 60 C 24 24 96 24 96 60 L 96 88 Q 86 82 78 92 Q 70 100 60 90 Q 50 82 42 92 Q 34 100 24 88 Z" />
    );
  }
  if (bodyShape === "dino") {
    return <rect x="24" y="24" width="72" height="76" rx="32" />;
  }
  if (bodyShape === "star") {
    return (
      <path d="M 60 18 C 63 18 68 30 73 36 C 80 38 93 39 95 43 C 97 47 89 57 87 63 C 90 70 97 82 94 86 C 90 89 78 85 71 86 C 66 92 62 101 59 101 C 55 101 51 92 46 86 C 39 85 27 89 23 86 C 20 82 27 70 30 63 C 28 57 20 47 22 43 C 24 39 37 38 44 36 C 49 30 54 18 60 18 Z" />
    );
  }
  if (bodyShape === "egg") {
    return <ellipse cx="60" cy="62" rx="37" ry="41" />;
  }
  if (bodyShape === "triangle") {
    return (
      <path d="M 46 26 C 52 17 68 17 74 26 L 98 84 C 102 92 97 100 88 100 L 32 100 C 23 100 18 92 22 84 Z" />
    );
  }
  if (bodyShape === "cat") {
    return (
      <path d="M 28 46 C 20 28 32 20 42 28 C 50 24 70 24 78 28 C 88 20 100 28 92 46 C 104 60 104 88 94 96 C 82 103 38 103 26 96 C 16 88 16 60 28 46 Z" />
    );
  }
  return <circle cx="60" cy="60" r="40" />;
}

/**
 * Cheek blush positioned accurately per body shape so cheeks never float in empty air
 */
export function AvatarCheeks({ bodyShape }) {
  let cxLeft = 33;
  let cxRight = 87;
  let cy = 66;
  let rx = 5.5;
  let ry = 3.5;

  if (bodyShape === "triangle") {
    cxLeft = 39;
    cxRight = 81;
    cy = 68;
    rx = 5;
    ry = 3.2;
  } else if (bodyShape === "cyclops") {
    cxLeft = 36;
    cxRight = 84;
    cy = 67;
    rx = 5;
    ry = 3.2;
  } else if (bodyShape === "star") {
    cxLeft = 38;
    cxRight = 82;
    cy = 64;
    rx = 5;
    ry = 3;
  }

  return (
    <g>
      <ellipse
        cx={cxLeft}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="#FF477E"
        opacity="0.35"
      />
      <ellipse
        cx={cxRight}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="#FF477E"
        opacity="0.35"
      />
    </g>
  );
}

/**
 * Horns / Ears component
 * - Anchored correctly to both narrow and wide heads
 * - Integrates seamlessly with cat body without duplicate ear strokes
 * - Harmonizes with hats
 */
export function AvatarHorns({
  horns,
  colorBase,
  colorDark,
  bodyShape,
  accessory = "none",
}) {
  const isSolidHat = [
    "party-hat",
    "cap",
    "wizard-hat",
    "pirate-hat",
    "chef-hat",
  ].includes(accessory);

  if (horns === "antennae") {
    return (
      <g>
        <path
          d="M 48 30 Q 34 15 36 6"
          stroke={colorDark}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="36" cy="6" r="6" fill="#FACC15" />
        <circle cx="34" cy="4" r="2" fill="#FFFFFF" />

        <path
          d="M 72 30 Q 86 15 84 6"
          stroke={colorDark}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="84" cy="6" r="6" fill="#FACC15" />
        <circle cx="82" cy="4" r="2" fill="#FFFFFF" />
      </g>
    );
  }

  if (horns === "horns") {
    return (
      <g>
        <path
          d="M 36 34 C 26 24, 20 10, 28 4 C 36 12, 42 22, 44 34 Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="1.5"
        />
        <path
          d="M 84 34 C 94 24, 100 10, 92 4 C 84 12, 78 22, 76 34 Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  if (horns === "cat-ears") {
    // If bodyShape is already cat, render only the pink inner ear highlights to avoid double outlines
    if (bodyShape === "cat") {
      return (
        <g>
          <path d="M 28 38 L 24 24 L 38 27 Z" fill="#F472B6" />
          <path d="M 92 38 L 96 24 L 82 27 Z" fill="#F472B6" />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M 33 38 L 24 14 L 46 26 Z"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M 32 33 L 27 19 L 41 26 Z" fill="#F472B6" />

        <path
          d="M 87 38 L 96 14 L 74 26 Z"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M 88 33 L 93 19 L 79 26 Z" fill="#F472B6" />
      </g>
    );
  }

  if (horns === "round-ears") {
    return (
      <g>
        <circle
          cx="34"
          cy="25"
          r="13"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
        />
        <circle cx="34" cy="25" r="7.5" fill="#F472B6" />
        <circle
          cx="86"
          cy="25"
          r="13"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
        />
        <circle cx="86" cy="25" r="7.5" fill="#F472B6" />
      </g>
    );
  }

  if (horns === "unicorn") {
    if (isSolidHat) return null; // Avoid awkward protrusion through solid hats
    return (
      <g>
        <polygon
          points="60,2 52,26 68,26"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line
          x1="55"
          y1="20"
          x2="65"
          y2="18"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />
        <line
          x1="56"
          y1="12"
          x2="64"
          y2="10"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  if (horns === "tuft") {
    if (isSolidHat) return null;
    return (
      <g fill={colorDark}>
        <path d="M 54 24 C 50 12, 58 4, 60 4 C 62 12, 60 20, 60 24 Z" />
        <path d="M 60 24 C 64 10, 72 6, 72 8 C 70 16, 66 22, 64 24 Z" />
        <path d="M 48 26 C 44 16, 48 10, 50 12 C 50 18, 52 22, 54 26 Z" />
      </g>
    );
  }

  if (horns === "dragon-horns") {
    return (
      <g>
        <path
          d="M 38 32 C 24 20, 14 6, 20 0 C 30 2, 40 18, 44 32 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1.8"
        />
        <path
          d="M 32 20 Q 25 15 22 7"
          stroke="#FBBF24"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M 82 32 C 96 20, 106 6, 100 0 C 90 2, 80 18, 76 32 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1.8"
        />
        <path
          d="M 88 20 Q 95 15 98 7"
          stroke="#FBBF24"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
    );
  }

  if (horns === "bunny-ears") {
    return (
      <g>
        <path
          d="M 36 30 C 26 14, 28 -4, 38 -4 C 48 -4, 48 16, 46 30 Z"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
        />
        <path
          d="M 37 24 C 32 12, 33 2, 38 2 C 43 2, 44 14, 43 24 Z"
          fill="#F472B6"
        />
        <path
          d="M 74 30 C 72 16, 72 -4, 82 -4 C 92 -4, 94 14, 84 30 Z"
          fill={colorBase}
          stroke={colorDark}
          strokeWidth="2"
        />
        <path
          d="M 77 24 C 76 14, 77 2, 82 2 C 87 2, 88 12, 83 24 Z"
          fill="#F472B6"
        />
      </g>
    );
  }

  if (horns === "sprout") {
    if (isSolidHat) return null;
    return (
      <g>
        <path
          d="M 60 26 C 60 18, 59 12, 60 8"
          stroke="#15803D"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 60 10 C 50 6, 46 14, 58 13 Z"
          fill="#22C55E"
          stroke="#15803D"
          strokeWidth="1.2"
        />
        <path
          d="M 60 8 C 70 4, 74 12, 62 11 Z"
          fill="#4ADE80"
          stroke="#15803D"
          strokeWidth="1.2"
        />
      </g>
    );
  }

  if (horns === "bat-wings") {
    return (
      <g fill="#1E293B" stroke="#0F172A" strokeWidth="1.5">
        <path d="M 30 36 C 14 26, 4 10, 10 4 C 14 14, 22 20, 24 16 C 26 24, 32 30, 36 34 Z" />
        <path d="M 90 36 C 106 26, 116 10, 110 4 C 106 14, 98 20, 96 16 C 94 24, 88 30, 84 34 Z" />
      </g>
    );
  }

  if (horns === "viking") {
    return (
      <g>
        <path
          d="M 32 30 C 18 24, 12 12, 14 4 C 20 12, 30 18, 38 24 Z"
          fill="#F8FAFC"
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <path
          d="M 88 30 C 102 24, 108 12, 106 4 C 100 12, 90 18, 82 24 Z"
          fill="#F8FAFC"
          stroke="#64748B"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  return null;
}

/**
 * Main Body Component with polished proportions
 */
export function AvatarBody({ bodyShape, gradId, colorDark, clipId, horns }) {
  return (
    <>
      {bodyShape === "dino" && (
        <g fill="#F59E0B" stroke="#D97706" strokeWidth="1.5">
          <polygon points="26,44 14,40 24,56" />
          <polygon points="23,60 10,58 21,72" />
          <polygon points="22,76 10,76 23,88" />
        </g>
      )}

      <g>
        {bodyShape === "blob" && (
          <path
            d="M 24 94 C 10 94 10 65 24 50 C 34 35 44 22 60 22 C 76 22 86 35 96 50 C 110 65 110 94 96 94 C 82 102 38 102 24 94 Z"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "bean" && (
          <rect
            x="25"
            y="22"
            width="70"
            height="78"
            rx="35"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "cyclops" && (
          <path
            d="M 22 95 C 16 80 32 50 46 28 C 52 18 68 18 74 28 C 88 50 104 80 98 95 C 90 104 30 104 22 95 Z"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "squircle" && (
          <rect
            x="22"
            y="24"
            width="76"
            height="76"
            rx="24"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "ghost" && (
          <path
            d="M 24 60 C 24 24 96 24 96 60 L 96 88 Q 86 82 78 92 Q 70 100 60 90 Q 50 82 42 92 Q 34 100 24 88 Z"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "dino" && (
          <rect
            x="24"
            y="24"
            width="72"
            height="76"
            rx="32"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "star" && (
          <path
            d="M 60 18 C 63 18 68 30 73 36 C 80 38 93 39 95 43 C 97 47 89 57 87 63 C 90 70 97 82 94 86 C 90 89 78 85 71 86 C 66 92 62 101 59 101 C 55 101 51 92 46 86 C 39 85 27 89 23 86 C 20 82 27 70 30 63 C 28 57 20 47 22 43 C 24 39 37 38 44 36 C 49 30 54 18 60 18 Z"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}

        {bodyShape === "egg" && (
          <ellipse
            cx="60"
            cy="62"
            rx="37"
            ry="41"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
          />
        )}

        {bodyShape === "triangle" && (
          <path
            d="M 46 26 C 52 17 68 17 74 26 L 98 84 C 102 92 97 100 88 100 L 32 100 C 23 100 18 92 22 84 Z"
            fill={`url(#${gradId})`}
            stroke={colorDark}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}

        {bodyShape === "cat" && (
          <>
            <path
              d="M 28 46 C 20 28 32 20 42 28 C 50 24 70 24 78 28 C 88 20 100 28 92 46 C 104 60 104 88 94 96 C 82 103 38 103 26 96 C 16 88 16 60 28 46 Z"
              fill={`url(#${gradId})`}
              stroke={colorDark}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Show inner ears when no other full horn is selected */}
            {horns === "none" && (
              <g>
                <path
                  d="M 28 38 L 24 24 L 38 27 Z"
                  fill="#F472B6"
                  opacity="0.85"
                />
                <path
                  d="M 92 38 L 96 24 L 82 27 Z"
                  fill="#F472B6"
                  opacity="0.85"
                />
              </g>
            )}
          </>
        )}

        {/* Top Gloss Highlight safely clipped inside body contour */}
        <g clipPath={clipId ? `url(#${clipId})` : undefined}>
          <path
            d="M 38 28 C 45 25 75 25 82 28 C 76 34 44 34 38 28 Z"
            fill="#FFFFFF"
            opacity="0.3"
          />
        </g>
      </g>
    </>
  );
}

/**
 * Body patterns positioned on the chest/tummy to avoid mouth overlaps
 */
export function AvatarPattern({ bodyPattern, colorDark }) {
  if (bodyPattern === "belly") {
    return (
      <ellipse cx="60" cy="80" rx="23" ry="15" fill="#FFFFFF" opacity="0.35" />
    );
  }

  if (bodyPattern === "spots") {
    return (
      <g fill="#000000" opacity="0.15">
        <circle cx="36" cy="46" r="4.5" />
        <circle cx="84" cy="44" r="5" />
        <circle cx="40" cy="86" r="5.5" />
        <circle cx="80" cy="84" r="4" />
      </g>
    );
  }

  if (bodyPattern === "stripes") {
    return (
      <g stroke={colorDark} strokeWidth="3" opacity="0.4" strokeLinecap="round">
        <line x1="38" y1="42" x2="50" y2="42" />
        <line x1="70" y1="42" x2="82" y2="42" />
        <line x1="34" y1="84" x2="48" y2="84" />
        <line x1="72" y1="84" x2="86" y2="84" />
      </g>
    );
  }

  if (bodyPattern === "star") {
    return (
      <path
        d="M 60 77 L 62.5 82 L 68 83 L 64 87 L 65 92 L 60 89.5 L 55 92 L 56 87 L 52 83 L 57.5 82 Z"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="1"
      />
    );
  }

  if (bodyPattern === "heart") {
    return (
      <path
        d="M 60 92 C 48 83 50 74 56 74 C 59 74 60 76.5 60 76.5 C 60 76.5 61 74 64 74 C 70 74 72 83 60 92 Z"
        fill="#EC4899"
        stroke="#DB2777"
        strokeWidth="1.2"
        opacity="0.9"
      />
    );
  }

  if (bodyPattern === "lightning") {
    return (
      <polygon
        points="61,76 54,84 59,84 56,94 66,83 60,83"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="1.2"
      />
    );
  }

  if (bodyPattern === "scales") {
    return (
      <g stroke={colorDark} strokeWidth="2" opacity="0.45" fill="none">
        <path d="M 47 79 Q 53 84 60 79" />
        <path d="M 60 79 Q 67 84 73 79" />
        <path d="M 53 86 Q 60 91 67 86" />
      </g>
    );
  }

  if (bodyPattern === "tie-dye") {
    return (
      <g
        stroke="#FFFFFF"
        strokeWidth="2.5"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      >
        <circle cx="60" cy="82" r="6" />
        <circle cx="60" cy="82" r="12" />
        <circle cx="60" cy="82" r="18" strokeDasharray="3 4" />
      </g>
    );
  }

  return null;
}

/**
 * Eyes component
 * - Scaled and centered to guarantee no overlap with mouths or cheeks
 * - Blue tears for crying-laughing to contrast with rosy cheeks
 */
export function AvatarEyes({ eyes, bodyColor, colorLight, safeId }) {
  if (eyes === "cyclops") {
    return (
      <g>
        <circle
          cx="60"
          cy="46"
          r="16.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.8"
        />
        <circle
          cx="60"
          cy="46"
          r="9.5"
          fill={bodyColor === "cyan" ? "#8B5CF6" : "#06B6D4"}
        />
        <circle cx="60" cy="46" r="6" fill="#0F172A" />
        <circle cx="56.5" cy="42.5" r="2.8" fill="#FFFFFF" />
        <circle cx="62.5" cy="48.5" r="1.3" fill="#FFFFFF" />
      </g>
    );
  }

  if (eyes === "sparkle") {
    return (
      <g>
        <circle
          cx="44"
          cy="51"
          r="10.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="44" cy="51" r="7" fill="#0F172A" />
        <circle cx="42" cy="48" r="2.8" fill="#FFFFFF" />
        <circle cx="46" cy="53" r="1.4" fill="#FFFFFF" />

        <circle
          cx="76"
          cy="51"
          r="10.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="76" cy="51" r="7" fill="#0F172A" />
        <circle cx="74" cy="48" r="2.8" fill="#FFFFFF" />
        <circle cx="78" cy="53" r="1.4" fill="#FFFFFF" />
      </g>
    );
  }

  if (eyes === "happy") {
    return (
      <g stroke="#0F172A" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M 37 53 Q 45 41 53 53" />
        <path d="M 67 53 Q 75 41 83 53" />
      </g>
    );
  }

  if (eyes === "wink") {
    return (
      <g>
        <circle
          cx="44"
          cy="51"
          r="10.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="44" cy="51" r="7" fill="#0F172A" />
        <circle cx="42" cy="48" r="2.8" fill="#FFFFFF" />
        <circle cx="46" cy="53" r="1.4" fill="#FFFFFF" />

        <path
          d="M 67 51 Q 75 43 83 51"
          stroke="#0F172A"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  if (eyes === "cool-shades") {
    return (
      <g>
        <path
          d="M 33 45 C 33 41, 54 41, 56 45 L 56 55 C 56 61, 35 61, 33 55 Z"
          fill={`url(#shades-${safeId})`}
          stroke="#0F172A"
          strokeWidth="2"
        />
        <path
          d="M 87 45 C 87 41, 66 41, 64 45 L 64 55 C 64 61, 85 61, 87 55 Z"
          fill={`url(#shades-${safeId})`}
          stroke="#0F172A"
          strokeWidth="2"
        />
        <line
          x1="56"
          y1="47"
          x2="64"
          y2="47"
          stroke="#0F172A"
          strokeWidth="3"
        />
        <line
          x1="37"
          y1="45"
          x2="48"
          y2="57"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />
        <line
          x1="68"
          y1="45"
          x2="79"
          y2="57"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
    );
  }

  if (eyes === "nerd-glasses") {
    return (
      <g>
        <circle
          cx="44"
          cy="51"
          r="10.5"
          fill="rgba(255,255,255,0.4)"
          stroke="#0F172A"
          strokeWidth="2.8"
        />
        <circle cx="44" cy="51" r="5" fill="#0F172A" />
        <circle cx="42" cy="49" r="1.8" fill="#FFFFFF" />

        <circle
          cx="76"
          cy="51"
          r="10.5"
          fill="rgba(255,255,255,0.4)"
          stroke="#0F172A"
          strokeWidth="2.8"
        />
        <circle cx="76" cy="51" r="5" fill="#0F172A" />
        <circle cx="74" cy="49" r="1.8" fill="#FFFFFF" />

        <line
          x1="54.5"
          y1="51"
          x2="65.5"
          y2="51"
          stroke="#0F172A"
          strokeWidth="3"
        />
      </g>
    );
  }

  if (eyes === "dizzy") {
    return (
      <g stroke="#0F172A" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M 44 51 A 2 2 0 0 1 42 49 A 4 4 0 0 1 46 47 A 6 6 0 0 1 48 53 A 8 8 0 0 1 40 55" />
        <path d="M 76 51 A 2 2 0 0 1 74 49 A 4 4 0 0 1 78 47 A 6 6 0 0 1 80 53 A 8 8 0 0 1 72 55" />
      </g>
    );
  }

  if (eyes === "stars") {
    return (
      <g>
        <circle
          cx="44"
          cy="51"
          r="9.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <polygon
          points="44,45 46,49 50,50 47,53 48,57 44,54 40,57 41,53 38,50 42,49"
          fill="#FACC15"
          stroke="#EAB308"
          strokeWidth="0.8"
        />

        <circle
          cx="76"
          cy="51"
          r="9.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <polygon
          points="76,45 78,49 82,50 79,53 80,57 76,54 72,57 73,53 70,50 74,49"
          fill="#FACC15"
          stroke="#EAB308"
          strokeWidth="0.8"
        />
      </g>
    );
  }

  if (eyes === "sleepy") {
    return (
      <g>
        <circle
          cx="44"
          cy="51"
          r="8.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="44" cy="53" r="4.2" fill="#0F172A" />
        <path
          d="M 35 50 Q 44 54 53 50 Z"
          fill={colorLight}
          stroke="#0F172A"
          strokeWidth="2"
        />

        <circle
          cx="76"
          cy="51"
          r="8.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="76" cy="53" r="4.2" fill="#0F172A" />
        <path
          d="M 67 50 Q 76 54 85 50 Z"
          fill={colorLight}
          stroke="#0F172A"
          strokeWidth="2"
        />
      </g>
    );
  }

  if (eyes === "laser") {
    return (
      <g>
        <rect
          x="31"
          y="45"
          width="58"
          height="12"
          rx="4"
          fill="#0F172A"
          stroke="#334155"
          strokeWidth="2"
        />
        <rect x="34" y="47.5" width="52" height="7" rx="2" fill="#EF4444" />
        <rect x="42" y="49" width="36" height="3" rx="1" fill="#FEF08A" />
      </g>
    );
  }

  if (eyes === "hearts") {
    return (
      <g>
        <path
          d="M 44 58 C 35 50 37 42 42 42 C 45 42 45 44 44 44 C 44 44 45 42 48 42 C 53 42 55 50 44 58 Z"
          fill="#F43F5E"
          stroke="#9F1239"
          strokeWidth="1.5"
        />
        <path
          d="M 76 58 C 67 50 69 42 74 42 C 77 42 77 44 76 44 C 76 44 77 42 80 42 C 85 42 87 50 76 58 Z"
          fill="#F43F5E"
          stroke="#9F1239"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  if (eyes === "pirate-patch") {
    return (
      <g>
        <line
          x1="28"
          y1="43"
          x2="62"
          y2="57"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <line
          x1="62"
          y1="57"
          x2="88"
          y2="39"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <ellipse
          cx="44"
          cy="51"
          rx="9.5"
          ry="10.5"
          fill="#0F172A"
          stroke="#334155"
          strokeWidth="2"
        />
        <polygon points="44,47 47,52 44,55 41,52" fill="#94A3B8" />
        <circle
          cx="76"
          cy="51"
          r="10"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="76" cy="51" r="6" fill="#0F172A" />
        <circle cx="74" cy="48" r="2.5" fill="#FFFFFF" />
      </g>
    );
  }

  if (eyes === "cute-big") {
    return (
      <g>
        <ellipse
          cx="43"
          cy="50"
          rx="11"
          ry="12.5"
          fill="#0F172A"
          stroke="#020617"
          strokeWidth="2"
        />
        <ellipse cx="43" cy="52.5" rx="8" ry="7" fill="#8B5CF6" />
        <circle cx="40.5" cy="45.5" r="4" fill="#FFFFFF" />
        <circle cx="46.5" cy="53.5" r="2" fill="#FFFFFF" />
        <ellipse
          cx="77"
          cy="50"
          rx="11"
          ry="12.5"
          fill="#0F172A"
          stroke="#020617"
          strokeWidth="2"
        />
        <ellipse cx="77" cy="52.5" rx="8" ry="7" fill="#8B5CF6" />
        <circle cx="74.5" cy="45.5" r="4" fill="#FFFFFF" />
        <circle cx="80.5" cy="53.5" r="2" fill="#FFFFFF" />
      </g>
    );
  }

  if (eyes === "crying-laughing") {
    return (
      <g>
        <g
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <polyline points="37,47 48,52 37,57" />
          <polyline points="83,47 72,52 83,57" />
        </g>
        {/* Lágrimas dinámicas estilo emoji brotando hacia afuera con brillo */}
        <path
          d="M 39 55 C 36 53, 29 57, 30 62 C 31 66, 37 66, 39 62 C 40 59, 41 57, 39 55 Z"
          fill="#38BDF8"
          stroke="#0284C7"
          strokeWidth="1"
          opacity="0.95"
        />
        <circle cx="34" cy="62" r="1.2" fill="#FFFFFF" opacity="0.9" />

        <path
          d="M 81 55 C 84 53, 91 57, 90 62 C 89 66, 83 66, 81 62 C 80 59, 79 57, 81 55 Z"
          fill="#38BDF8"
          stroke="#0284C7"
          strokeWidth="1"
          opacity="0.95"
        />
        <circle cx="86" cy="62" r="1.2" fill="#FFFFFF" opacity="0.9" />
      </g>
    );
  }

  return null;
}

/**
 * Mouth component
 * - Balanced vertical positions to prevent collisions with eyes above or torso below
 * - Bubblegum resized so it doesn't cover the right eye
 */
export function AvatarMouth({ mouth }) {
  if (mouth === "toothy-grin") {
    return (
      <g>
        <path
          d="M 45 68 Q 60 83 75 68 Q 60 74 45 68 Z"
          fill="#450A0A"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <rect x="52" y="69" width="5" height="4.5" rx="1.5" fill="#FFFFFF" />
        <rect x="63" y="69" width="5" height="4.5" rx="1.5" fill="#FFFFFF" />
      </g>
    );
  }

  if (mouth === "silly-tongue") {
    return (
      <g>
        <path
          d="M 45 68 Q 60 80 75 68 Z"
          fill="#450A0A"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <path
          d="M 58 72 C 58 72, 62 83, 68 83 C 74 83, 74 75, 70 70 Z"
          fill="#FB7185"
          stroke="#E11D48"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  if (mouth === "fangs") {
    return (
      <g>
        <path
          d="M 46 71 Q 60 81 74 71 Q 60 74 46 71 Z"
          fill="#450A0A"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <polygon points="50,74 52,68 54,74" fill="#FFFFFF" />
        <polygon points="66,74 68,68 70,74" fill="#FFFFFF" />
      </g>
    );
  }

  if (mouth === "big-smile") {
    return (
      <g>
        <path
          d="M 45 68 Q 60 85 75 68 Z"
          fill="#450A0A"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <path d="M 51 77 Q 60 71 69 77 Q 60 83 51 77 Z" fill="#F43F5E" />
      </g>
    );
  }

  if (mouth === "cute-cat") {
    return (
      <path
        d="M 48 70 Q 54 75 60 71 Q 66 75 72 70"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    );
  }

  if (mouth === "surprised") {
    return (
      <ellipse
        cx="60"
        cy="75"
        rx="6"
        ry="7"
        fill="#450A0A"
        stroke="#0F172A"
        strokeWidth="2.5"
      />
    );
  }

  if (mouth === "smirk") {
    return (
      <path
        d="M 48 72 Q 62 70 74 66"
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    );
  }

  if (mouth === "bubblegum") {
    return (
      <g>
        <ellipse cx="60" cy="74" rx="4" ry="3" fill="#450A0A" />
        <circle
          cx="67"
          cy="74"
          r="9.5"
          fill="#F472B6"
          stroke="#DB2777"
          strokeWidth="1.8"
          opacity="0.9"
        />
        <ellipse
          cx="64"
          cy="70"
          rx="3"
          ry="1.5"
          fill="#FFFFFF"
          opacity="0.75"
        />
      </g>
    );
  }

  if (mouth === "mustache") {
    return (
      <g>
        <path
          d="M 48 75 Q 60 79 72 75"
          stroke="#450A0A"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M 60 73 C 56 68 42 68 38 74 C 44 78 54 77 60 75 C 66 77 76 78 82 74 C 78 68 64 68 60 73 Z"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
      </g>
    );
  }

  if (mouth === "open-laugh") {
    return (
      <g>
        <path
          d="M 45 68 C 45 85, 75 85, 75 68 Z"
          fill="#881337"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <path
          d="M 48 68 Q 60 72 72 68 L 72 71 Q 60 75 48 71 Z"
          fill="#FFFFFF"
        />
        <circle cx="60" cy="79" r="5.5" fill="#F43F5E" />
      </g>
    );
  }

  if (mouth === "whistle") {
    return (
      <g>
        <circle
          cx="60"
          cy="72"
          r="5"
          fill="#450A0A"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <path
          d="M 72 70 L 76 66 L 76 72"
          stroke="#38BDF8"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="72" cy="70" r="1.5" fill="#38BDF8" />
      </g>
    );
  }

  if (mouth === "pacifier") {
    return (
      <g>
        <ellipse
          cx="60"
          cy="74"
          rx="9"
          ry="6"
          fill="#06B6D4"
          stroke="#0891B2"
          strokeWidth="2"
        />
        <circle cx="60" cy="74" r="4" fill="#FACC15" />
        <path
          d="M 54 77 Q 60 84 66 77"
          stroke="#FDE047"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return null;
}

/**
 * Accessories component
 * - Bow-tie moved to neck collar (y=83) instead of floor level
 * - Golden chain medallion rests on chest (y=91) instead of ground level
 * - Hats aligned gracefully
 */
export function AvatarAccessory({ accessory }) {
  if (accessory === "party-hat") {
    return (
      <g>
        <polygon
          points="60,2 45,28 75,28"
          fill="#EC4899"
          stroke="#BE185D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M 50 20 L 70 20" stroke="#FACC15" strokeWidth="2.5" />
        <path d="M 55 11 L 65 11" stroke="#38BDF8" strokeWidth="2.5" />
        <circle
          cx="60"
          cy="2"
          r="4.5"
          fill="#FACC15"
          stroke="#EAB308"
          strokeWidth="1"
        />
      </g>
    );
  }

  if (accessory === "cap") {
    return (
      <g>
        <path
          d="M 34 26 C 34 14, 86 14, 86 26 Z"
          fill="#EF4444"
          stroke="#B91C1C"
          strokeWidth="2"
        />
        <path
          d="M 64 26 C 78 26, 96 22, 102 26 C 96 30, 80 30, 64 27 Z"
          fill="#B91C1C"
          stroke="#991B1B"
          strokeWidth="1.5"
        />
        <circle cx="60" cy="14" r="2.5" fill="#FFFFFF" />
      </g>
    );
  }

  if (accessory === "headphones") {
    return (
      <g>
        <path
          d="M 22 52 C 22 18, 98 18, 98 52"
          stroke="#1E293B"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="44"
          width="9"
          height="20"
          rx="4"
          fill="#06B6D4"
          stroke="#0891B2"
          strokeWidth="2"
        />
        <rect
          x="95"
          y="44"
          width="9"
          height="20"
          rx="4"
          fill="#06B6D4"
          stroke="#0891B2"
          strokeWidth="2"
        />
      </g>
    );
  }

  if (accessory === "crown") {
    return (
      <g>
        <polygon
          points="40,24 44,10 52,18 60,8 68,18 76,10 80,24"
          fill="#FACC15"
          stroke="#D97706"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="11" r="2" fill="#EF4444" />
        <circle cx="60" cy="9" r="2.5" fill="#3B82F6" />
        <circle cx="76" cy="11" r="2" fill="#EF4444" />
      </g>
    );
  }

  if (accessory === "bow-tie") {
    return (
      <g>
        <polygon
          points="60,83 49,76 49,90"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="1.5"
        />
        <polygon
          points="60,83 71,76 71,90"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="1.5"
        />
        <circle cx="60" cy="83" r="3.5" fill="#FACC15" />
      </g>
    );
  }

  if (accessory === "halo") {
    return (
      <ellipse
        cx="60"
        cy="12"
        rx="24"
        ry="6"
        fill="none"
        stroke="#FDE047"
        strokeWidth="3.5"
        opacity="0.9"
        style={{ filter: "drop-shadow(0 0 4px #FACC15)" }}
      />
    );
  }

  if (accessory === "flower") {
    return (
      <g transform="translate(86, 24)">
        <circle cx="0" cy="-6" r="4.5" fill="#F472B6" />
        <circle cx="6" cy="-2" r="4.5" fill="#F472B6" />
        <circle cx="4" cy="5" r="4.5" fill="#F472B6" />
        <circle cx="-4" cy="5" r="4.5" fill="#F472B6" />
        <circle cx="-6" cy="-2" r="4.5" fill="#F472B6" />
        <circle cx="0" cy="0" r="3.5" fill="#FACC15" />
      </g>
    );
  }

  if (accessory === "wizard-hat") {
    return (
      <g>
        <ellipse
          cx="60"
          cy="26"
          rx="30"
          ry="7"
          fill="#312E81"
          stroke="#1E1B4B"
          strokeWidth="2"
        />
        <path
          d="M 38 24 Q 52 14 56 -6 Q 66 12 82 24 Z"
          fill="#4338CA"
          stroke="#312E81"
          strokeWidth="2"
        />
        <polygon
          points="56,6 57,9 60,9 58,11 59,14 56,12 53,14 54,11 52,9 55,9"
          fill="#FACC15"
        />
        <circle cx="66" cy="18" r="2" fill="#FDE047" />
      </g>
    );
  }

  if (accessory === "pirate-hat") {
    return (
      <g>
        <path
          d="M 28 26 C 24 10, 46 6, 60 12 C 74 6, 96 10, 92 26 C 80 22, 40 22, 28 26 Z"
          fill="#0F172A"
          stroke="#334155"
          strokeWidth="2"
        />
        <circle cx="60" cy="18" r="3" fill="#FFFFFF" />
        <line
          x1="56"
          y1="21"
          x2="64"
          y2="21"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
      </g>
    );
  }

  if (accessory === "chef-hat") {
    return (
      <g>
        <rect
          x="42"
          y="20"
          width="36"
          height="7"
          rx="2"
          fill="#F1F5F9"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        <path
          d="M 42 20 C 32 14, 38 -2, 50 6 C 54 -6, 66 -6, 70 6 C 82 -2, 88 14, 78 20 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.8"
        />
      </g>
    );
  }

  if (accessory === "bandana") {
    return (
      <g>
        <path
          d="M 28 36 Q 60 28 92 36 L 91 42 Q 60 34 29 42 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1.5"
        />
        <path
          d="M 91 38 Q 102 36 106 44 L 102 46 Q 94 40 90 42 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1"
        />
        <circle
          cx="60"
          cy="34"
          r="3"
          fill="#FEF08A"
          stroke="#CA8A04"
          strokeWidth="1"
        />
      </g>
    );
  }

  if (accessory === "golden-chain") {
    return (
      <g>
        <path
          d="M 40 79 Q 60 97 80 79"
          stroke="#FACC15"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 3px #EAB308)" }}
        />
        <circle
          cx="60"
          cy="91"
          r="6"
          fill="#FACC15"
          stroke="#CA8A04"
          strokeWidth="1.5"
        />
        <text
          x="60"
          y="94"
          textAnchor="middle"
          fontSize="8"
          fontWeight="900"
          fill="#78350F"
          fontFamily="sans-serif"
        >
          M
        </text>
      </g>
    );
  }

  if (accessory === "coffee-mug") {
    return (
      <g transform="translate(86, 70)">
        <rect
          x="0"
          y="0"
          width="14"
          height="18"
          rx="3"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.8"
        />
        <path
          d="M 14 4 C 20 4, 20 14, 14 14"
          stroke="#0F172A"
          strokeWidth="2"
          fill="none"
        />
        <path d="M 7 11 C 3 8 4 5 7 7 C 10 5 11 8 7 11 Z" fill="#EF4444" />
        <path
          d="M 4 -2 Q 2 -6 5 -9"
          stroke="#94A3B8"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 9 -2 Q 11 -6 8 -9"
          stroke="#94A3B8"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return null;
}
