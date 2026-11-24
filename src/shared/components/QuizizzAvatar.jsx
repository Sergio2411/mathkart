import React, { useId } from "react";
import {
  QUIZIZZ_COLORS,
  COLOR_MAP,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
  QUIZIZZ_PRESETS,
  getQuizizzAvatarFromSeed,
} from "./avatar/quizizzAvatarConstants";
import {
  BodyClipElement,
  AvatarCheeks,
  AvatarHorns,
  AvatarBody,
  AvatarPattern,
  AvatarEyes,
  AvatarMouth,
  AvatarAccessory,
} from "./avatar/AvatarParts";

// Re-export all constants and utilities for backwards compatibility
export {
  QUIZIZZ_COLORS,
  COLOR_MAP,
  SHAPES,
  PATTERNS,
  EYES,
  MOUTHS,
  HORNS,
  ACCESSORIES,
  QUIZIZZ_PRESETS,
};

const QuizizzAvatar = React.memo(function QuizizzAvatar({
  config,
  seed = "",
  className = "w-16 h-16",
  animated = false,
  shadow = true,
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  // If no config is provided or empty, resolve from seed
  const finalConfig = React.useMemo(() => {
    if (config && config.bodyShape) {
      return config;
    }
    return getQuizizzAvatarFromSeed(seed || "monster");
  }, [config, seed]);

  const {
    bodyShape = "blob",
    bodyColor = "purple",
    bodyPattern = "none",
    eyes = "cyclops",
    mouth = "toothy-grin",
    horns = "antennae",
    accessory = "none",
  } = finalConfig;

  const colorObj = COLOR_MAP[bodyColor] || QUIZIZZ_COLORS[0];
  const { base: colorBase, light: colorLight, dark: colorDark } = colorObj;

  const gradId = `q-grad-${safeId}`;
  const darkGradId = `q-dgrad-${safeId}`;
  const specId = `q-spec-${safeId}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${animated ? "transition-transform hover:scale-105 active:scale-95" : ""} ${className}`}
      style={{ overflow: "visible" }}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full overflow-visible drop-shadow-md"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main Body Gradient */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colorLight} />
            <stop offset="100%" stopColor={colorBase} />
          </linearGradient>

          {/* Shading Gradient */}
          <linearGradient id={darkGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colorBase} />
            <stop offset="100%" stopColor={colorDark} />
          </linearGradient>

          {/* Horn / Highlight Gradient */}
          <linearGradient id={specId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Sunglasses Sheen */}
          <linearGradient
            id={`shades-${safeId}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="60%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          {/* Body Silhouette Clip for Patterns and Highlights */}
          <clipPath id={`clip-${safeId}`}>
            <BodyClipElement bodyShape={bodyShape} />
          </clipPath>
        </defs>

        {/* --- SHADOW --- */}
        {shadow && (
          <ellipse
            cx="60"
            cy="106"
            rx="36"
            ry="7"
            fill="#000000"
            opacity="0.25"
          />
        )}

        {/* --- HORNS / EARS (Layered Behind Head) --- */}
        <AvatarHorns
          horns={horns}
          colorBase={colorBase}
          colorDark={colorDark}
          bodyShape={bodyShape}
          accessory={accessory}
        />

        {/* --- MAIN BODY --- */}
        <AvatarBody
          bodyShape={bodyShape}
          gradId={gradId}
          colorDark={colorDark}
          clipId={`clip-${safeId}`}
          horns={horns}
        />

        {/* --- BODY PATTERNS (Clipped inside body shape) --- */}
        <g clipPath={`url(#clip-${safeId})`}>
          <AvatarPattern bodyPattern={bodyPattern} colorDark={colorDark} />
        </g>

        {/* --- CHEEK BLUSH (Positioned per body shape) --- */}
        <AvatarCheeks bodyShape={bodyShape} />

        {/* --- EYES --- */}
        <AvatarEyes
          eyes={eyes}
          bodyColor={bodyColor}
          colorLight={colorLight}
          safeId={safeId}
        />

        {/* --- MOUTHS --- */}
        <AvatarMouth mouth={mouth} />

        {/* --- ACCESSORIES (In Front) --- */}
        <AvatarAccessory accessory={accessory} />
      </svg>
    </div>
  );
});

export default QuizizzAvatar;
