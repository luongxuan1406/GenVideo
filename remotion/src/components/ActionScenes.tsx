import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ActionType, ExpressionType, PoseType } from "../types";
import { StickFigure } from "./StickFigure";

interface ActionSceneProps {
  action: ActionType;
  durationInFrames: number;
  pose: PoseType;
  expression: ExpressionType;
  accentColor?: string;
  renderCharacter?: (overridePose: PoseType, scale?: number) => React.ReactNode;
}

const WoodenBoat: React.FC<{ bobY: number; tilt: number }> = ({ bobY, tilt }) => (
  <svg
    width="260"
    height="220"
    viewBox="0 0 260 220"
    style={{
      transform: `translateY(${bobY}px) rotate(${tilt}deg)`,
      overflow: "visible",
      filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.4))",
    }}
  >
    {/* Mast */}
    <rect x="124" y="25" width="12" height="128" rx="4" fill="#451a03" stroke="#0f172a" strokeWidth="4" />
    {/* Sail */}
    <path
      d="M 136 32 Q 210 75 198 130 L 136 125 Z"
      fill="#fef3c7"
      stroke="#0f172a"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />
    {/* Flag */}
    <polygon points="124,25 84,36 124,48" fill="#ef4444" stroke="#0f172a" strokeWidth="3" />
    {/* Hull */}
    <path
      d="M 22 142 L 238 142 L 204 196 Q 130 206 56 196 Z"
      fill="#92400e"
      stroke="#0f172a"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path d="M 32 158 L 228 158" stroke="#78350f" strokeWidth="5" />
    {/* Water ripples */}
    <path
      d="M 18 202 Q 70 192 130 202 T 242 202"
      fill="none"
      stroke="#bae6fd"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </svg>
);

export const ActionScene: React.FC<ActionSceneProps> = ({
  action,
  durationInFrames,
  pose,
  expression,
  accentColor,
  renderCharacter,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const charScale = isPortrait ? 0.72 : 0.85;

  const drawChar = (p: PoseType, s = charScale) =>
    renderCharacter ? (
      renderCharacter(p, s)
    ) : (
      <StickFigure pose={p} expression={expression} accentColor={accentColor} scale={s} />
    );

  if (action === "jump_onto_boat" || action === "sail_map") {
    const jumpEnd = Math.max(20, Math.floor(durationInFrames * 0.34));
    const asiaX = width * 0.16;
    const boatStartX = width * 0.28;
    const boatEndX = width * 0.77;
    const baseY = height * (isPortrait ? 0.56 : 0.62);

    const isJumping = action === "jump_onto_boat" && frame < jumpEnd;
    const jumpProg = interpolate(frame, [0, jumpEnd], [0, 1], { extrapolateRight: "clamp" });
    const sailProg = interpolate(
      frame,
      [action === "jump_onto_boat" ? jumpEnd : 0, durationInFrames - 8],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    const boatX = interpolate(sailProg, [0, 1], [boatStartX, boatEndX]);
    const bobY = Math.sin(frame * 0.18) * 7;
    const tilt = Math.sin(frame * 0.14) * 2.5;

    const charX = isJumping ? interpolate(jumpProg, [0, 1], [asiaX, boatStartX]) : boatX;
    const jumpArc = isJumping ? -Math.sin(jumpProg * Math.PI) * 185 : 0;
    const charY = (isJumping ? baseY - 25 : baseY - 82 + bobY) + jumpArc;

    return (
      <AbsoluteFill>
        {/* Map Ocean & Continents Backdrop */}
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <linearGradient id="oceanMap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width={width} height={height} fill="url(#oceanMap)" />

          {/* Map Grid Lines */}
          {[0.2, 0.4, 0.6, 0.8].map((r, i) => (
            <line
              key={`v${i}`}
              x1={width * r}
              y1={0}
              x2={width * r}
              y2={height}
              stroke="rgba(186,230,253,0.16)"
              strokeWidth="2"
            />
          ))}
          {[0.25, 0.5, 0.75].map((r, i) => (
            <line
              key={`h${i}`}
              x1={0}
              y1={height * r}
              x2={width}
              y2={height * r}
              stroke="rgba(186,230,253,0.16)"
              strokeWidth="2"
            />
          ))}

          {/* Asia Continent (Left) */}
          <path
            d={`M 0 ${height * 0.28} Q ${width * 0.18} ${height * 0.34} ${width * 0.24} ${height * 0.52} Q ${width * 0.21} ${height * 0.72} 0 ${height * 0.82} Z`}
            fill="#84cc16"
            stroke="#365314"
            strokeWidth="6"
          />
          <text
            x={width * 0.1}
            y={height * 0.46}
            fontSize={isPortrait ? 38 : 48}
            fontWeight="900"
            fill="#1a2e05"
            textAnchor="middle"
            fontFamily='"Noto Sans JP", sans-serif'
          >
            ASIA
          </text>

          {/* Americas Continent (Right) */}
          <path
            d={`M ${width} ${height * 0.22} Q ${width * 0.78} ${height * 0.32} ${width * 0.76} ${height * 0.54} Q ${width * 0.82} ${height * 0.76} ${width} ${height * 0.84} Z`}
            fill="#eab308"
            stroke="#713f12"
            strokeWidth="6"
          />
          <text
            x={width * 0.89}
            y={height * 0.46}
            fontSize={isPortrait ? 34 : 44}
            fontWeight="900"
            fill="#422006"
            textAnchor="middle"
            fontFamily='"Noto Sans JP", sans-serif'
          >
            AMERICAS
          </text>

          {/* Animated Dashed Sea Route */}
          <path
            d={`M ${boatStartX} ${baseY + 45} Q ${width * 0.52} ${baseY - 40} ${boatEndX} ${baseY + 45}`}
            fill="none"
            stroke="#fef08a"
            strokeWidth="7"
            strokeDasharray="18 14"
            opacity="0.85"
          />
        </svg>

        {/* Character */}
        <div
          style={{
            position: "absolute",
            left: charX,
            top: charY,
            transform: "translate(-50%, -70%)",
          }}
        >
          {drawChar(isJumping ? "celebrate" : pose, charScale * 0.82)}
        </div>

        {/* Wooden Sailboat */}
        <div
          style={{
            position: "absolute",
            left: boatX,
            top: baseY + 10,
            transform: "translate(-50%, -50%)",
          }}
        >
          <WoodenBoat bobY={bobY} tilt={tilt} />
        </div>
      </AbsoluteFill>
    );
  }

  if (action === "walk_across") {
    const x = interpolate(frame, [0, durationInFrames], [width * 0.16, width * 0.84], {
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          bottom: height * (isPortrait ? 0.22 : 0.16),
          transform: "translateX(-50%)",
        }}
      >
        {drawChar("walk", charScale)}
      </div>
    );
  }

  if (action === "climb_up") {
    const prog = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
    const x = interpolate(prog, [0, 1], [width * 0.22, width * 0.72]);
    const y = interpolate(prog, [0, 1], [height * 0.75, height * 0.36]);
    return (
      <AbsoluteFill>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          <polygon
            points={`0,${height} ${width * 0.76},${height * 0.36} ${width},${height * 0.45} ${width},${height}`}
            fill="#475569"
            stroke="#0f172a"
            strokeWidth="8"
          />
          <polygon
            points={`${width * 0.62},${height * 0.47} ${width * 0.76},${height * 0.36} ${width * 0.89},${height * 0.41} ${width * 0.78},${height * 0.52}`}
            fill="#f8fafc"
          />
        </svg>
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            transform: "translate(-50%, -88%)",
          }}
        >
          {drawChar("walk", charScale * 0.85)}
        </div>
      </AbsoluteFill>
    );
  }

  if (action === "rocket_launch") {
    const launchProg = interpolate(frame, [15, durationInFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const yOffset = interpolate(launchProg * launchProg, [0, 1], [0, -height * 0.65]);
    const shake = frame > 10 && launchProg < 0.4 ? Math.sin(frame * 1.8) * 5 : 0;

    return (
      <div
        style={{
          position: "absolute",
          left: width * 0.5 + shake,
          bottom: height * 0.18 - yOffset,
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "flex-end",
          gap: 10,
        }}
      >
        {drawChar("celebrate", charScale * 0.8)}
        <svg width="180" height="260" viewBox="0 0 200 260">
          <path d="M 100 18 C 142 64 142 135 126 172 L 74 172 C 58 135 58 64 100 18 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="6" />
          <polygon points="74,132 40,178 74,172" fill="#ef4444" stroke="#0f172a" strokeWidth="5" />
          <polygon points="126,132 160,178 126,172" fill="#ef4444" stroke="#0f172a" strokeWidth="5" />
          <circle cx="100" cy="88" r="20" fill="#38bdf8" stroke="#0f172a" strokeWidth="5" />
          <polygon
            points={`82,172 100,${225 + Math.sin(frame * 0.8) * 20} 118,172`}
            fill="#f97316"
          />
        </svg>
      </div>
    );
  }

  if (action === "fly_plane") {
    const prog = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
    const x = interpolate(prog, [0, 1], [width * 0.12, width * 0.86]);
    const y = interpolate(prog, [0, 1], [height * 0.62, height * 0.34]) + Math.sin(frame * 0.18) * 14;
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: "translate(-50%, -50%) rotate(-10deg)",
        }}
      >
        <div style={{ position: "relative", width: 280, height: 180 }}>
          <div style={{ position: "absolute", left: 75, top: -95 }}>
            {drawChar("wave", charScale * 0.55)}
          </div>
          <svg width="280" height="160" viewBox="0 0 280 160">
            <path d="M 30 92 L 210 72 Q 255 72 255 98 Q 255 124 210 124 L 42 114 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="5" />
            <polygon points="110,82 155,35 185,35 155,78" fill="#fca5a5" stroke="#0f172a" strokeWidth="4" />
            <polygon points="28,92 14,50 48,50 62,90" fill="#dc2626" stroke="#0f172a" strokeWidth="4" />
            <rect x="255" y="62" width="10" height="72" rx="4" fill="#cbd5e1" stroke="#0f172a" strokeWidth="3" />
          </svg>
        </div>
      </div>
    );
  }

  if (action === "run_away") {
    const x = interpolate(frame, [0, durationInFrames], [width * 0.12, width * 0.88], {
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          bottom: height * (isPortrait ? 0.22 : 0.16),
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <svg width="110" height="120" viewBox="0 0 110 120" style={{ marginRight: -20 }}>
          <line x1="15" y1="30" x2="95" y2="30" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          <line x1="5" y1="60" x2="85" y2="60" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.75" />
          <line x1="25" y1="90" x2="95" y2="90" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
        </svg>
        {drawChar("run", charScale)}
      </div>
    );
  }

  if (action === "drive_car") {
    const x = interpolate(frame, [0, durationInFrames], [width * 0.14, width * 0.86], {
      extrapolateRight: "clamp",
    });
    const bounce = Math.sin(frame * 0.6) * 3;
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          bottom: height * (isPortrait ? 0.22 : 0.15) + bounce,
          transform: "translateX(-50%)",
        }}
      >
        <div style={{ position: "relative", width: 320, height: 220 }}>
          <div style={{ position: "absolute", left: 72, top: -45 }}>
            {drawChar("happy" === expression ? "wave" : pose, charScale * 0.6)}
          </div>
          <svg width="320" height="180" viewBox="0 0 320 180" style={{ position: "absolute", bottom: 0 }}>
            <path d="M 30 95 L 70 50 L 210 50 L 265 95 L 295 105 Q 305 125 295 140 L 25 140 Q 15 120 30 95 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="6" strokeLinejoin="round" />
            <polygon points="82,58 145,58 145,92 58,92" fill="#bae6fd" stroke="#0f172a" strokeWidth="4" />
            <polygon points="158,58 205,58 242,92 158,92" fill="#bae6fd" stroke="#0f172a" strokeWidth="4" />
            <circle cx="85" cy="142" r="28" fill="#1e293b" stroke="#0f172a" strokeWidth="5" />
            <circle cx="85" cy="142" r="11" fill="#cbd5e1" />
            <circle cx="235" cy="142" r="28" fill="#1e293b" stroke="#0f172a" strokeWidth="5" />
            <circle cx="235" cy="142" r="11" fill="#cbd5e1" />
          </svg>
        </div>
      </div>
    );
  }

  if (action === "swim_ocean") {
    const x = interpolate(frame, [0, durationInFrames], [width * 0.18, width * 0.82], {
      extrapolateRight: "clamp",
    });
    const bob = Math.sin(frame * 0.25) * 12;
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: x,
            top: height * 0.56 + bob,
            transform: "translate(-50%, -45%) rotate(15deg)",
          }}
        >
          {drawChar("walk", charScale * 0.85)}
        </div>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} style={{ pointerEvents: "none" }}>
          <path
            d={`M 0 ${height * 0.62} Q ${width * 0.25} ${height * 0.58} ${width * 0.5} ${height * 0.62} T ${width} ${height * 0.62} L ${width} ${height} L 0 ${height} Z`}
            fill="#0284c7"
            opacity="0.72"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  if (action === "parachute_drop") {
    const prog = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
    const y = interpolate(prog, [0, 1], [height * 0.18, height * 0.62]);
    const sway = Math.sin(frame * 0.1) * 12;
    return (
      <div
        style={{
          position: "absolute",
          left: width * 0.5 + Math.sin(frame * 0.06) * 50,
          top: y,
          transform: `translate(-50%, -50%) rotate(${sway}deg)`,
        }}
      >
        <svg width="240" height="160" viewBox="0 0 240 160" style={{ display: "block", margin: "0 auto" }}>
          <path d="M 20 100 A 100 90 0 0 1 220 100 Z" fill="#f97316" stroke="#0f172a" strokeWidth="5" />
          <path d="M 70 100 A 50 90 0 0 1 170 100 Z" fill="#facc15" stroke="#0f172a" strokeWidth="4" />
          <line x1="25" y1="100" x2="120" y2="158" stroke="#e2e8f0" strokeWidth="3" />
          <line x1="215" y1="100" x2="120" y2="158" stroke="#e2e8f0" strokeWidth="3" />
          <line x1="120" y1="100" x2="120" y2="158" stroke="#e2e8f0" strokeWidth="3" />
        </svg>
        <div style={{ marginTop: -25 }}>{drawChar("jump", charScale * 0.8)}</div>
      </div>
    );
  }

  if (action === "teleport") {
    const mid = Math.floor(durationInFrames * 0.48);
    const outProg = interpolate(frame, [mid - 10, mid], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const inProg = interpolate(frame, [mid, mid + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const isSecond = frame >= mid;
    const x = isSecond ? width * 0.72 : width * 0.28;
    const scaleX = isSecond ? Math.max(0.08, inProg) : Math.max(0.08, outProg);
    const beamOpacity = frame >= mid - 12 && frame <= mid + 12 ? 0.85 : 0;
    return (
      <AbsoluteFill>
        {beamOpacity > 0 && (
          <div
            style={{
              position: "absolute",
              left: x - 90,
              top: 0,
              width: 180,
              height: "100%",
              background: "linear-gradient(180deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.85) 50%, rgba(168,85,247,0.9) 100%)",
              opacity: beamOpacity,
              pointerEvents: "none",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            left: x,
            bottom: height * (isPortrait ? 0.22 : 0.16),
            transform: `translateX(-50%) scaleX(${scaleX})`,
          }}
        >
          {drawChar(isSecond ? "celebrate" : pose, charScale)}
        </div>
      </AbsoluteFill>
    );
  }

  if (action === "float_space") {
    const x = width * 0.5 + Math.sin(frame * 0.04) * (isPortrait ? 120 : 220);
    const y = height * 0.48 + Math.cos(frame * 0.06) * 55;
    const rot = Math.sin(frame * 0.035) * 18;
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            transform: `translate(-50%, -50%) rotate(${rot}deg)`,
          }}
        >
          {drawChar("jump", charScale)}
        </div>
      </AbsoluteFill>
    );
  }

  if (action === "push_heavy") {
    const prog = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
    const baseX = interpolate(prog, [0, 1], [width * 0.24, width * 0.52]);
    const wobble = Math.sin(frame * 0.5) * 3;
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: baseX,
            bottom: height * (isPortrait ? 0.22 : 0.16),
            transform: `translateX(-50%) translateX(${wobble}px)`,
          }}
        >
          {drawChar("walk", charScale * 0.92)}
        </div>
        <svg
          width="220"
          height="190"
          viewBox="0 0 220 190"
          style={{
            position: "absolute",
            left: baseX + (isPortrait ? 150 : 190),
            bottom: height * (isPortrait ? 0.22 : 0.16),
            transform: "translateX(-50%)",
            filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.45))",
          }}
        >
          <path d="M 24 168 L 40 58 Q 110 18 180 62 L 198 168 Z" fill="#64748b" stroke="#0f172a" strokeWidth="8" strokeLinejoin="round" />
          <path d="M 62 110 L 118 82 L 154 124" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <text x="110" y="146" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fef08a" fontFamily="sans-serif">
            300KG
          </text>
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};
