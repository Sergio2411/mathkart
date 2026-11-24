import React from "react";
import QuizizzAvatar, {
  QUIZIZZ_COLORS,
  COLOR_MAP,
  QUIZIZZ_PRESETS,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
} from "./QuizizzAvatar";

// Backward-compatible COLORS
const COLORS = {
  skin: ["#ffdbac", "#f1c27d", "#e0ac69", "#8d5524", "#c68642", "#e8bea6"],
  hair: [
    "#090806",
    "#2c222b",
    "#71635a",
    "#b7a69e",
    "#d6c4c2",
    "#cabfb1",
    "#dcd0ba",
    "#fff5e1",
    "#e6cea8",
    "#e5c8a8",
    "#debc99",
    "#b89778",
    "#a56b46",
    "#b55239",
    "#8d4a43",
    "#91553d",
    "#533d32",
    "#3b3024",
    "#554838",
    "#4e433f",
    "#504444",
  ],
  shirt: [
    "#EF4444",
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#1F2937",
    "#ffffff",
  ],
};

const CustomAvatar = React.memo(function CustomAvatar({
  config = null,
  seed = "",
  className = "w-16 h-16",
  animated = false,
  shadow = true,
}) {
  // If config is specifically the old human format (has skinColor and no Quizizz keys)
  if (config && config.skinColor && !config.bodyShape) {
    const {
      skinColor = COLORS.skin[0],
      hairStyle = "short",
      hairColor = COLORS.hair[0],
      eyes = "normal",
      mouth = "smile",
      shirtColor = COLORS.shirt[0],
      accessory = "none",
    } = config;

    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full bg-gray-200 border-2 border-white shadow-inner ${className}`}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M 10 100 C 10 60, 90 60, 90 100 Z" fill={shirtColor} />
          <circle cx="50" cy="45" r="30" fill={skinColor} />
          {hairStyle === "short" && (
            <path
              d="M 15 45 C 15 10, 85 10, 85 45 C 70 30, 30 30, 15 45 Z"
              fill={hairColor}
            />
          )}
          {hairStyle === "spiky" && (
            <path
              d="M 20 40 L 30 15 L 40 30 L 50 10 L 60 30 L 70 15 L 80 40 C 70 20, 30 20, 20 40 Z"
              fill={hairColor}
            />
          )}
          {hairStyle === "curly" && (
            <path
              d="M 15 45 Q 15 20 35 15 Q 50 0 65 15 Q 85 20 85 45 Q 70 35 65 45 Q 50 25 35 45 Q 30 35 15 45 Z"
              fill={hairColor}
            />
          )}
          {hairStyle === "long" && (
            <path
              d="M 20 45 C 20 15, 80 15, 80 45 L 85 80 C 75 75, 75 90, 70 80 L 65 45 C 50 25, 35 45, 30 80 C 25 90, 25 75, 15 80 Z"
              fill={hairColor}
            />
          )}
          {eyes === "normal" && (
            <>
              <circle cx="38" cy="40" r="4" fill="#000" />
              <circle cx="62" cy="40" r="4" fill="#000" />
              <circle cx="39" cy="39" r="1.5" fill="#fff" />
              <circle cx="63" cy="39" r="1.5" fill="#fff" />
            </>
          )}
          {eyes === "happy" && (
            <>
              <path
                d="M 32 40 Q 38 34 44 40"
                stroke="#000"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 56 40 Q 62 34 68 40"
                stroke="#000"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
          {eyes === "cool" && (
            <>
              <rect x="30" y="35" width="40" height="10" rx="3" fill="#111" />
              <path d="M 35 35 L 40 45 L 45 35 Z" fill="#333" />
              <path d="M 55 35 L 60 45 L 65 35 Z" fill="#333" />
              <path d="M 48 35 L 52 35" stroke="#111" strokeWidth="2" />
            </>
          )}
          {mouth === "smile" && (
            <path
              d="M 40 55 Q 50 65 60 55"
              stroke="#000"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          )}
          {mouth === "neutral" && (
            <path
              d="M 42 58 L 58 58"
              stroke="#000"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          )}
          {mouth === "open" && <path d="M 40 55 Q 50 70 60 55 Z" fill="#600" />}
          {accessory === "glasses" && (
            <>
              <circle
                cx="38"
                cy="40"
                r="8"
                stroke="#333"
                strokeWidth="2"
                fill="rgba(255,255,255,0.2)"
              />
              <circle
                cx="62"
                cy="40"
                r="8"
                stroke="#333"
                strokeWidth="2"
                fill="rgba(255,255,255,0.2)"
              />
              <path d="M 46 40 L 54 40" stroke="#333" strokeWidth="2" />
            </>
          )}
          {accessory === "hat" && (
            <>
              <path d="M 15 25 L 85 25 L 85 30 L 15 30 Z" fill="#EF4444" />
              <path
                d="M 25 10 C 25 -5, 75 -5, 75 10 L 75 25 L 25 25 Z"
                fill="#EF4444"
              />
              <circle cx="50" cy="5" r="4" fill="#3B82F6" />
            </>
          )}
          {accessory === "crown" && (
            <path
              d="M 25 25 L 20 5 L 35 15 L 50 0 L 65 15 L 80 5 L 75 25 Z"
              fill="#F59E0B"
            />
          )}
        </svg>
      </div>
    );
  }

  // Quizizz Monster Avatar
  return (
    <QuizizzAvatar
      config={config}
      seed={seed}
      className={className}
      animated={animated}
      shadow={shadow}
    />
  );
});

export default CustomAvatar;

export {
  QuizizzAvatar,
  QUIZIZZ_COLORS,
  COLOR_MAP,
  QUIZIZZ_PRESETS,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
};
