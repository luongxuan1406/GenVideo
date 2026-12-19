import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundType, LightingMood } from "../types";

/**
 * Z = -1: Perspective Ground Stage & Horizon Blending
 * Gives 2D cutout characters a tactile perspective floor/courtyard/alley plane
 * so feet sit physically grounded inside the environment instead of floating.
 */
export const DioramaGroundPlane: React.FC<{
  background: BackgroundType;
  mood?: LightingMood;
  isPortrait: boolean;
}> = ({ background, mood, isPortrait }) => {
  const isInterior = [
    "office_desk",
    "classroom",
    "library_hall",
    "cozy_bedroom",
    "cafe_shop",
    "science_lab",
    "courtroom_stage",
    "server_room",
    "dark_studio",
  ].includes(background);

  const isNight =
    mood === "cool_night" ||
    mood === "neon_cyber" ||
    ["stormy_night", "tokyo_night", "apocalypse_city", "space_cosmos", "cyber_matrix"].includes(
      background
    );

  const isWarmEarth = [
    "desert_pyramids",
    "savanna_sunset",
    "mars_surface",
    "ancient_ruins",
    "edo_street",
    "japanese_temple",
    "samurai_castle",
    "prehistoric_cave",
  ].includes(background);

  const floorTop = isNight
    ? "rgba(15, 23, 42, 0.0)"
    : isWarmEarth
    ? "rgba(120, 53, 15, 0.0)"
    : isInterior
    ? "rgba(41, 27, 18, 0.0)"
    : "rgba(20, 42, 28, 0.0)";

  const floorMid = isNight
    ? "rgba(15, 23, 42, 0.42)"
    : isWarmEarth
    ? "rgba(92, 48, 22, 0.36)"
    : isInterior
    ? "rgba(56, 33, 18, 0.44)"
    : "rgba(24, 46, 30, 0.34)";

  const floorBot = isNight
    ? "rgba(2, 6, 23, 0.72)"
    : isWarmEarth
    ? "rgba(67, 26, 10, 0.58)"
    : isInterior
    ? "rgba(28, 16, 8, 0.68)"
    : "rgba(12, 24, 16, 0.56)";

  const lineTint = isNight
    ? "rgba(148, 163, 184, 0.08)"
    : isWarmEarth
    ? "rgba(254, 215, 170, 0.12)"
    : "rgba(255, 247, 230, 0.09)";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Ground perspective band at lower third */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isPortrait ? "34%" : "32%",
          background: `linear-gradient(180deg, ${floorTop} 0%, ${floorMid} 38%, ${floorBot} 100%)`,
        }}
      />
      {/* Subtle perspective floor lines / plank or cobblestone cues */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, opacity: 0.75 }}
      >
        {[720, 768, 824, 892, 965].map((y, i) => (
          <line
            key={`h-${i}`}
            x1="0"
            y1={y}
            x2="1000"
            y2={y}
            stroke={lineTint}
            strokeWidth={1.2 + i * 0.4}
          />
        ))}
        {/* Converging perspective lines toward vanishing point */}
        {[-320, -140, 140, 320].map((dx, i) => (
          <line
            key={`p-${i}`}
            x1={500 + dx * 0.32}
            y1="690"
            x2={500 + dx * 2.1}
            y2="1000"
            stroke={lineTint}
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Z = -0.5: Volumetric Diagonal Light Shafts + Sandwiched Atmospheric Mid-Mist
 * Sits BEHIND the hero character (Z=0) and IN FRONT OF background / extra characters (Z=-1),
 * creating unmistakable 2.5D storybook air depth (matching the village mist & sunbeam technique).
 */
export const DioramaMidAtmosphere: React.FC<{
  mood?: LightingMood;
  background: BackgroundType;
  panX: number;
}> = ({ mood, background, panX }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const drift = Math.sin(frame * 0.025) * 28;
  const isNight =
    mood === "cool_night" ||
    mood === "neon_cyber" ||
    ["stormy_night", "tokyo_night", "apocalypse_city"].includes(background);
  const isGolden =
    mood === "warm_golden" ||
    mood === "misty_dawn" ||
    ["savanna_sunset", "edo_street", "japanese_temple", "desert_pyramids"].includes(background);

  const mistColor = isNight
    ? "rgba(125, 168, 235, 0.20)"
    : isGolden
    ? "rgba(255, 234, 198, 0.26)"
    : "rgba(241, 245, 249, 0.16)";

  const rayColor = isNight
    ? "rgba(147, 197, 253, 0.16)"
    : mood === "dramatic_contrast"
    ? "rgba(254, 215, 130, 0.22)"
    : "rgba(255, 236, 179, 0.24)";

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        transform: `translateX(${-panX * 0.18 + drift * 0.4}px)`,
      }}
    >
      {/* Diagonal Volumetric Sunbeams / Window Light Polygons */}
      <svg
        width={width}
        height={height}
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={{ mixBlendMode: "screen", opacity: 0.85 }}
      >
        <defs>
          <linearGradient id="dioramaRayGrad" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor={rayColor} stopOpacity="1" />
            <stop offset="72%" stopColor={rayColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={rayColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="120,0 320,0 540,1000 220,1000" fill="url(#dioramaRayGrad)" />
        <polygon points="480,0 640,0 880,1000 620,1000" fill="url(#dioramaRayGrad)" opacity="0.7" />
      </svg>

      {/* Sandwiched Mid-Plane Atmospheric Mist Veil (veils background, keeps foreground Hero crisp) */}
      <div
        style={{
          position: "absolute",
          left: "-12%",
          right: "-12%",
          bottom: "16%",
          height: "46%",
          background: `radial-gradient(ellipse at 50% 62%, ${mistColor} 0%, rgba(255,255,255,0.03) 56%, rgba(0,0,0,0) 82%)`,
          filter: "blur(24px)",
          transform: `translateX(${drift}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Final Film-Grade Subtle Vignette & Warm/Cool Storybook Polish
 */
export const DioramaVignette: React.FC<{ mood?: LightingMood }> = ({ mood }) => {
  const edgeColor =
    mood === "warm_golden"
      ? "rgba(42, 18, 8, 0.34)"
      : mood === "cool_night"
      ? "rgba(4, 10, 28, 0.46)"
      : "rgba(10, 14, 24, 0.32)";

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, ${edgeColor} 100%)`,
      }}
    />
  );
};
