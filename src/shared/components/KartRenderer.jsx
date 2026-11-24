import React from "react";
import CustomAvatar from "./CustomAvatar";
import { getSeasonTheme } from "../utils/seasonTheme";

const KartRenderer = React.memo(function KartRenderer({
  pieces = {},
  avatar = "😎",
  avatarConfig = null,
  kartColor = "#ef4444",
  isBoosting = false,
  isFinished = false,
  streak = 0,
  vertical = false,
  className = "",
  style = {},
  children,
}) {
  const counterRotate = vertical ? { transform: "rotate(90deg)" } : {};
  const seasonTheme = getSeasonTheme();
  const sticker = seasonTheme.kartSticker;
  let streakLevel = 0;
  if (streak >= 6) streakLevel = 3;
  else if (streak >= 4) streakLevel = 2;
  else if (streak >= 2) streakLevel = 1;

  return (
    <div
      className={`kart-wrapper ${isBoosting ? "boosting" : ""} ${streakLevel > 0 ? `streak-active streak-level-${streakLevel}` : ""} ${vertical ? "is-vertical" : ""} ${className}`}
      style={style}
    >
      <div
        className={`kart-body ${pieces.chasis || ""}`}
        style={{ backgroundColor: kartColor }}
      >
        {sticker && (
          <div className="absolute -top-2 -right-1 text-[11px] select-none pointer-events-none drop-shadow filter">
            {sticker}
          </div>
        )}
        {pieces.efecto && <div className={`kart-efecto ${pieces.efecto}`} />}
        {isBoosting && <div className={`nitro-flame ${pieces.motor || ""}`} />}
        <div className={`kart-tire front-left ${pieces.llantas || ""}`} />
        <div className={`kart-tire front-right ${pieces.llantas || ""}`} />
        <div className={`kart-tire rear-left ${pieces.llantas || ""}`} />
        <div className={`kart-tire rear-right ${pieces.llantas || ""}`} />
        {pieces.aleron && <div className={`kart-aleron ${pieces.aleron}`} />}
        {pieces.parachoques && (
          <div className={`kart-parachoques ${pieces.parachoques}`} />
        )}
        <div
          className={`kart-driver ${pieces.turbo || ""} ${isFinished ? "animate-bounce" : ""} ${isBoosting ? "animate-pulse" : ""}`}
        >
          <div style={counterRotate}>
            {avatarConfig ? (
              <CustomAvatar
                config={avatarConfig}
                className="w-8 h-8 md:w-10 md:h-10 border-none bg-transparent"
              />
            ) : (
              <CustomAvatar
                seed={typeof avatar === "string" ? avatar : "driver"}
                className="w-8 h-8 md:w-10 md:h-10 border-none bg-transparent"
              />
            )}
          </div>
        </div>

        {streakLevel > 0 && (
          <div className="electric-rays-container">
            <div className="electric-ray ray-1" />
            <div className="electric-ray ray-2" />
            <div className="electric-ray ray-3" />
            <div className="electric-ray ray-4" />
          </div>
        )}
      </div>
      {vertical ? (
        <div style={{ transform: "rotate(90deg)" }}>{children}</div>
      ) : (
        children
      )}
    </div>
  );
});

export default KartRenderer;
