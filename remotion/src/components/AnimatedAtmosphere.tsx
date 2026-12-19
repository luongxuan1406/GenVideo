import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BackgroundType } from "../types";

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  x: (i * 137 + 80) % 1840,
  speed: 2.2 + (i % 4) * 1.1,
  size: 10 + (i % 3) * 6,
  phase: i * 19,
}));

export const AnimatedAtmosphere: React.FC<{ background: BackgroundType }> = ({
  background,
}) => {
  const frame = useCurrentFrame();

  if (background === "japanese_temple" || background === "bamboo_grove") {
    const isSakura = background === "japanese_temple";
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const y = ((frame * p.speed + p.phase * 15) % 1160) - 40;
          const x = p.x + Math.sin(frame * 0.05 + p.phase) * 45;
          const rot = frame * 2.5 + p.phase * 10;
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: p.size,
                height: p.size * 0.65,
                borderRadius: "80% 0 80% 0",
                backgroundColor: isSakura ? "#f472b6" : "#4ade80",
                opacity: 0.78,
                transform: `rotate(${rot}deg)`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (background === "snowy_mountain") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const y = ((frame * (p.speed + 1) + p.phase * 18) % 1120) - 20;
          const x = p.x + Math.sin(frame * 0.04 + p.phase) * 30;
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: p.size * 0.75,
                height: p.size * 0.75,
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                opacity: 0.75,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (background === "stormy_night") {
    const flash = frame % 75 >= 71 && frame % 75 <= 73 ? 0.35 : 0;
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const y = ((frame * 18 + p.phase * 30) % 1120) - 40;
          const x = (p.x - frame * 4 + 19200) % 1920;
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: 3,
                height: 44,
                backgroundColor: "#93c5fd",
                opacity: 0.45,
                transform: "rotate(14deg)",
              }}
            />
          );
        })}
        {flash > 0 && (
          <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flash }} />
        )}
      </AbsoluteFill>
    );
  }

  if (background === "prehistoric_cave" || background === "volcano" || background === "apocalypse_city") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const y = 1080 - ((frame * p.speed + p.phase * 22) % 900);
          const x = p.x + Math.sin(frame * 0.08 + p.phase) * 35;
          const opacity = interpolate(y, [180, 1080], [0, 0.85], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: p.id % 2 === 0 ? "#fb923c" : "#facc15",
                opacity,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (background === "deep_underwater") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const y = 1100 - ((frame * (p.speed + 1.2) + p.phase * 25) % 1140);
          const x = p.x + Math.sin(frame * 0.07 + p.phase) * 24;
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: p.size + 4,
                height: p.size + 4,
                borderRadius: "50%",
                border: "3px solid rgba(125, 211, 252, 0.65)",
                backgroundColor: "rgba(186, 230, 253, 0.15)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (background === "space_cosmos" || background === "cyber_matrix") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map((p) => {
          const pulse = interpolate(
            Math.sin(frame * 0.15 + p.phase),
            [-1, 1],
            [0.2, 0.9]
          );
          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: p.x,
                top: (p.phase * 47) % 820,
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: background === "cyber_matrix" ? "#22d3ee" : "#ffffff",
                opacity: pulse,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  // Subtle warm floating dust motes for indoor scenes (dark_studio, office_desk, etc.)
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {PARTICLES.slice(0, 8).map((p) => {
        const y = ((frame * 0.8 + p.phase * 30) % 900) + 60;
        const x = p.x + Math.sin(frame * 0.03 + p.phase) * 40;
        const op = interpolate(Math.sin(frame * 0.08 + p.phase), [-1, 1], [0.15, 0.55]);
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: "#fde68a",
              opacity: op,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
