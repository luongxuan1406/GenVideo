import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ForegroundParallax, LightingMood } from "../types";

export const ForegroundParallaxLayer: React.FC<{
  type?: ForegroundParallax;
  panX: number;
  panY: number;
}> = ({ type, panX, panY }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  if (!type || type === "none") return null;

  const fgX = panX * 1.85;
  const fgY = panY * 1.65;
  const sway = Math.sin(frame * 0.04) * 8;

  if (type === "mist") {
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX + sway * 1.5}px, ${fgY}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: -40,
            left: "-12%",
            width: "124%",
            height: height * 0.28,
            background:
              "radial-gradient(ellipse at 30% 80%, rgba(226,232,240,0.28) 0%, rgba(148,163,184,0.08) 55%, rgba(0,0,0,0) 80%)",
            filter: "blur(18px)",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (type === "foliage" || type === "dark_branches") {
    const color = type === "dark_branches" ? "#0f172a" : "#14532d";
    const leafColor = type === "dark_branches" ? "#1e293b" : "#166534";
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX + sway}px, ${fgY}px)`,
          filter: "blur(4px)",
          opacity: 0.72,
        }}
      >
        <svg width={width} height={height} style={{ overflow: "visible" }}>
          {/* Bottom-left foreground silhouette */}
          <g transform={`translate(-30, ${height - 210})`}>
            <path
              d="M 0 220 Q 60 110 150 40 Q 95 140 75 220 Z"
              fill={color}
            />
            <ellipse cx={110} cy={70} rx={72} ry={34} transform="rotate(-28 110 70)" fill={leafColor} />
            <ellipse cx={45} cy={120} rx={64} ry={28} transform="rotate(-12 45 120)" fill={color} />
          </g>
          {/* Bottom-right foreground silhouette */}
          <g transform={`translate(${width - 140}, ${height - 230})`}>
            <path
              d="M 160 240 Q 90 120 10 30 Q 65 140 90 240 Z"
              fill={color}
            />
            <ellipse cx={46} cy={65} rx={74} ry={32} transform="rotate(26 46 65)" fill={leafColor} />
            <ellipse cx={105} cy={125} rx={60} ry={28} transform="rotate(14 105 125)" fill={color} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (type === "crossroads_posts") {
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX}px, ${fgY}px)`,
          filter: "blur(3px)",
          opacity: 0.65,
        }}
      >
        <svg width={width} height={height}>
          <rect x={-16} y={height * 0.56} width={38} height={height * 0.48} fill="#292524" />
          <rect x={width - 24} y={height * 0.6} width={40} height={height * 0.44} fill="#1c1917" />
        </svg>
      </AbsoluteFill>
    );
  }

  if (type === "roof_eaves") {
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX * 1.15}px, ${fgY * 0.9}px)`,
          filter: "blur(2.5px)",
          opacity: 0.88,
        }}
      >
        <svg width={width} height={height} style={{ overflow: "visible" }}>
          {/* Top-left overhanging traditional tile eaves */}
          <polygon
            points={`-40,-40 ${width * 0.34},-40 ${width * 0.24},${height * 0.14} -40,${height * 0.20}`}
            fill="#2b1810"
            stroke="#1a0f0a"
            strokeWidth="6"
          />
          <line
            x1={-40}
            y1={height * 0.18}
            x2={width * 0.25}
            y2={height * 0.12}
            stroke="#5c2d16"
            strokeWidth="8"
          />
          {/* Bottom-right corner foliage anchor */}
          <g transform={`translate(${width - 150}, ${height - 200})`}>
            <ellipse cx={105} cy={140} rx={120} ry={78} fill="#14291a" />
            <ellipse cx={40} cy={175} rx={86} ry={58} fill="#1d3b24" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (type === "wooden_table") {
    const tableH = height > width ? height * 0.15 : height * 0.19;
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX * 0.95}px, ${fgY * 0.65}px)`,
          filter: "blur(1.5px)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "-6%",
            right: "-6%",
            bottom: -18,
            height: tableH,
            background: "linear-gradient(180deg, #5c3317 0%, #3b1f0d 22%, #241106 100%)",
            borderTop: "7px solid #854d27",
            boxShadow: "0 -14px 36px rgba(0,0,0,0.55)",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (type === "ots_silhouette") {
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate(${fgX * 1.25}px, ${fgY * 0.8}px)`,
          filter: "blur(5.5px)",
          opacity: 0.78,
        }}
      >
        <svg width={width} height={height} style={{ overflow: "visible" }}>
          {/* Blurred foreground OTS shoulder + head framing bottom-left corner */}
          <ellipse cx={width * 0.08} cy={height * 0.96} rx={width * 0.20} ry={height * 0.18} fill="#18121e" />
          <circle cx={width * 0.11} cy={height * 0.76} r={Math.min(width, height) * 0.11} fill="#231a2c" />
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};

export const DirectionalGroundShadow: React.FC<{
  mood?: LightingMood;
  width?: number;
}> = ({ mood, width = 150 }) => {
  const skew =
    mood === "warm_golden" || mood === "misty_dawn"
      ? "skewX(-52deg) scaleY(0.36)"
      : mood === "dramatic_contrast" || mood === "cool_night"
      ? "skewX(46deg) scaleY(0.34)"
      : "skewX(-28deg) scaleY(0.28)";

  const bg =
    mood === "warm_golden"
      ? "rgba(67, 20, 7, 0.42)"
      : "rgba(2, 6, 23, 0.45)";

  const coreBg =
    mood === "warm_golden"
      ? "rgba(67, 20, 7, 0.62)"
      : "rgba(2, 6, 23, 0.64)";

  return (
    <div
      style={{
        position: "absolute",
        bottom: -10,
        left: "50%",
        transform: "translateX(-50%)",
        pointerEvents: "none",
        zIndex: -1,
      }}
    >
      {/* Directional cast shadow */}
      <div
        style={{
          width: width * 1.15,
          height: 44,
          borderRadius: "50%",
          backgroundColor: bg,
          transform: skew,
          filter: "blur(7px)",
        }}
      />
      {/* Tight ground contact shadow right under feet */}
      <div
        style={{
          position: "absolute",
          top: 6,
          left: "50%",
          width: width * 0.72,
          height: 22,
          borderRadius: "50%",
          backgroundColor: coreBg,
          transform: "translateX(-50%)",
          filter: "blur(2.5px)",
        }}
      />
    </div>
  );
};

export const FloatingPopup: React.FC<{
  text?: string;
  isPortrait?: boolean;
  charScale?: number;
}> = ({ text, isPortrait = false, charScale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  if (!text || !text.trim()) return null;

  const pop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 10, stiffness: 190 },
  });
  const riseY = interpolate(frame, [8, Math.min(durationInFrames, 65)], [0, -68], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fade = interpolate(
    frame,
    [0, 10, Math.max(24, durationInFrames - 18), durationInFrames],
    [0, 1, 1, 0],
    { extrapolateRight: "clamp" }
  );

  const isNegative = text.trim().startsWith("-");
  const color = isNegative ? "#ef4444" : "#facc15";
  const bottomPct = Math.round(Math.max(100, charScale * 98 + 4));

  return (
    <div
      style={{
        position: "absolute",
        bottom: `${bottomPct}%`,
        left: "82%",
        transform: `translate(-50%, ${riseY}px) scale(${pop})`,
        opacity: fade,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          color,
          fontSize: isPortrait ? 64 : 68,
          fontWeight: 900,
          fontFamily: '"Noto Sans JP", "Segoe UI", sans-serif',
          whiteSpace: "nowrap",
          textShadow:
            "4px 4px 0 #0f172a, -4px -4px 0 #0f172a, 4px -4px 0 #0f172a, -4px 4px 0 #0f172a, 0 10px 24px rgba(0,0,0,0.6)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const splitIntoChunks = (text: string, wordsPerChunk = 3): string[] => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  if (words.length <= 1) {
    // Japanese/Chinese without spaces: split every ~7 chars
    const chunks: string[] = [];
    for (let i = 0; i < clean.length; i += 7) {
      chunks.push(clean.slice(i, i + 7));
    }
    return chunks;
  }
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk).join(" "));
  }
  return chunks;
};

export const ShortsChunkSubtitle: React.FC<{
  text: string;
  durationInFrames: number;
  isPortrait: boolean;
}> = ({ text, durationInFrames, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chunks = splitIntoChunks(text, 3);
  if (chunks.length === 0) return null;

  const framesPerChunk = Math.max(8, durationInFrames / chunks.length);
  const chunkIdx = Math.min(chunks.length - 1, Math.floor(frame / framesPerChunk));
  const localFrame = frame - chunkIdx * framesPerChunk;

  const pop = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 14, stiffness: 260 },
  });
  const scale = interpolate(pop, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: isPortrait ? "15.5%" : "7.5%",
        left: isPortrait ? 40 : 120,
        right: isPortrait ? 40 : 120,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 26,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          color: "#ffffff",
          fontSize: isPortrait ? 54 : 50,
          fontWeight: 900,
          fontFamily: '"Nunito", "Baloo 2", "Segoe UI", system-ui, sans-serif',
          textAlign: "center",
          lineHeight: 1.18,
          WebkitTextStroke: isPortrait ? "11px #110d0a" : "9px #110d0a",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.72)",
          maxWidth: isPortrait ? 960 : 1520,
        }}
      >
        {chunks[chunkIdx]}
      </div>
    </div>
  );
};
