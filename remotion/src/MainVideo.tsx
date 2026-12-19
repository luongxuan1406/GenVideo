import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Loop,
  Sequence,
  Series,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AtmosphereOverride,
  BgmMood,
  CameraFraming,
  HookStyle,
  LightingMood,
  PoseType,
  ProjectData,
  RenderMode,
  ShotItem,
  SubtitleStyle,
} from "./types";
import { World3D } from "./engine/World3D";
import { WordPopCaptions } from "./engine/WordPopCaptions";
import { MixedMediaOverlay } from "./engine/MixedMediaOverlays";
import { VideoToolStage } from "./vtp/VideoToolStage";
import {
  DirectionalGroundShadow,
  FloatingPopup,
  ForegroundParallaxLayer,
  ShortsChunkSubtitle,
} from "./components/DepthAndCaptions";
import {
  DioramaGroundPlane,
  DioramaMidAtmosphere,
  DioramaVignette,
} from "./components/DioramaStage25D";
import { SceneBackground } from "./components/Backgrounds";
import { AnimatedAtmosphere } from "./components/AnimatedAtmosphere";
import { ActionScene } from "./components/ActionScenes";
import { StickFigure } from "./components/StickFigure";
import { CalloutCard, RewindOverlay, SceneProp } from "./components/PropsAndEffects";
import {
  InteractionEffects,
  SpeechBubble,
  getInteractionMotion,
} from "./components/InteractionLayer";

const AnimatedCustomCharacter: React.FC<{
  src: string;
  pose: PoseType;
  scale?: number;
}> = ({ src, pose, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  let offsetX = 0;
  let offsetY = interpolate(enter, [0, 1], [40, 0]) + Math.sin(frame * 0.12) * 5;
  let rotate = 0;

  switch (pose) {
    case "walk":
      offsetX = Math.sin(frame * 0.06) * 45;
      offsetY += Math.abs(Math.sin(frame * 0.25)) * -12;
      rotate = Math.sin(frame * 0.25) * 3;
      break;
    case "fall": {
      const p = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });
      rotate = interpolate(p, [0, 1], [0, 52]);
      offsetY += interpolate(p, [0, 1], [0, 75]);
      break;
    }
    case "shock":
      offsetY -= Math.abs(Math.sin(frame * 0.5)) * 12;
      rotate = Math.sin(frame * 0.7) * 4;
      break;
    case "rewind":
      offsetX = Math.sin(frame * 0.08) * -30;
      rotate = -6;
      break;
    case "celebrate":
      offsetY -= Math.abs(Math.sin(frame * 0.3)) * 24;
      rotate = Math.sin(frame * 0.3) * 4;
      break;
    default:
      break;
  }

  return (
    <Img
      src={staticFile(src)}
      style={{
        height: 460 * scale,
        width: "auto",
        objectFit: "contain",
        transform: `translate(${offsetX}px, ${offsetY}px) rotate(${rotate}deg)`,
        filter:
          "drop-shadow(3px 0 0 #ffffff) drop-shadow(-3px 0 0 #ffffff) drop-shadow(0 3px 0 #ffffff) drop-shadow(0 -3px 0 #ffffff) drop-shadow(0 14px 24px rgba(0,0,0,0.45))",
      }}
    />
  );
};

const sanitizeSvg = (raw: string): string =>
  raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, "");

const getCharacterLightingFilter = (mood?: LightingMood): string => {
  switch (mood) {
    case "warm_golden":
      return "brightness(0.97) saturate(1.08) sepia(0.14) drop-shadow(-4px 0 9px rgba(251,146,60,0.45))";
    case "cool_night":
      return "brightness(0.84) saturate(0.88) hue-rotate(-6deg) drop-shadow(4px 0 10px rgba(56,189,248,0.42))";
    case "dramatic_contrast":
      return "brightness(0.92) contrast(1.08) drop-shadow(-3px 0 10px rgba(239,68,68,0.38))";
    case "neon_cyber":
      return "brightness(0.88) contrast(1.06) drop-shadow(3px 0 10px rgba(34,211,238,0.48))";
    case "misty_dawn":
    case "soft_pastel":
      return "brightness(0.96) saturate(0.95) drop-shadow(0 0 8px rgba(255,255,255,0.28))";
    default:
      return "drop-shadow(0 6px 10px rgba(15,23,42,0.25))";
  }
};

const StageSpotlight25D: React.FC<{
  mood?: LightingMood;
  isPortrait: boolean;
}> = ({ mood, isPortrait }) => {
  const glowColor =
    mood === "warm_golden"
      ? "rgba(253, 186, 116, 0.24)"
      : mood === "cool_night"
      ? "rgba(56, 189, 248, 0.20)"
      : mood === "neon_cyber"
      ? "rgba(34, 211, 238, 0.24)"
      : mood === "dramatic_contrast"
      ? "rgba(250, 204, 21, 0.20)"
      : "rgba(255, 255, 255, 0.16)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% ${isPortrait ? "56%" : "58%"}, ${glowColor} 0%, rgba(15,23,42,0.04) 44%, rgba(2,6,23,0.34) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const CharacterEmotionAccents: React.FC<{
  expression: ShotItem["expression"];
  isPortrait: boolean;
}> = ({ expression, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 220 } });
  const floatY = Math.sin(frame * 0.22) * 6;

  if (expression === "neutral") return null;

  const badgeSize = isPortrait ? 44 : 40;
  let symbol = "";
  let color = "#facc15";
  if (expression === "shocked" || expression === "sweat") {
    symbol = "!";
    color = "#ef4444";
  } else if (expression === "thinking") {
    symbol = "?";
    color = "#38bdf8";
  } else if (expression === "angry") {
    symbol = "💢";
    color = "#ef4444";
  } else if (expression === "happy" || expression === "laugh") {
    symbol = "✦";
    color = "#facc15";
  } else {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: isPortrait ? -18 : -14,
        right: isPortrait ? -28 : -24,
        transform: `translateY(${floatY}px) scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
        fontSize: badgeSize,
        fontWeight: 900,
        color,
        textShadow: "0 3px 0 #0f172a, 0 0 12px rgba(0,0,0,0.45)",
        pointerEvents: "none",
        zIndex: 12,
      }}
    >
      {symbol}
    </div>
  );
};

const LightingOverlay: React.FC<{ mood?: LightingMood }> = ({ mood }) => {
  if (!mood || mood === "neutral") return null;

  let background = "none";
  let mixBlendMode: React.CSSProperties["mixBlendMode"] = "normal";

  switch (mood) {
    case "warm_golden":
      background =
        "radial-gradient(circle at 82% 16%, rgba(255, 198, 102, 0.34) 0%, rgba(251, 146, 60, 0.14) 44%, rgba(120, 53, 15, 0.16) 100%)";
      mixBlendMode = "screen";
      break;
    case "cool_night":
      background =
        "linear-gradient(180deg, rgba(15, 23, 66, 0.42) 0%, rgba(30, 58, 138, 0.22) 55%, rgba(2, 6, 23, 0.38) 100%)";
      mixBlendMode = "multiply";
      break;
    case "dramatic_contrast":
      background =
        "radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.08) 0%, rgba(2, 6, 23, 0.16) 55%, rgba(2, 6, 23, 0.56) 100%)";
      break;
    case "soft_pastel":
      background =
        "linear-gradient(135deg, rgba(253, 186, 116, 0.18) 0%, rgba(244, 114, 182, 0.14) 50%, rgba(147, 197, 253, 0.18) 100%)";
      mixBlendMode = "screen";
      break;
    case "neon_cyber":
      background =
        "linear-gradient(125deg, rgba(34, 211, 238, 0.24) 0%, rgba(15, 23, 42, 0.08) 48%, rgba(232, 121, 249, 0.26) 100%)";
      mixBlendMode = "screen";
      break;
    case "misty_dawn":
      background =
        "linear-gradient(180deg, rgba(186, 230, 253, 0.22) 0%, rgba(254, 215, 170, 0.18) 65%, rgba(226, 232, 240, 0.28) 100%)";
      break;
    default:
      return null;
  }

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background,
        mixBlendMode,
      }}
    />
  );
};

const StoryboardAtmosphere: React.FC<{ atmosphere?: AtmosphereOverride }> = ({
  atmosphere,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  if (!atmosphere || atmosphere === "auto" || atmosphere === "none") return null;

  if (atmosphere === "vignette_focus") {
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 46%, rgba(0,0,0,0) 44%, rgba(2,6,23,0.52) 100%)",
        }}
      />
    );
  }

  if (atmosphere === "speed_lines") {
    const cx = width / 2;
    const cy = height / 2;
    const rays = Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2 + (frame % 4) * 0.04;
      const r1 = Math.min(width, height) * 0.36;
      const r2 = Math.max(width, height) * 0.78;
      return {
        x1: cx + Math.cos(angle) * r1,
        y1: cy + Math.sin(angle) * r1,
        x2: cx + Math.cos(angle) * r2,
        y2: cy + Math.sin(angle) * r2,
      };
    });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height}>
          {rays.map((r, i) => (
            <line
              key={i}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={i % 3 === 0 ? 4 : 2}
            />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  const count = atmosphere === "rain" ? 36 : 24;
  const items = Array.from({ length: count }, (_, i) => {
    const seedX = ((i * 197 + 43) % 100) / 100;
    const seedY = ((i * 313 + 71) % 100) / 100;
    const speed = 1 + (i % 4) * 0.45;
    if (atmosphere === "rain") {
      const x = ((seedX * width - frame * 6 * speed) % width + width) % width;
      const y = ((seedY * height + frame * 22 * speed) % height + height) % height;
      return { x, y, r: 2, len: 26 + (i % 3) * 10, opacity: 0.42 };
    }
    if (atmosphere === "snow") {
      const x = ((seedX * width + Math.sin(frame * 0.05 + i) * 28) % width + width) % width;
      const y = ((seedY * height + frame * 3.2 * speed) % height + height) % height;
      return { x, y, r: 3 + (i % 4), len: 0, opacity: 0.65 };
    }
    if (atmosphere === "embers") {
      const x = ((seedX * width + Math.sin(frame * 0.08 + i) * 24) % width + width) % width;
      const y = ((seedY * height - frame * 4.5 * speed) % height + height) % height;
      return { x, y, r: 3 + (i % 3), len: 0, opacity: 0.72 };
    }
    // warm_dust or sparkles
    const x = ((seedX * width + Math.sin(frame * 0.03 + i) * 35) % width + width) % width;
    const y = ((seedY * height - frame * 1.4 * speed) % height + height) % height;
    const pulse = 0.3 + 0.5 * Math.abs(Math.sin(frame * 0.08 + i));
    return { x, y, r: atmosphere === "sparkles" ? 4 + (i % 3) : 3 + (i % 3), len: 0, opacity: pulse };
  });

  const fillColor =
    atmosphere === "embers"
      ? "#fb923c"
      : atmosphere === "sparkles"
      ? "#fef08a"
      : atmosphere === "snow"
      ? "#f8fafc"
      : "#fde68a";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {items.map((p, i) =>
          atmosphere === "rain" ? (
            <line
              key={i}
              x1={p.x}
              y1={p.y}
              x2={p.x - 6}
              y2={p.y + p.len}
              stroke="#bae6fd"
              strokeWidth={2}
              strokeOpacity={p.opacity}
            />
          ) : (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={p.r}
              fill={fillColor}
              fillOpacity={p.opacity}
            />
          )
        )}
      </svg>
    </AbsoluteFill>
  );
};

const HookImpactOverlay: React.FC<{
  hookStyle?: HookStyle;
  headline?: string;
  subheadline?: string;
  isPortrait: boolean;
}> = ({ hookStyle, headline, subheadline, isPortrait }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  if (!hookStyle || hookStyle === "none") return null;

  const isCalmHook =
    hookStyle === "curiosity_whisper" ||
    hookStyle === "story_cold_open" ||
    hookStyle === "spotlight_mystery" ||
    hookStyle === "split_contrast" ||
    hookStyle === "mystery_silhouette" ||
    hookStyle === "evidence_board" ||
    hookStyle === "stat_counter_hook";

  // Impact flash only for high-energy shock hooks
  const flashOpacity = isCalmHook
    ? 0
    : interpolate(frame, [0, 2, 10], [0.85, 0.3, 0], {
        extrapolateRight: "clamp",
      });

  // Dramatic pulsing danger vignette for crash_zoom/glitch, soft mystery vignette for calm hooks
  const vignettePulse = 0.55 + 0.18 * Math.sin(frame * 0.35);

  // Kinetic Hook Headline slam-in (aggressive for crash_zoom, smooth rise for curiosity_whisper)
  const titlePop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: isCalmHook ? { damping: 16, stiffness: 120 } : { damping: 10, stiffness: 220 },
  });
  const titleScale = isCalmHook
    ? interpolate(titlePop, [0, 1], [0.92, 1])
    : interpolate(titlePop, [0, 1], [2.1, 1]);
  const titleTranslateY = isCalmHook ? interpolate(titlePop, [0, 1], [24, 0]) : 0;
  const titleWobble = isCalmHook ? 0 : Math.sin(frame * 0.25) * 1.4;

  const subPop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  // Cinematic letterbox bars span the entire opening hook shot and ease out at the end
  const barHeight =
    hookStyle === "story_cold_open"
      ? 0
      : interpolate(
          frame,
          [0, Math.max(2, durationInFrames - 20), Math.max(3, durationInFrames)],
          [height * 0.05, height * 0.04, 0],
          { extrapolateRight: "clamp" }
        );

  const displayHeadline = (headline || "").trim();
  const displaySub = (subheadline || "").trim();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background: isCalmHook
            ? hookStyle === "story_cold_open"
              ? "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 48%, rgba(2,6,23,0.45) 100%)"
              : "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 24%, rgba(2,6,23,0.74) 86%)"
            : `radial-gradient(circle at 50% 54%, rgba(0,0,0,0) 32%, rgba(127,29,29,${vignettePulse * 0.58}) 78%, rgba(2,6,23,0.82) 100%)`,
        }}
      />

      {/* 1. Split Contrast Hook (Diagonal 2-half comparison) */}
      {hookStyle === "split_contrast" && (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(108deg, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.58) 49.5%, rgba(220,38,38,0.28) 50.5%, rgba(220,38,38,0.28) 100%)",
            }}
          />
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <line
              x1={width * 0.58}
              y1={0}
              x2={width * 0.42}
              y2={height}
              stroke="#facc15"
              strokeWidth={7}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              top: isPortrait ? "21%" : "20%",
              left: isPortrait ? 36 : 80,
              backgroundColor: "#0f172a",
              color: "#94a3b8",
              border: "3px solid #475569",
              borderRadius: 12,
              padding: "8px 18px",
              fontSize: isPortrait ? 28 : 30,
              fontWeight: 800,
              transform: `scale(${subPop})`,
            }}
          >
            ❌ 99% NGHĨ SAI
          </div>
          <div
            style={{
              position: "absolute",
              top: isPortrait ? "21%" : "20%",
              right: isPortrait ? 36 : 80,
              backgroundColor: "#facc15",
              color: "#0f172a",
              border: "3px solid #0f172a",
              borderRadius: 12,
              padding: "8px 18px",
              fontSize: isPortrait ? 28 : 30,
              fontWeight: 900,
              transform: `scale(${subPop})`,
            }}
          >
            ✅ SỰ THẬT
          </div>
        </AbsoluteFill>
      )}

      {/* 2. Mystery Silhouette Hook (Sweeping spotlight + giant glowing '?') */}
      {hookStyle === "mystery_silhouette" && (
        <AbsoluteFill>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${50 + Math.sin(frame * 0.08) * 14}% 52%, rgba(250,204,21,0.16) 0%, rgba(2,6,23,0.82) 48%, rgba(2,6,23,0.94) 100%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: isPortrait ? "24%" : "21%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${interpolate(titlePop, [0, 1], [0.6, 1])})`,
              fontSize: isPortrait ? 150 : 170,
              fontWeight: 900,
              color: "rgba(250, 204, 21, 0.28)",
              textShadow: "0 0 40px rgba(250,204,21,0.45)",
              fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
            }}
          >
            ?
          </div>
        </AbsoluteFill>
      )}

      {/* 3. Evidence Board Hook (Investigative dossier frame + red pin + yellow marker) */}
      {hookStyle === "evidence_board" && (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              inset: isPortrait ? "5% 4%" : "6% 6%",
              border: "4px dashed rgba(250, 204, 21, 0.45)",
              borderRadius: 20,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: isPortrait ? "9%" : "5%",
              left: "50%",
              transform: "translateX(-50%)",
              width: 24,
              height: 24,
              borderRadius: "50%",
              backgroundColor: "#ef4444",
              border: "3px solid #0f172a",
              boxShadow: "0 6px 12px rgba(0,0,0,0.5)",
              zIndex: 12,
            }}
          />
        </AbsoluteFill>
      )}

      {/* 4. Stat Counter Hook (Animated rising meter & numeric hook) */}
      {hookStyle === "stat_counter_hook" && (
        <div
          style={{
            position: "absolute",
            top: isPortrait ? "22%" : "21%",
            left: "50%",
            transform: `translateX(-50%) scale(${subPop})`,
            width: isPortrait ? "76%" : "44%",
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            border: "3px solid #38bdf8",
            borderRadius: 16,
            padding: "12px 20px",
          }}
        >
          <div
            style={{
              height: 14,
              width: "100%",
              backgroundColor: "#1e293b",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${interpolate(frame, [0, Math.max(20, Math.floor(durationInFrames * 0.78))], [8, 92], { extrapolateRight: "clamp" })}%`,
                background: "linear-gradient(90deg, #38bdf8 0%, #facc15 55%, #ef4444 100%)",
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      )}

      {/* Bold manga speed burst lines (spans full opening hook sentence) */}
      {hookStyle === "crash_zoom_hook" && (
        <svg
          width={width}
          height={height}
          style={{
            opacity: interpolate(
              frame,
              [0, 12, Math.max(20, durationInFrames - 20), Math.max(21, durationInFrames)],
              [0.95, 0.78, 0.55, 0.18],
              { extrapolateRight: "clamp" }
            ),
          }}
        >
          {Array.from({ length: 36 }, (_, i) => {
            const ang = (i / 36) * Math.PI * 2 + (frame % 3) * 0.04;
            const r1 = Math.min(width, height) * (i % 2 === 0 ? 0.28 : 0.35);
            const r2 = Math.max(width, height) * 0.92;
            return (
              <line
                key={i}
                x1={width / 2 + Math.cos(ang) * r1}
                y1={height * 0.54 + Math.sin(ang) * r1}
                x2={width / 2 + Math.cos(ang) * r2}
                y2={height * 0.54 + Math.sin(ang) * r2}
                stroke={i % 5 === 0 ? "#facc15" : i % 7 === 0 ? "#ef4444" : "#ffffff"}
                strokeWidth={i % 3 === 0 ? 6 : 3}
              />
            );
          })}
        </svg>
      )}

      {/* Glitch shock chromatic flash bars */}
      {hookStyle === "glitch_shock" && frame < Math.max(24, Math.floor(durationInFrames * 0.6)) && (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              top: `${(frame * 19) % 82}%`,
              left: 0,
              right: 0,
              height: 24,
              backgroundColor: "rgba(34, 211, 238, 0.45)",
              transform: `translateX(${Math.sin(frame * 3.4) * 32}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: `${(frame * 31 + 25) % 85}%`,
              left: 0,
              right: 0,
              height: 16,
              backgroundColor: "rgba(244, 63, 94, 0.48)",
              transform: `translateX(${Math.cos(frame * 4.2) * -36}px)`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* HUGE Viral Kinetic Hook Headline in upper third (fills 9:16 top space!) */}
      {displayHeadline && (
        <div
          style={{
            position: "absolute",
            top: isPortrait ? "6%" : "5%",
            left: isPortrait ? 44 : 110,
            right: isPortrait ? 44 : 110,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              transform: `translateY(${titleTranslateY}px) scale(${titleScale}) rotate(${
                isCalmHook ? 0 : -2.5 + titleWobble
              }deg)`,
              background: isCalmHook
                ? "rgba(15, 23, 42, 0.86)"
                : "linear-gradient(135deg, #dc2626 0%, #ea580c 55%, #f59e0b 100%)",
              border: isCalmHook ? "3px solid rgba(250, 204, 21, 0.75)" : "6px solid #0f172a",
              borderRadius: isCalmHook ? 20 : 24,
              padding: isPortrait ? "18px 32px" : "16px 36px",
              boxShadow: isCalmHook
                ? "0 16px 40px rgba(0, 0, 0, 0.55)"
                : "0 14px 0 #0f172a, 0 24px 50px rgba(239, 68, 68, 0.55)",
              maxWidth: isPortrait ? 960 : 1480,
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: isCalmHook ? "#f8fafc" : "#fef08a",
                fontSize: isCalmHook ? (isPortrait ? 44 : 48) : isPortrait ? 56 : 60,
                fontWeight: 900,
                lineHeight: 1.2,
                fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
                textShadow: isCalmHook
                  ? "0 3px 12px rgba(0,0,0,0.65)"
                  : "4px 4px 0 #0f172a, -3px -3px 0 #0f172a, 3px -3px 0 #0f172a, -3px 3px 0 #0f172a",
                letterSpacing: "-0.01em",
              }}
            >
              {displayHeadline}
            </div>
          </div>

          {displaySub && (
            <div
              style={{
                transform: `scale(${subPop})`,
                backgroundColor: isCalmHook ? "rgba(250, 204, 21, 0.95)" : "rgba(15, 23, 42, 0.92)",
                border: isCalmHook ? "2px solid #0f172a" : "4px solid #facc15",
                borderRadius: 999,
                padding: isPortrait ? "9px 26px" : "9px 30px",
                color: isCalmHook ? "#0f172a" : "#ffffff",
                fontSize: isPortrait ? 30 : 32,
                fontWeight: 800,
                fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
                boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
                textAlign: "center",
              }}
            >
              {isCalmHook ? displaySub : `⚡ ${displaySub}`}
            </div>
          )}
        </div>
      )}

      {/* Cinematic letterbox bars */}
      {barHeight > 0.5 && (
        <>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: barHeight, backgroundColor: "#020617" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: barHeight, backgroundColor: "#020617" }} />
        </>
      )}

      {/* Opening flash */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flashOpacity }} />
      )}
    </AbsoluteFill>
  );
};

export const resolveSubcutFraming = (
  baseFraming: CameraFraming | undefined,
  frame: number,
  totalFrames: number,
  fps: number,
  hasSecondChar: boolean
): { framing: CameraFraming | undefined; localFrame: number; localDuration: number } => {
  const maxSingleBeat = Math.round(fps * 5);
  if (totalFrames <= maxSingleBeat) {
    return { framing: baseFraming, localFrame: frame, localDuration: totalFrames };
  }
  const beatFrames = Math.round(fps * 4);
  const beatIdx = Math.floor(frame / beatFrames);
  const progression: CameraFraming[] = [
    "wide",
    "medium",
    "close_up",
    hasSecondChar ? "over_shoulder" : "low_angle",
    "extreme_close_up",
  ];
  let resolved: CameraFraming | undefined = baseFraming;
  if (beatIdx > 0) {
    const startIdx = baseFraming ? progression.indexOf(baseFraming) : -1;
    const nextIdx = (startIdx >= 0 ? startIdx + beatIdx : beatIdx) % progression.length;
    resolved = progression[nextIdx];
  }
  const localFrame = frame - beatIdx * beatFrames;
  const localDuration = Math.min(beatFrames, totalFrames - beatIdx * beatFrames);
  return { framing: resolved, localFrame, localDuration };
};

const getFramingConfig = (
  framing: CameraFraming | undefined,
  durationInFrames: number,
  frame: number,
  fps: number,
  isPortrait: boolean,
  cameraZoom?: number,
  hasImpactShake?: boolean
) => {
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });
  // Subtle organic handheld camera drift so the camera never feels frozen
  const driftX = Math.sin(frame * 0.045) * 6;
  const driftY = Math.cos(frame * 0.035) * 4;
  // Short impact shake on dramatic moments (first 18 frames)
  const shakeDecay = hasImpactShake
    ? interpolate(frame, [0, 18], [1, 0], { extrapolateRight: "clamp" })
    : 0;
  const shakeX = shakeDecay * Math.sin(frame * 2.9) * 18;
  const shakeY = shakeDecay * Math.cos(frame * 3.3) * 14;

  switch (framing) {
    case "extreme_close_up":
      return {
        scale: interpolate(progress, [0, 1], [1.28, Math.max(cameraZoom ?? 1.46, 1.4)]),
        panX: driftX * 0.6 + shakeX,
        panY: interpolate(progress, [0, 1], [24, 38]) + driftY * 0.6 + shakeY,
        charScaleMult: isPortrait ? 2.15 : 1.78,
        bottomOffset: isPortrait ? 185 : -125,
      };
    case "crash_zoom": {
      const snap = spring({
        frame,
        fps,
        config: { damping: 10, stiffness: 220 },
      });
      const slowPush = interpolate(progress, [0.15, 1], [0, 0.12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return {
        scale: interpolate(snap, [0, 1], [1.0, 1.32]) + slowPush,
        panX: driftX + shakeX * 1.25,
        panY: interpolate(snap, [0, 1], [0, 26]) + driftY + shakeY * 1.25,
        charScaleMult: isPortrait ? 2.05 : 1.68,
        bottomOffset: isPortrait ? 175 : -105,
      };
    }
    case "pull_back_reveal":
      return {
        scale: interpolate(progress, [0, 1], [1.46, 1.0]),
        panX: interpolate(progress, [0, 1], [-14, 14]) + driftX,
        panY: interpolate(progress, [0, 1], [48, 0]) + driftY,
        charScaleMult: isPortrait ? 1.15 : 1.04,
        bottomOffset: isPortrait ? 24 : -12,
      };
    case "wide":
      return {
        scale: interpolate(progress, [0, 1], [1.04, Math.min(cameraZoom ?? 1.09, 1.12)]),
        panX: interpolate(progress, [0, 1], [-22, 22]) + driftX,
        panY: driftY,
        charScaleMult: isPortrait ? 1.04 : 0.96,
        bottomOffset: isPortrait ? 12 : 0,
      };
    case "close_up":
      return {
        scale: interpolate(progress, [0, 1], [1.14, Math.max(cameraZoom ?? 1.26, 1.22)]),
        panX: driftX + shakeX,
        panY: interpolate(progress, [0, 1], [16, 28]) + driftY + shakeY,
        charScaleMult: isPortrait ? 1.55 : 1.32,
        bottomOffset: isPortrait ? 75 : -55,
      };
    case "over_shoulder":
      return {
        scale: interpolate(progress, [0, 1], [1.08, cameraZoom ?? 1.16]),
        panX: interpolate(progress, [0, 1], [24, -16]) + driftX,
        panY: 8 + driftY,
        charScaleMult: isPortrait ? 1.25 : 1.16,
        bottomOffset: isPortrait ? 18 : -4,
      };
    case "low_angle":
      return {
        scale: interpolate(progress, [0, 1], [1.06, Math.max(cameraZoom ?? 1.18, 1.14)]),
        panX: driftX + shakeX,
        panY: interpolate(progress, [0, 1], [28, 6]) + driftY + shakeY,
        charScaleMult: isPortrait ? 1.32 : 1.16,
        bottomOffset: isPortrait ? 45 : 16,
      };
    case "medium":
    default:
      return {
        scale: interpolate(progress, [0, 1], [1.04, Math.max(cameraZoom ?? 1.12, 1.10)]),
        panX: interpolate(progress, [0, 1], [-10, 10]) + driftX + shakeX,
        panY: driftY + shakeY,
        charScaleMult: isPortrait ? 1.24 : 1.14,
        bottomOffset: isPortrait ? 18 : 0,
      };
  }
};

const ShotScene: React.FC<{
  shot: ShotItem;
  showSubtitles: boolean;
  subtitleStyle?: SubtitleStyle;
  renderMode?: RenderMode;
  enableSfx?: boolean;
}> = ({
  shot,
  showSubtitles,
  subtitleStyle = "classic_box",
  renderMode = "3d",
  enableSfx = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const hasSecondChar = Boolean(shot.secondCharacter && shot.secondCharacter !== "none");
  const baseFraming = shot.cameraFraming ?? shot.storyboard?.cameraFraming;
  const subcut = resolveSubcutFraming(
    baseFraming,
    frame,
    shot.durationInFrames,
    fps,
    hasSecondChar
  );
  const framing = subcut.framing;
  const lightingMood = shot.lightingMood ?? shot.storyboard?.lightingMood;
  const atmosphere = shot.atmosphere ?? shot.storyboard?.atmosphere ?? "auto";
  const hookStyle = shot.hookStyle ?? "none";
  const hasImpactShake =
    framing === "crash_zoom" ||
    hookStyle === "crash_zoom_hook" ||
    hookStyle === "glitch_shock" ||
    shot.expression === "angry";

  const framingCfg = getFramingConfig(
    framing,
    subcut.localDuration,
    subcut.localFrame,
    fps,
    isPortrait,
    shot.cameraZoom,
    hasImpactShake
  );

  const isPunchShot =
    hasImpactShake ||
    framing === "extreme_close_up" ||
    framing === "close_up" ||
    shot.expression === "shocked" ||
    Boolean(
      shot.overlayType &&
        ["chapter_bumper", "grid_counter", "comparison_split", "diagram_bad"].includes(shot.overlayType)
    );
  const fadeIn = interpolate(frame, [0, hookStyle !== "none" ? 1 : 2], [0.25, 1], {
    extrapolateRight: "clamp",
  });
  const entryPunch = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.7 },
  });
  const midBeatFrame = Math.max(24, Math.floor(shot.durationInFrames * 0.42));
  const midBeatAge = frame - midBeatFrame;
  const midBeatPulse =
    midBeatAge >= 0 && midBeatAge <= 14
      ? interpolate(midBeatAge, [0, 3, 14], [0, isPunchShot ? 0.045 : 0.024, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const entryScalePunch =
    interpolate(entryPunch, [0, 1], [isPunchShot ? 1.075 : 1.03, 1]) + midBeatPulse;
  const cutFlashOpacity =
    frame <= 4 && (hookStyle !== "none" || hasImpactShake || shot.expression === "shocked")
      ? interpolate(frame, [0, 4], [hookStyle !== "none" ? 0.48 : 0.24, 0], {
          extrapolateRight: "clamp",
        })
      : 0;

  const hasAction = Boolean(shot.action && shot.action !== "none");
  const extras = Array.isArray(shot.extraCharacters) ? shot.extraCharacters.slice(0, 2) : [];
  const totalChars = 1 + (hasSecondChar ? 1 : 0) + extras.length;
  const interaction = shot.interaction ?? "none";
  const chibiMode = shot.visualStyle === "chibi_cutout";
  // Progressive Shallow Depth-of-Field (DOF) blur matching camera proximity (quá Siêu 2.5D lens craft)
  const autoBlurPx =
    framing === "extreme_close_up" || framing === "crash_zoom"
      ? 5.5
      : framing === "close_up"
      ? 3.8
      : framing === "over_shoulder" || framing === "low_angle"
      ? 2.6
      : framing === "medium"
      ? 1.5
      : 0;
  const bgBlurPx = shot.depthBlur === false ? 0 : shot.depthBlur ? Math.max(4, autoBlurPx) : autoBlurPx;
  const shouldBlurBg = bgBlurPx > 0;
  const dutchTiltDeg =
    framing === "crash_zoom" || (framing === "extreme_close_up" && (shot.expression === "shocked" || shot.expression === "angry"))
      ? -2.2
      : framing === "low_angle" && shot.expression === "angry"
      ? 1.8
      : 0;

  const motion1 = getInteractionMotion(interaction, 0, frame, shot.durationInFrames);
  const motion2 = getInteractionMotion(interaction, 1, frame, shot.durationInFrames);

  const renderChar = (overridePose: PoseType, customScale?: number, isSpeaking?: boolean) => {
    const baseScale = customScale ?? (isPortrait ? 0.95 : 1.12);
    const finalScale = baseScale * framingCfg.charScaleMult;
    if (shot.customCharacterImage) {
      return (
        <AnimatedCustomCharacter
          src={shot.customCharacterImage}
          pose={overridePose}
          scale={finalScale}
        />
      );
    }
    return (
      <StickFigure
        pose={overridePose}
        expression={shot.expression}
        character={shot.character ?? "samurai"}
        accentColor={shot.accentColor ?? "#243354"}
        scale={finalScale}
        isSpeaking={isSpeaking}
        chibiMode={chibiMode}
      />
    );
  };

  const isVtp = renderMode === "vtp" && !shot.customBackgroundImage && !shot.customCharacterImage;
  const is3d = renderMode === "3d" && !shot.customBackgroundImage && !shot.customCharacterImage;
  const charEntryPop = spring({ frame, fps, config: { damping: 13, stiffness: 180 } });
  const charEntryScale = interpolate(charEntryPop, [0, 1], [0.88, 1]);
  const highEnergy25d =
    shot.pose === "shock" ||
    shot.pose === "run" ||
    shot.pose === "celebrate" ||
    framing === "crash_zoom";
  const indoorOrAbstractBgs = [
    "dark_studio",
    "blueprint",
    "office_desk",
    "stairs",
    "classroom",
    "cafe_shop",
    "subway_station",
    "cozy_bedroom",
    "library_hall",
    "supermarket",
    "science_lab",
    "server_room",
    "factory_floor",
    "courtroom_stage",
    "space_cosmos",
    "mars_surface",
    "cyber_matrix",
    "deep_underwater",
  ];
  const outdoorNatureFg = ["foliage", "dark_branches", "crossroads_posts", "roof_eaves"];
  const rawFg25d = shot.foregroundParallax;
  const isIndoorMismatch =
    indoorOrAbstractBgs.includes(shot.background) &&
    !!rawFg25d &&
    outdoorNatureFg.includes(rawFg25d);
  const effectiveFg25d =
    rawFg25d && rawFg25d !== "none" && !isIndoorMismatch
      ? rawFg25d
      : framing === "over_shoulder"
      ? "ots_silhouette"
      : ["office_desk", "classroom", "cafe_shop", "cozy_bedroom", "library_hall", "science_lab", "courtroom_stage"].includes(shot.background)
      ? "wooden_table"
      : ["edo_street", "japanese_temple", "samurai_castle", "ancient_ruins"].includes(shot.background)
      ? "roof_eaves"
      : ["dark_studio", "blueprint", "supermarket", "subway_station", "server_room", "factory_floor", "space_cosmos", "cyber_matrix", "tokyo_night", "rooftop_city", "stairs"].includes(shot.background)
      ? "none"
      : lightingMood === "cool_night" || shot.background === "prehistoric_cave" || shot.background === "stormy_night" || shot.background === "deep_underwater" || shot.background === "mars_surface"
      ? "mist"
      : "foliage";

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        transform: `scale(${entryScalePunch})`,
        transformOrigin: "center center",
      }}
    >
      {isVtp ? (
        <AbsoluteFill>
          <VideoToolStage shot={shot} isPortrait={isPortrait} />
          <StoryboardAtmosphere atmosphere={atmosphere} />
          {shot.customSvg && (
            <AbsoluteFill
              style={{ pointerEvents: "none" }}
              dangerouslySetInnerHTML={{ __html: sanitizeSvg(shot.customSvg) }}
            />
          )}
          <MixedMediaOverlay
          type={shot.overlayType}
          title={shot.overlayTitle}
          subtitle={shot.overlaySubtitle}
        />
        <LightingOverlay mood={lightingMood} />
          <InteractionEffects
            interaction={interaction}
            prop={shot.prop}
            durationInFrames={shot.durationInFrames}
            isPortrait={isPortrait}
          />
          {shot.speechBubble1 && (
            <div
              style={{
                position: "absolute",
                left: hasSecondChar ? "34%" : "50%",
                top: isPortrait ? "38%" : "26%",
                transform: "translateX(-50%)",
              }}
            >
              <SpeechBubble text={shot.speechBubble1} align="left" delayFrames={6} isPortrait={isPortrait} />
            </div>
          )}
          {hasSecondChar && shot.speechBubble2 && (
            <div
              style={{
                position: "absolute",
                left: "68%",
                top: isPortrait ? "38%" : "26%",
                transform: "translateX(-50%)",
              }}
            >
              <SpeechBubble
                text={shot.speechBubble2}
                align="right"
                delayFrames={Math.max(14, Math.floor(shot.durationInFrames * 0.42))}
                isPortrait={isPortrait}
              />
            </div>
          )}
          {shot.floatingPopup && (
            <div
              style={{
                position: "absolute",
                left: hasSecondChar ? "38%" : "54%",
                top: isPortrait ? "34%" : "24%",
                transform: "translateX(-50%)",
              }}
            >
              <FloatingPopup text={shot.floatingPopup} isPortrait={isPortrait} />
            </div>
          )}
        </AbsoluteFill>
      ) : is3d ? (
        <AbsoluteFill>
          <World3D shot={shot} isPortrait={isPortrait} />
          {shot.customSvg && (
            <AbsoluteFill
              style={{ pointerEvents: "none" }}
              dangerouslySetInnerHTML={{ __html: sanitizeSvg(shot.customSvg) }}
            />
          )}
          <MixedMediaOverlay
            type={shot.overlayType}
            title={shot.overlayTitle}
            subtitle={shot.overlaySubtitle}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            transform: `translate(${framingCfg.panX}px, ${framingCfg.panY}px) scale(${framingCfg.scale}) rotate(${dutchTiltDeg}deg)`,
          }}
        >
        {/* Z = -2: Background Layer (slower parallax + progressive Shallow DOF bokeh blur) */}
        <AbsoluteFill
          style={{
            transform: `translate(${-framingCfg.panX * 0.42}px, ${-framingCfg.panY * 0.35}px) scale(${shouldBlurBg ? 1.09 : 1.04})`,
            filter: shouldBlurBg ? `blur(${bgBlurPx}px)` : undefined,
          }}
        >
          {shot.customBackgroundImage ? (
            <AbsoluteFill>
              <Img
                src={staticFile(shot.customBackgroundImage)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </AbsoluteFill>
          ) : (
            <SceneBackground type={shot.background} />
          )}

          {!shot.customBackgroundImage && atmosphere === "auto" && (
            <AnimatedAtmosphere background={shot.background} />
          )}

          <StoryboardAtmosphere atmosphere={atmosphere} />
        </AbsoluteFill>

        {/* Z = -1: Perspective Ground Stage Plane */}
        <DioramaGroundPlane
          background={shot.background}
          mood={lightingMood}
          isPortrait={isPortrait}
        />

        <StageSpotlight25D mood={lightingMood} isPortrait={isPortrait} />
        {highEnergy25d && atmosphere === "auto" && (
          <StoryboardAtmosphere atmosphere="speed_lines" />
        )}

        {/* Optional Custom SVG Layer generated per shot */}
        {shot.customSvg && (
          <AbsoluteFill
            style={{ pointerEvents: "none" }}
            dangerouslySetInnerHTML={{ __html: sanitizeSvg(shot.customSvg) }}
          />
        )}

        {hasAction ? (
          <ActionScene
            action={shot.action!}
            durationInFrames={shot.durationInFrames}
            pose={shot.pose}
            expression={shot.expression}
            accentColor={shot.accentColor}
            renderCharacter={renderChar}
          />
        ) : (
          <>
            <SceneProp type={shot.prop} isPortrait={isPortrait} />

            {/* Background extra characters (3rd & 4th) for group/crowd scenes */}
            {extras.map((ex, exIdx) => {
              const exMotion = getInteractionMotion(
                interaction,
                exIdx + 2,
                frame,
                shot.durationInFrames
              );
              const exLeft =
                extras.length === 1
                  ? isPortrait
                    ? "50%"
                    : "50%"
                  : exIdx === 0
                  ? isPortrait
                    ? "18%"
                    : "18%"
                  : isPortrait
                  ? "82%"
                  : "82%";
              const exScale = (isPortrait ? 0.68 : 0.82) * framingCfg.charScaleMult;
              return (
                <div
                  key={`extra-${exIdx}`}
                  style={{
                    position: "absolute",
                    left: exLeft,
                    bottom: (isPortrait ? 355 : 210) + framingCfg.bottomOffset,
                    transform: `translateX(-50%) translate(${exMotion.dx}px, ${exMotion.dy}px) rotate(${exMotion.tilt}deg)`,
                    filter: getCharacterLightingFilter(lightingMood),
                  }}
                >
                  <SpeechBubble
                    text={ex.speechBubble}
                    align="center"
                    delayFrames={Math.floor(shot.durationInFrames * 0.45) + exIdx * 8}
                    isPortrait={isPortrait}
                  />
                  <DirectionalGroundShadow mood={lightingMood} width={isPortrait ? 130 : 150} />
                  <StickFigure
                    pose={ex.pose ?? "idle"}
                    expression={ex.expression ?? "neutral"}
                    character={ex.character}
                    accentColor={shot.accentColor ?? "#243354"}
                    scale={exScale}
                    flipX={exIdx === 1}
                    isSpeaking={exMotion.isSpeaking}
                    chibiMode={chibiMode}
                  />
                </div>
              );
            })}

            {/* Z = -0.5: Sandwiched Volumetric Sunbeams & Mid-Mist Veil (behind Hero, in front of Background/Extras) */}
            <DioramaMidAtmosphere
              mood={lightingMood}
              background={shot.background}
              panX={framingCfg.panX}
            />

            {/* Primary Character (shifts into 2.5D corner presenter when visual_explainer / full-card infographic is active) */}
            {(() => {
              const hasFullCardOverlay = Boolean(
                shot.overlayType &&
                  [
                    "grid_counter",
                    "logic_flow",
                    "comparison_split",
                    "newspaper",
                    "timeline_bar",
                    "stat_vs_bar",
                    "quiz_card",
                    "checklist_reveal",
                    "scale_zoom_card",
                  ].includes(shot.overlayType)
              );
              const isCornerPresenter =
                !hasSecondChar &&
                shot.overlayType !== "chapter_bumper" &&
                (hasFullCardOverlay || shot.shotKind === "visual_explainer") &&
                hasFullCardOverlay;
              const hasDiagramSvg = !hasSecondChar && !hasFullCardOverlay && Boolean(shot.customSvg?.trim());
              const primaryLeft = isCornerPresenter
                ? isPortrait
                  ? "21%"
                  : "15%"
                : hasSecondChar
                ? framing === "over_shoulder"
                  ? isPortrait
                    ? "24%"
                    : "26%"
                  : totalChars >= 3
                  ? isPortrait
                    ? "26%"
                    : "32%"
                  : isPortrait
                  ? "28%"
                  : "30%"
                : hasDiagramSvg
                ? isPortrait
                  ? "34%"
                  : "34%"
                : isPortrait
                ? "50%"
                : shot.prop !== "none" || shot.calloutText
                ? "40%"
                : "50%";
              const primaryBottom = isCornerPresenter
                ? isPortrait
                  ? 220
                  : 90
                : (isPortrait ? 310 : 165) + framingCfg.bottomOffset;
              const primaryScaleOverride = isCornerPresenter
                ? isPortrait
                  ? 0.64
                  : 0.76
                : totalChars >= 3
                ? isPortrait
                  ? 0.76
                  : 0.9
                : hasSecondChar
                ? isPortrait
                  ? 0.82
                  : 0.98
                : undefined;
              const effectivePose: PoseType =
                isCornerPresenter && shot.pose === "idle" ? "point" : shot.pose;

              return (
                <div
                  style={{
                    position: "absolute",
                    left: primaryLeft,
                    bottom: primaryBottom,
                    zIndex: isCornerPresenter ? 31 : undefined,
                    transform: `translateX(-50%) translate(${motion1.dx}px, ${motion1.dy}px) rotate(${motion1.tilt}deg) scale(${charEntryScale})`,
                    filter: getCharacterLightingFilter(lightingMood),
                  }}
                >
                  {!isCornerPresenter && (
                    <>
                      <CharacterEmotionAccents expression={shot.expression} isPortrait={isPortrait} />
                      <SpeechBubble
                        text={shot.speechBubble1}
                        align="left"
                        delayFrames={6}
                        isPortrait={isPortrait}
                        charScale={(primaryScaleOverride ?? (isPortrait ? 0.95 : 1.12)) * framingCfg.charScaleMult}
                      />
                      <FloatingPopup
                        text={shot.floatingPopup}
                        isPortrait={isPortrait}
                        charScale={(primaryScaleOverride ?? (isPortrait ? 0.95 : 1.12)) * framingCfg.charScaleMult}
                      />
                    </>
                  )}
                  <DirectionalGroundShadow mood={lightingMood} />
                  {renderChar(
                    effectivePose,
                    primaryScaleOverride,
                    motion1.isSpeaking || (interaction === "none" && Boolean(shot.narration?.trim()))
                  )}
                </div>
              );
            })()}

            {/* Second Character */}
            {hasSecondChar && (
              <div
                style={{
                  position: "absolute",
                  left:
                    framing === "over_shoulder"
                      ? isPortrait
                        ? "74%"
                        : "72%"
                      : totalChars >= 3
                      ? isPortrait
                        ? "74%"
                        : "68%"
                      : isPortrait
                      ? "72%"
                      : "68%",
                  bottom: (isPortrait ? 310 : 165) + framingCfg.bottomOffset,
                  transform: `translateX(-50%) translate(${motion2.dx}px, ${motion2.dy}px) rotate(${motion2.tilt}deg)`,
                  filter: getCharacterLightingFilter(lightingMood),
                }}
              >
                <SpeechBubble
                  text={shot.speechBubble2}
                  align="right"
                  delayFrames={Math.max(14, Math.floor(shot.durationInFrames * 0.42))}
                  isPortrait={isPortrait}
                  charScale={
                    (totalChars >= 3 ? (isPortrait ? 0.76 : 0.9) : isPortrait ? 0.82 : 0.98) *
                    (framing === "over_shoulder" ? 1.12 : framingCfg.charScaleMult)
                  }
                />
                <DirectionalGroundShadow mood={lightingMood} />
                {shot.secondCustomCharacterImage ? (
                  <div style={{ transform: "scaleX(-1)" }}>
                    <AnimatedCustomCharacter
                      src={shot.secondCustomCharacterImage}
                      pose={shot.secondPose ?? "idle"}
                      scale={
                        (totalChars >= 3 ? (isPortrait ? 0.76 : 0.9) : isPortrait ? 0.82 : 0.98) *
                        (framing === "over_shoulder" ? 1.12 : framingCfg.charScaleMult)
                      }
                    />
                  </div>
                ) : (
                  <StickFigure
                    pose={shot.secondPose ?? "idle"}
                    expression={shot.secondExpression ?? "neutral"}
                    character={shot.secondCharacter as Exclude<typeof shot.secondCharacter, "none">}
                    accentColor={shot.accentColor ?? "#243354"}
                    scale={
                      (totalChars >= 3 ? (isPortrait ? 0.76 : 0.9) : isPortrait ? 0.82 : 0.98) *
                      (framing === "over_shoulder" ? 1.12 : framingCfg.charScaleMult)
                    }
                    flipX={interaction !== "chase"}
                    isSpeaking={motion2.isSpeaking}
                    chibiMode={chibiMode}
                  />
                )}
              </div>
            )}

            <InteractionEffects
              interaction={interaction}
              prop={shot.prop}
              durationInFrames={shot.durationInFrames}
              isPortrait={isPortrait}
            />
          </>
        )}

        <MixedMediaOverlay
          type={shot.overlayType}
          title={shot.overlayTitle}
          subtitle={shot.overlaySubtitle}
        />
        <LightingOverlay mood={lightingMood} />
        <DioramaVignette mood={lightingMood} />
        </AbsoluteFill>
      )}

      {!is3d && !isVtp && (
        <ForegroundParallaxLayer
          type={effectiveFg25d}
          panX={framingCfg.panX}
          panY={framingCfg.panY}
        />
      )}

      <HookImpactOverlay
        hookStyle={hookStyle}
        headline={
          shot.calloutText ||
          (shot.title && shot.title.toLowerCase() !== "hook" ? shot.title : "") ||
          (shot.narration ? shot.narration.split(/[、,。!?！？]/)[0]?.slice(0, 22) : "")
        }
        subheadline={shot.calloutSubtext || (shot.title && shot.title.toLowerCase() !== "hook" ? "" : "真相は最後まで")}
        isPortrait={isPortrait}
      />

      {hookStyle === "none" &&
        (!shot.overlayType ||
          ![
            "chapter_bumper",
            "grid_counter",
            "logic_flow",
            "comparison_split",
            "newspaper",
            "timeline_bar",
            "stat_vs_bar",
            "quiz_card",
            "warning_stamp",
            "checklist_reveal",
            "scale_zoom_card",
          ].includes(shot.overlayType)) && (
          <CalloutCard
            text={shot.calloutText}
            subtext={shot.calloutSubtext}
            isPortrait={isPortrait}
          />
        )}

      <RewindOverlay active={shot.rewindEffect} />

      {/* Crisp cut / impact flash for snappy rhythm & punch points */}
      {cutFlashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: hookStyle !== "none" ? "#fef08a" : "#ffffff",
            opacity: cutFlashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Optional top-right badge (hidden on dramatic 3s hook so it looks clean & viral) */}
      {shot.badge && hookStyle === "none" && (
        <div
          style={{
            position: "absolute",
            top: 48,
            right: isPortrait ? 40 : 60,
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            border: "2px solid rgba(255,255,255,0.2)",
            color: "#f8fafc",
            fontSize: 30,
            fontWeight: 700,
            fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
          }}
        >
          {shot.badge}
        </div>
      )}

      {/* Subtitles / Caption */}
      {showSubtitles && (shot.caption || shot.narration) && (
        subtitleStyle === "word_pop" ? (
          <WordPopCaptions
            text={shot.caption || shot.narration}
            durationInFrames={shot.durationInFrames}
            isPortrait={isPortrait}
          />
        ) : subtitleStyle === "shorts_chunk" ? (
          <ShortsChunkSubtitle
            text={shot.caption || shot.narration}
            durationInFrames={shot.durationInFrames}
            isPortrait={isPortrait}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              bottom: isPortrait ? 115 : 64,
              left: isPortrait ? 48 : 120,
              right: isPortrait ? 48 : 120,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(2, 6, 23, 0.78)",
                color: "#ffffff",
                padding: isPortrait ? "16px 26px" : "18px 36px",
                borderRadius: 16,
                fontSize: isPortrait ? 36 : 40,
                fontWeight: 700,
                fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
                textAlign: "center",
                lineHeight: 1.35,
                boxShadow: "0 8px 30px rgba(0,0,0,0.45)",
                maxWidth: isPortrait ? 980 : 1500,
              }}
            >
              {shot.caption || shot.narration}
            </div>
          </div>
        )
      )}

      {/* Audio for this shot */}
      {shot.audioFile && <Audio src={staticFile(shot.audioFile)} volume={1.0} />}

      {/* Scene-matched Cartoon SFX & Ambient Foley (soft & clean under 1.0 voiceover) */}
      {enableSfx && (
        <>
          <Sequence from={0} durationInFrames={25}>
            <Audio
              src={staticFile(
                hookStyle === "crash_zoom_hook" || hookStyle === "glitch_shock" || shot.expression === "shocked"
                  ? "audio/sfx/sfx_shock_boom.mp3"
                  : "audio/sfx/sfx_whoosh.mp3"
              )}
              volume={0.14}
            />
          </Sequence>
          {(Boolean(shot.calloutText) || Boolean(shot.floatingPopup)) && shot.durationInFrames > 25 && (
            <Sequence from={8} durationInFrames={22}>
              <Audio src={staticFile("audio/sfx/sfx_ding_sparkle.mp3")} volume={0.13} />
            </Sequence>
          )}
          {shot.background === "stormy_night" && (
            <Loop durationInFrames={Math.max(1, Math.round(8 * fps))}>
              <Audio src={staticFile("audio/sfx/sfx_rain_ambient.mp3")} volume={0.08} />
            </Loop>
          )}
          {(shot.background === "volcano" || shot.background === "prehistoric_cave") && (
            <Loop durationInFrames={Math.max(1, Math.round(6 * fps))}>
              <Audio src={staticFile("audio/sfx/sfx_fire_crackle.mp3")} volume={0.08} />
            </Loop>
          )}
          {(shot.background === "forest" ||
            shot.background === "bamboo_grove" ||
            shot.background === "edo_street" ||
            shot.background === "japanese_temple") && (
            <Loop durationInFrames={Math.max(1, Math.round(6 * fps))}>
              <Audio src={staticFile("audio/sfx/sfx_crickets_night.mp3")} volume={0.07} />
            </Loop>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC<ProjectData> = ({
  shots,
  showSubtitles,
  subtitleStyle = "word_pop",
  renderMode = "3d",
  bgmMood = "mystery",
  bgmVolume = 0.08,
  enableSfx = true,
}) => {
  const { fps } = useVideoConfig();
  const bgmFile =
    bgmMood === "cheerful"
      ? "audio/sfx/sfx_bgm_cheerful.mp3"
      : bgmMood === "playful"
      ? "audio/sfx/sfx_bgm_playful.mp3"
      : bgmMood === "chill_happy"
      ? "audio/sfx/sfx_bgm_chill_happy.mp3"
      : bgmMood === "upbeat"
      ? "audio/sfx/sfx_bgm_upbeat.mp3"
      : bgmMood === "cinematic"
      ? "audio/sfx/sfx_bgm_cinematic.mp3"
      : bgmMood === "lofi"
      ? "audio/sfx/sfx_bgm_lofi.mp3"
      : bgmMood === "mystery"
      ? "audio/sfx/sfx_bgm_mystery.mp3"
      : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <Series>
        {shots.map((shot) => (
          <Series.Sequence key={shot.id} durationInFrames={shot.durationInFrames}>
            <ShotScene
              shot={shot}
              showSubtitles={showSubtitles}
              subtitleStyle={subtitleStyle}
              renderMode={renderMode}
              enableSfx={enableSfx}
            />
          </Series.Sequence>
        ))}
      </Series>

      {bgmFile && (
        <Loop durationInFrames={Math.max(1, Math.round(12 * fps))}>
          <Audio src={staticFile(bgmFile)} volume={bgmVolume} />
        </Loop>
      )}
    </AbsoluteFill>
  );
};
