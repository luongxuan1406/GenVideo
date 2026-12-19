import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { InteractionType, PropType } from "../types";

export interface CharacterMotion {
  dx: number;
  dy: number;
  tilt: number;
  isSpeaking: boolean;
}

export const getInteractionMotion = (
  interaction: InteractionType | undefined,
  roleIndex: number,
  frame: number,
  durationInFrames: number
): CharacterMotion => {
  const half = Math.max(15, Math.floor(durationInFrames / 2));
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });

  switch (interaction) {
    case "dialogue": {
      const speaking = roleIndex === 0 ? frame < half : roleIndex === 1 ? frame >= half : frame >= half + 12;
      const bounce = speaking ? Math.abs(Math.sin(frame * 0.35)) * -6 : 0;
      const lean = speaking ? (roleIndex === 0 ? 4 : -4) : 0;
      return { dx: 0, dy: bounce, tilt: lean, isSpeaking: speaking };
    }
    case "argue": {
      const stepIn = interpolate(frame, [0, 18], [0, roleIndex === 0 ? 36 : -36], {
        extrapolateRight: "clamp",
      });
      const shake = Math.sin(frame * 0.9 + roleIndex * 2) * 5;
      const lean = roleIndex === 0 ? 8 : -8;
      return { dx: stepIn + shake, dy: -Math.abs(Math.sin(frame * 0.6)) * 6, tilt: lean, isSpeaking: true };
    }
    case "handover": {
      const reach = Math.sin(progress * Math.PI) * (roleIndex === 0 ? 28 : -28);
      return {
        dx: reach,
        dy: 0,
        tilt: roleIndex === 0 ? 5 * Math.sin(progress * Math.PI) : -5 * Math.sin(progress * Math.PI),
        isSpeaking: roleIndex === 0 ? frame < half : frame >= half,
      };
    }
    case "explain": {
      const nod = roleIndex > 0 && frame >= half ? Math.sin(frame * 0.4) * 5 : 0;
      return {
        dx: 0,
        dy: nod,
        tilt: roleIndex === 0 ? 4 : -3,
        isSpeaking: roleIndex === 0,
      };
    }
    case "celebrate": {
      const closer = interpolate(frame, [0, 20], [0, roleIndex === 0 ? 42 : -42], {
        extrapolateRight: "clamp",
      });
      const jump = -Math.abs(Math.sin(frame * 0.32 + roleIndex * 0.6)) * 28;
      return { dx: closer, dy: jump, tilt: Math.sin(frame * 0.32) * 5, isSpeaking: true };
    }
    case "chase": {
      const travel = interpolate(progress, [0, 1], [-220, 260]);
      const bob = -Math.abs(Math.sin(frame * 0.55 + roleIndex)) * 16;
      return { dx: travel, dy: bob, tilt: 12, isSpeaking: roleIndex === 0 };
    }
    case "none":
    default:
      return { dx: 0, dy: 0, tilt: 0, isSpeaking: false };
  }
};

export const SpeechBubble: React.FC<{
  text?: string;
  align?: "left" | "right" | "center";
  delayFrames?: number;
  isPortrait?: boolean;
  charScale?: number;
}> = ({ text, align = "center", delayFrames = 6, isPortrait = false, charScale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cleaned = text?.trim() || "";
  if (!cleaned || cleaned === "..." || cleaned === "…") return null;

  const pop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  const floatY = Math.sin(frame * 0.14) * 4;
  const bottomPct = Math.round(Math.max(104, charScale * 102 + 8));

  return (
    <div
      style={{
        position: "absolute",
        bottom: `${bottomPct}%`,
        left: "50%",
        transform: `translate(-50%, ${floatY}px) scale(${pop})`,
        transformOrigin: "bottom center",
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: "#ffffff",
          color: "#0f172a",
          border: "4px solid #0f172a",
          borderRadius: 22,
          padding: isPortrait ? "10px 18px" : "12px 22px",
          fontSize: isPortrait ? 28 : 32,
          fontWeight: 800,
          fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
          whiteSpace: "nowrap",
          maxWidth: isPortrait ? 340 : 440,
          overflow: "hidden",
          textOverflow: "ellipsis",
          boxShadow: "0 8px 18px rgba(15, 23, 42, 0.35)",
        }}
      >
        {text}
        {/* Bubble tail */}
        <div
          style={{
            position: "absolute",
            bottom: -14,
            left: align === "left" ? "30%" : align === "right" ? "70%" : "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: 20,
            height: 20,
            backgroundColor: "#ffffff",
            borderRight: "4px solid #0f172a",
            borderBottom: "4px solid #0f172a",
          }}
        />
      </div>
    </div>
  );
};

export const InteractionEffects: React.FC<{
  interaction?: InteractionType;
  prop?: PropType;
  durationInFrames: number;
  isPortrait: boolean;
}> = ({ interaction, prop, durationInFrames, isPortrait }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  if (!interaction || interaction === "none") return null;

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });
  const cx = width * 0.5;
  const cy = isPortrait ? height * 0.56 : height * 0.52;

  if (interaction === "argue") {
    const pulse = 0.85 + 0.25 * Math.abs(Math.sin(frame * 0.5));
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height}>
          <g transform={`translate(${cx}, ${cy - 80}) scale(${pulse})`}>
            <polygon
              points="-18,-52 14,-52 -4,-8 22,-8 -16,54 -2,8 -26,8"
              fill="#facc15"
              stroke="#dc2626"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <line x1={-56} y1={-24} x2={-36} y2={-10} stroke="#ef4444" strokeWidth={5} strokeLinecap="round" />
            <line x1={56} y1={-24} x2={36} y2={-10} stroke="#ef4444" strokeWidth={5} strokeLinecap="round" />
            <line x1={-52} y1={24} x2={-34} y2={12} stroke="#f97316" strokeWidth={5} strokeLinecap="round" />
            <line x1={52} y1={24} x2={34} y2={12} stroke="#f97316" strokeWidth={5} strokeLinecap="round" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (interaction === "handover") {
    const t = interpolate(frame, [10, Math.max(25, durationInFrames - 15)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const x = interpolate(t, [0, 1], [width * 0.34, width * 0.66]);
    const y = cy - Math.sin(t * Math.PI) * 110;
    const itemColor = prop === "coins" ? "#facc15" : prop === "coffee_cup" ? "#f97316" : "#38bdf8";
    const itemLabel = prop === "coins" ? "¥" : prop === "scroll" ? "📜" : prop === "coffee_cup" ? "☕" : "★";

    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height}>
          {/* Dashed arc path */}
          <path
            d={`M ${width * 0.34} ${cy} Q ${cx} ${cy - 160} ${width * 0.66} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={4}
            strokeDasharray="10 10"
          />
          <g transform={`translate(${x}, ${y}) rotate(${t * 360})`}>
            <circle cx={0} cy={0} r={26} fill={itemColor} stroke="#0f172a" strokeWidth={4} />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fontSize={26}
              fontWeight={900}
              fill="#0f172a"
            >
              {itemLabel}
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (interaction === "celebrate") {
    const pieces = Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 40 + ((frame * 4 + i * 19) % 180);
      const px = cx + Math.cos(angle) * dist;
      const py = cy - 90 + Math.sin(angle) * dist * 0.7;
      const colors = ["#facc15", "#f43f5e", "#38bdf8", "#4ade80", "#a855f7"];
      return { px, py, color: colors[i % colors.length], rot: frame * 8 + i * 30 };
    });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height}>
          {pieces.map((p, idx) => (
            <rect
              key={idx}
              x={p.px - 6}
              y={p.py - 4}
              width={12}
              height={8}
              rx={2}
              fill={p.color}
              transform={`rotate(${p.rot} ${p.px} ${p.py})`}
            />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  if (interaction === "explain" && progress > 0.45) {
    const pop = interpolate(progress, [0.45, 0.58], [0, 1], { extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height}>
          <g transform={`translate(${width * 0.68}, ${cy - 210}) scale(${pop})`}>
            <circle cx={0} cy={0} r={24} fill="#fef08a" stroke="#ca8a04" strokeWidth={4} />
            <text x={0} y={10} textAnchor="middle" fontSize={28} fontWeight={900} fill="#854d0e">
              !
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};
