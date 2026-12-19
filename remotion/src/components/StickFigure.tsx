import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterType, ExpressionType, PoseType } from "../types";

interface StickFigureProps {
  pose: PoseType;
  expression: ExpressionType;
  character?: CharacterType;
  accentColor?: string;
  scale?: number;
  flipX?: boolean;
  isSpeaking?: boolean;
  chibiMode?: boolean;
}

const KamonCrest: React.FC<{ cx: number; cy: number; r?: number }> = ({
  cx,
  cy,
  r = 12,
}) => (
  <g transform={`translate(${cx}, ${cy})`}>
    <circle cx={0} cy={0} r={r} fill="#e2e8f0" stroke="#111827" strokeWidth={2} />
    <circle cx={0} cy={0} r={r * 0.78} fill="none" stroke="#334155" strokeWidth={1.2} />
    {[0, 72, 144, 216, 288].map((deg) => (
      <ellipse
        key={deg}
        cx={0}
        cy={-r * 0.42}
        rx={r * 0.22}
        ry={r * 0.34}
        fill="#334155"
        transform={`rotate(${deg})`}
      />
    ))}
    <circle cx={0} cy={0} r={r * 0.18} fill="#e2e8f0" />
  </g>
);

export const StickFigure: React.FC<StickFigureProps> = ({
  pose,
  expression,
  character = "samurai",
  accentColor = "#243354",
  scale = 1,
  flipX = false,
  isSpeaking = false,
  chibiMode = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const breath = Math.sin(frame * 0.12) * 2.5 + (isSpeaking ? Math.abs(Math.sin(frame * 0.45)) * -4 : 0);
  const walkCycle = Math.sin(frame * 0.25);

  let bodyRotate = 0;
  let headRotate = -4;
  let offsetX = 0;
  let offsetY = interpolate(enter, [0, 1], [35, 0]) + breath;

  let leftArmAngle = 4;
  let rightArmAngle = -14;
  let leftLegAngle = 6;
  let rightLegAngle = -6;

  switch (pose) {
    case "wave":
      rightArmAngle = -55 + Math.sin(frame * 0.35) * 16;
      leftArmAngle = 6;
      headRotate = -6;
      break;
    case "walk":
      offsetX = Math.sin(frame * 0.06) * 35;
      offsetY += Math.abs(walkCycle) * -8;
      leftArmAngle = walkCycle * 18;
      rightArmAngle = -walkCycle * 18;
      leftLegAngle = -walkCycle * 24;
      rightLegAngle = walkCycle * 24;
      headRotate = Math.sin(frame * 0.12) * 3;
      break;
    case "run": {
      const runCycle = Math.sin(frame * 0.5);
      offsetX = Math.sin(frame * 0.1) * 42;
      offsetY += Math.abs(runCycle) * -16;
      bodyRotate = 12;
      headRotate = -6;
      leftArmAngle = runCycle * 42;
      rightArmAngle = -runCycle * 42;
      leftLegAngle = -runCycle * 44;
      rightLegAngle = runCycle * 44;
      break;
    }
    case "jump": {
      const jumpH = Math.abs(Math.sin(frame * 0.22)) * 55;
      offsetY -= jumpH;
      leftArmAngle = 48;
      rightArmAngle = -48;
      leftLegAngle = 18;
      rightLegAngle = -18;
      break;
    }
    case "shrug":
      leftArmAngle = 42 + Math.sin(frame * 0.15) * 5;
      rightArmAngle = -42 - Math.sin(frame * 0.15) * 5;
      headRotate = 8;
      break;
    case "salute":
      rightArmAngle = -72;
      leftArmAngle = 4;
      headRotate = 0;
      break;
    case "reading":
      headRotate = 14;
      leftArmAngle = -12;
      rightArmAngle = 16;
      break;
    case "fall": {
      const fallProgress = interpolate(frame, [0, 25], [0, 1], {
        extrapolateRight: "clamp",
      });
      bodyRotate = interpolate(fallProgress, [0, 1], [0, 56]);
      offsetY += interpolate(fallProgress, [0, 1], [0, 82]);
      leftArmAngle = 55 + Math.sin(frame * 0.6) * 14;
      rightArmAngle = -55 - Math.sin(frame * 0.6) * 14;
      leftLegAngle = 28;
      rightLegAngle = -20;
      break;
    }
    case "shock":
      offsetY -= Math.abs(Math.sin(frame * 0.5)) * 10;
      leftArmAngle = 58 + Math.sin(frame * 0.4) * 10;
      rightArmAngle = -58 - Math.sin(frame * 0.4) * 10;
      leftLegAngle = 14;
      rightLegAngle = -14;
      headRotate = 0;
      break;
    case "think":
      rightArmAngle = -48;
      leftArmAngle = 8;
      bodyRotate = -3;
      headRotate = 6;
      break;
    case "point":
      rightArmAngle = -24 + Math.sin(frame * 0.2) * 4;
      leftArmAngle = 4;
      headRotate = -6;
      break;
    case "rewind": {
      const rewindCycle = Math.sin(-frame * 0.3);
      offsetX = Math.sin(frame * 0.08) * -22;
      bodyRotate = -7;
      leftArmAngle = rewindCycle * 20;
      rightArmAngle = -rewindCycle * 20;
      leftLegAngle = -rewindCycle * 22;
      rightLegAngle = rewindCycle * 22;
      break;
    }
    case "celebrate":
      offsetY -= Math.abs(Math.sin(frame * 0.3)) * 20;
      leftArmAngle = 64 + Math.sin(frame * 0.4) * 12;
      rightArmAngle = -64 - Math.sin(frame * 0.4) * 12;
      leftLegAngle = 16;
      rightLegAngle = -16;
      break;
    case "facepalm":
      bodyRotate = 6;
      headRotate = 10 + Math.sin(frame * 0.14) * 2;
      rightArmAngle = -58;
      leftArmAngle = 10;
      break;
    case "flex":
      offsetY -= Math.abs(Math.sin(frame * 0.2)) * 6;
      leftArmAngle = 52 + Math.sin(frame * 0.25) * 6;
      rightArmAngle = -52 - Math.sin(frame * 0.25) * 6;
      leftLegAngle = 14;
      rightLegAngle = -14;
      break;
    case "hold_up":
      leftArmAngle = 10;
      rightArmAngle = -72 + Math.sin(frame * 0.18) * 5;
      headRotate = -8;
      break;
    case "sneak": {
      const sc = Math.sin(frame * 0.22);
      offsetX = Math.sin(frame * 0.05) * 32;
      offsetY += 12 + Math.abs(sc) * -4;
      bodyRotate = 14;
      headRotate = -10;
      leftArmAngle = -18 + sc * 12;
      rightArmAngle = 18 - sc * 12;
      leftLegAngle = -sc * 22;
      rightLegAngle = sc * 22;
      break;
    }
    case "idle":
    default:
      leftArmAngle = 4 + Math.sin(frame * 0.1) * 2.5;
      rightArmAngle = -12 - Math.sin(frame * 0.1) * 3.5;
      break;
  }

  const outfitMap: Record<CharacterType, { main: string; dark: string; light: string; hair: string }> = {
    samurai: { main: "#263554", dark: "#18233a", light: "#34476e", hair: "#1f2937" },
    modern_boy: { main: accentColor === "#243354" ? "#0284c7" : accentColor, dark: "#0369a1", light: "#38bdf8", hair: "#1e293b" },
    girl_kimono: { main: "#be123c", dark: "#881337", light: "#fb7185", hair: "#1f2937" },
    merchant: { main: "#334155", dark: "#1e293b", light: "#475569", hair: "#292524" },
    scientist: { main: "#f8fafc", dark: "#cbd5e1", light: "#ffffff", hair: "#475569" },
    ninja: { main: "#18181b", dark: "#09090b", light: "#27272a", hair: "#18181b" },
    elder: { main: "#78350f", dark: "#451a03", light: "#92400e", hair: "#e2e8f0" },
    caveman: { main: "#d97706", dark: "#92400e", light: "#f59e0b", hair: "#451a03" },
    king: { main: "#991b1b", dark: "#7f1d1d", light: "#dc2626", hair: "#451a03" },
    queen: { main: "#7e22ce", dark: "#581c87", light: "#a855f7", hair: "#92400e" },
    soldier: { main: "#4d7c0f", dark: "#365314", light: "#65a30d", hair: "#1f2937" },
    astronaut: { main: "#f1f5f9", dark: "#cbd5e1", light: "#ffffff", hair: "#1e293b" },
    doctor: { main: "#ffffff", dark: "#e2e8f0", light: "#f8fafc", hair: "#1e293b" },
    police: { main: "#1e3a8a", dark: "#172554", light: "#2563eb", hair: "#1e293b" },
    chef: { main: "#ffffff", dark: "#e2e8f0", light: "#f8fafc", hair: "#292524" },
    student: { main: "#1e293b", dark: "#0f172a", light: "#334155", hair: "#1e293b" },
    farmer: { main: "#0369a1", dark: "#0c4a6e", light: "#0ea5e9", hair: "#451a03" },
    pirate: { main: "#b91c1c", dark: "#7f1d1d", light: "#ef4444", hair: "#1c1917" },
    robot: { main: "#94a3b8", dark: "#64748b", light: "#cbd5e1", hair: "#64748b" },
    wizard: { main: "#4c1d95", dark: "#2e1065", light: "#7c3aed", hair: "#cbd5e1" },
  };
  const colors = outfitMap[character] || outfitMap.samurai;

  const renderFace = () => {
    const blink = frame % 92 >= 88;
    const eyeScaleY = blink ? 0.1 : expression === "shocked" || expression === "terrified" ? 1.24 : expression === "excited" ? 1.12 : 1;
    const browColor = character === "elder" ? "#cbd5e1" : "#111827";

    // Dynamic eye gaze & micro-animations
    const lookX =
      expression === "thinking"
        ? Math.sin(frame * 0.08) * 5
        : expression === "smug"
        ? 4
        : expression === "shocked"
        ? Math.sin(frame * 1.4) * 1.6
        : Math.sin(frame * 0.05) * 2.2;
    const lookY =
      expression === "thinking"
        ? -3
        : expression === "sad" || expression === "cry"
        ? 3
        : expression === "shocked"
        ? Math.cos(frame * 1.3) * 1.4
        : 0;

    const browBob =
      expression === "shocked"
        ? -4 - Math.abs(Math.sin(frame * 0.4)) * 3
        : expression === "angry"
        ? 2 + Math.sin(frame * 0.6) * 1.8
        : isSpeaking
        ? -Math.abs(Math.sin(frame * 0.35)) * 2.5
        : Math.sin(frame * 0.1) * 1;

    const mouthTalk = isSpeaking
      ? 0.55 + 0.65 * Math.abs(Math.sin(frame * 0.48) * Math.cos(frame * 0.21))
      : 1;
    const sweatDropY = (frame * 0.85) % 22;
    const angerPulse = 0.85 + 0.3 * Math.abs(Math.sin(frame * 0.45));

    return (
      <g>
        {/* Shock comic rays around head */}
        {expression === "shocked" && (
          <g stroke="#facc15" strokeWidth={4.5} strokeLinecap="round" opacity={0.9}>
            <line x1={-72} y1={-44} x2={-58} y2={-34} />
            <line x1={-78} y1={-12} x2={-62} y2={-10} />
            <line x1={72} y1={-44} x2={58} y2={-34} />
            <line x1={78} y1={-12} x2={62} y2={-10} />
          </g>
        )}

        {/* Subtle rosy cheeks for lively chibi-cartoon charm (matching scientist.png / student.png style) */}
        {(expression === "happy" || expression === "laugh" || expression === "excited" || expression === "neutral" || expression === "smug") && (
          <>
            <ellipse cx={-34} cy={12} rx={10.5} ry={5.5} fill="#fda4af" opacity={expression === "neutral" ? 0.32 : 0.6} />
            <ellipse cx={37} cy={12} rx={10.5} ry={5.5} fill="#fda4af" opacity={expression === "neutral" ? 0.32 : 0.6} />
          </>
        )}

        {/* Eyebrows with animated emotion shift */}
        <g transform={`translate(0, ${browBob})`}>
          {expression === "shocked" && (
            <>
              <path d="M -30 -27 Q -17 -40 -5 -27" fill="none" stroke={browColor} strokeWidth={5.5} strokeLinecap="round" />
              <path d="M 8 -27 Q 20 -40 32 -27" fill="none" stroke={browColor} strokeWidth={5.5} strokeLinecap="round" />
            </>
          )}
          {(expression === "sad" || expression === "cry") && (
            <>
              <path d="M -30 -18 L -8 -26" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
              <path d="M 8 -26 L 30 -18" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
            </>
          )}
          {expression === "thinking" && (
            <>
              <path d="M -30 -22 L -8 -22" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
              <path d="M 8 -26 Q 19 -36 31 -23" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
            </>
          )}
          {expression === "angry" && (
            <>
              <path d="M -32 -30 L -6 -12" fill="none" stroke={browColor} strokeWidth={6.2} strokeLinecap="round" />
              <path d="M 32 -30 L 6 -12" fill="none" stroke={browColor} strokeWidth={6.2} strokeLinecap="round" />
              <g transform={`translate(34, -36) scale(${angerPulse})`}>
                <path d="M -6 -6 Q 0 0 -6 6 M 6 -6 Q 0 0 6 6 M -6 6 Q 0 0 6 6" fill="none" stroke="#ef4444" strokeWidth={3.8} strokeLinecap="round" />
              </g>
            </>
          )}
          {expression === "smug" && (
            <>
              <path d="M -28 -20 L -8 -20" fill="none" stroke={browColor} strokeWidth={5} strokeLinecap="round" />
              <path d="M 8 -27 Q 19 -37 31 -24" fill="none" stroke={browColor} strokeWidth={5} strokeLinecap="round" />
            </>
          )}
          {expression === "sweat" && (
            <>
              <path d="M -29 -22 L -8 -27" fill="none" stroke={browColor} strokeWidth={5} strokeLinecap="round" />
              <path d="M 8 -27 L 29 -22" fill="none" stroke={browColor} strokeWidth={5} strokeLinecap="round" />
              <g transform={`translate(0, ${sweatDropY})`}>
                <path d="M 42 -28 C 48 -18 50 -10 42 -8 C 34 -10 36 -18 42 -28 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth={2.8} />
                <circle cx={40} cy={-15} r={2} fill="#ffffff" />
              </g>
            </>
          )}
          {expression === "terrified" && (
            <>
              <path d="M -32 -29 Q -18 -43 -4 -26" fill="none" stroke={browColor} strokeWidth={5.5} strokeLinecap="round" />
              <path d="M 6 -26 Q 20 -43 34 -29" fill="none" stroke={browColor} strokeWidth={5.5} strokeLinecap="round" />
            </>
          )}
          {expression === "excited" && (
            <>
              <path d="M -31 -27 Q -17 -37 -5 -26" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
              <path d="M 7 -26 Q 19 -37 33 -27" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
            </>
          )}
          {expression === "confused" && (
            <>
              <path d="M -31 -21 Q -18 -31 -5 -22" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
              <path d="M 7 -26 L 31 -20" fill="none" stroke={browColor} strokeWidth={5.2} strokeLinecap="round" />
            </>
          )}
          {(expression === "happy" || expression === "neutral" || expression === "laugh") && (
            <>
              <path d="M -29 -27 L -7 -17" fill="none" stroke={browColor} strokeWidth={5.4} strokeLinecap="round" />
              <path d="M 9 -17 L 31 -27" fill="none" stroke={browColor} strokeWidth={5.4} strokeLinecap="round" />
            </>
          )}
        </g>

        {/* Eyes with dynamic pupils & wide-eyed shock */}
        {expression === "laugh" ? (
          <>
            <path d="M -25 -2 Q -15 -16 -5 -2" fill="none" stroke="#111827" strokeWidth={5.8} strokeLinecap="round" />
            <path d="M 9 -2 Q 19 -16 29 -2" fill="none" stroke="#111827" strokeWidth={5.8} strokeLinecap="round" />
          </>
        ) : expression === "shocked" ? (
          <>
            <g transform={`translate(-15, -4) scale(1, ${eyeScaleY})`}>
              <ellipse cx={0} cy={0} rx={12.5} ry={14.5} fill="#ffffff" stroke="#111827" strokeWidth={4} />
              <circle cx={lookX} cy={lookY} r={4.2} fill={character === "robot" ? "#06b6d4" : "#111827"} />
            </g>
            <g transform={`translate(20, -4) scale(1, ${eyeScaleY})`}>
              <ellipse cx={0} cy={0} rx={12.5} ry={14.5} fill="#ffffff" stroke="#111827" strokeWidth={4} />
              <circle cx={lookX} cy={lookY} r={4.2} fill={character === "robot" ? "#06b6d4" : "#111827"} />
            </g>
          </>
        ) : (
          <>
            <g transform={`translate(${-15 + lookX * 0.45}, ${-4 + lookY * 0.45}) scale(1, ${eyeScaleY})`}>
              {/* Expressive chibi-cartoon eye with bold upper lash + double specular glint */}
              <ellipse cx={0} cy={0} rx={10.5} ry={13.5} fill={character === "robot" ? "#06b6d4" : "#111827"} />
              <ellipse cx={0} cy={4} rx={7} ry={6.5} fill={character === "robot" ? "#67e8f9" : "#1f2937"} opacity={0.85} />
              <circle cx={3.5 + lookX * 0.15} cy={-4.8} r={3.6} fill="#ffffff" />
              <circle cx={-3.2} cy={4.5} r={1.8} fill="#ffffff" opacity={0.88} />
              <path d="M -12 -6 Q 0 -17 12 -6" fill="none" stroke="#111827" strokeWidth={3.6} strokeLinecap="round" />
            </g>
            <g transform={`translate(${20 + lookX * 0.45}, ${-4 + lookY * 0.45}) scale(1, ${eyeScaleY})`}>
              <ellipse cx={0} cy={0} rx={10.5} ry={13.5} fill={character === "robot" ? "#06b6d4" : "#111827"} />
              <ellipse cx={0} cy={4} rx={7} ry={6.5} fill={character === "robot" ? "#67e8f9" : "#1f2937"} opacity={0.85} />
              <circle cx={3.5 + lookX * 0.15} cy={-4.8} r={3.6} fill="#ffffff" />
              <circle cx={-3.2} cy={4.5} r={1.8} fill="#ffffff" opacity={0.88} />
              <path d="M -12 -6 Q 0 -17 12 -6" fill="none" stroke="#111827" strokeWidth={3.6} strokeLinecap="round" />
            </g>
          </>
        )}

        {/* Pirate Eyepatch */}
        {character === "pirate" && (
          <g>
            <line x1={-48} y1={-22} x2={48} y2={6} stroke="#111827" strokeWidth={4} />
            <ellipse cx={-15} cy={-4} rx={13} ry={13} fill="#111827" />
          </g>
        )}

        {/* Scientist Glasses (crisp dark rims + diagonal glass glint matching scientist.png) */}
        {character === "scientist" && (
          <g>
            <circle cx={-15} cy={-4} r={17.5} fill="rgba(224,242,254,0.28)" stroke="#111827" strokeWidth={4.5} />
            <circle cx={20} cy={-4} r={17.5} fill="rgba(224,242,254,0.28)" stroke="#111827" strokeWidth={4.5} />
            <line x1={2.5} y1={-5} x2={2.5} y2={-5} />
            <path d="M 1.5 -5 Q 2.5 -9 4 -5" fill="none" stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
            <line x1={-25} y1={-12} x2={-18} y2={-17} stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.75} />
            <line x1={10} y1={-12} x2={17} y2={-17} stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" opacity={0.75} />
            <line x1={-32.5} y1={-5} x2={-46} y2={-9} stroke="#111827" strokeWidth={4} strokeLinecap="round" />
            <line x1={37.5} y1={-5} x2={49} y2={-9} stroke="#111827" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* Animated Tears */}
        {expression === "cry" && (
          <>
            <path d="M -18 8 L -20 38" stroke="#38bdf8" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
            <circle cx={-20} cy={12 + ((frame * 2.2) % 28)} r={4.5} fill="#7dd3fc" />
            <path d="M 22 8 L 24 38" stroke="#38bdf8" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
            <circle cx={24} cy={12 + ((frame * 2.2 + 12) % 28)} r={4.5} fill="#7dd3fc" />
          </>
        )}

        {/* Ninja Face Mask hides lower face */}
        {character === "ninja" ? (
          <path d="M -52 10 Q 0 2 52 10 Q 48 56 0 58 Q -48 56 -52 10 Z" fill="#18181b" stroke="#111827" strokeWidth={4} />
        ) : (
          <g transform={`translate(2, 22) scale(1, ${mouthTalk}) translate(-2, -22)`}>
            {(expression === "happy" || expression === "laugh") && (
              <g>
                <path
                  d="M -14 13 Q 3 12 19 14 Q 17 36 1 36 Q -14 35 -14 13 Z"
                  fill="#7f1d1d"
                  stroke="#111827"
                  strokeWidth={4.2}
                  strokeLinejoin="round"
                />
                <path d="M -7 29 Q 3 22 12 29 Q 3 36 -7 29 Z" fill="#fb7185" />
              </g>
            )}
            {expression === "angry" && (
              <path d="M -15 24 Q 2 10 19 24 L 15 32 Q 2 21 -11 32 Z" fill="#ffffff" stroke="#111827" strokeWidth={4} strokeLinejoin="round" />
            )}
            {expression === "smug" && (
              <path d="M -8 20 Q 6 25 20 13" fill="none" stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
            )}
            {expression === "sweat" && (
              <path d="M -11 22 Q -4 16 2 22 Q 8 28 15 22" fill="none" stroke="#111827" strokeWidth={4.2} strokeLinecap="round" />
            )}
            {expression === "shocked" && (
              <g>
                <ellipse cx={2} cy={23} rx={11.5} ry={14.5} fill="#7f1d1d" stroke="#111827" strokeWidth={4.2} />
                <ellipse cx={2} cy={29} rx={7} ry={5.5} fill="#fb7185" />
              </g>
            )}
            {(expression === "sad" || expression === "cry") && (
              <path d="M -12 27 Q 2 13 16 27" fill="none" stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
            )}
            {expression === "thinking" && (
              <path d="M -8 21 Q 3 18 13 21" fill="none" stroke="#111827" strokeWidth={4.2} strokeLinecap="round" />
            )}
            {expression === "terrified" && (
              <g>
                <ellipse cx={2} cy={24} rx={13} ry={16} fill="#1e1b4b" stroke="#111827" strokeWidth={4.5} />
                <line x1={-7} y1={24} x2={11} y2={24} stroke="#ffffff" strokeWidth={3} strokeDasharray="3 2" />
              </g>
            )}
            {expression === "excited" && (
              <path d="M -14 14 Q 2 35 18 14 Z" fill="#ef4444" stroke="#111827" strokeWidth={4} strokeLinejoin="round" />
            )}
            {expression === "confused" && (
              <path d="M -12 22 Q -5 16 2 22 Q 9 28 16 19" fill="none" stroke="#111827" strokeWidth={4.2} strokeLinecap="round" />
            )}
            {expression === "neutral" && (
              isSpeaking ? (
                <ellipse cx={2} cy={21} rx={9} ry={6.5} fill="#7f1d1d" stroke="#111827" strokeWidth={3.8} />
              ) : (
                <path d="M -10 19 Q 2 24 14 19" fill="none" stroke="#111827" strokeWidth={4.2} strokeLinecap="round" />
              )
            )}
          </g>
        )}

        {/* Elder Long White Beard */}
        {character === "elder" && (
          <path
            d="M -26 24 Q 0 36 26 24 Q 22 72 0 88 Q -22 72 -26 24 Z"
            fill="#f8fafc"
            stroke="#111827"
            strokeWidth={4}
            strokeLinejoin="round"
          />
        )}
      </g>
    );
  };

  const renderHair = () => {
    if (character === "ninja") {
      return (
        <g>
          {/* Shinobi hood with cel-shade & metallic headband */}
          <path
            d="M -58 -6 C -58 -54 -22 -66 2 -66 C 28 -66 58 -52 58 -6 C 36 -20 -36 -20 -58 -6 Z"
            fill="#18181b"
            stroke="#111827"
            strokeWidth={4.5}
          />
          <path d="M -24 -52 Q 4 -60 28 -48" fill="none" stroke="#3f3f46" strokeWidth={4} strokeLinecap="round" />
          {/* Metal forehead plate */}
          <rect x={-26} y={-40} width={52} height={15} rx={4} fill="#cbd5e1" stroke="#111827" strokeWidth={3.2} />
          <line x1={-16} y1={-32} x2={16} y2={-32} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={-20} cy={-32} r={2} fill="#334155" />
          <circle cx={20} cy={-32} r={2} fill="#334155" />
          {/* Lower face mask */}
          <path d="M -54 14 Q 0 2 54 14 A 58 58 0 0 1 -54 14 Z" fill="#18181b" stroke="#111827" strokeWidth={4} />
        </g>
      );
    }

    if (character === "girl_kimono") {
      return (
        <g>
          {/* Side bun & layered sakura kanzashi */}
          <circle cx={48} cy={-44} r={23} fill={colors.hair} stroke="#111827" strokeWidth={4.5} />
          <path d="M 38 -54 Q 50 -60 58 -48" fill="none" stroke="#475569" strokeWidth={3.2} strokeLinecap="round" />
          {/* Kanzashi pin */}
          <line x1={26} y1={-66} x2={68} y2={-24} stroke="#f59e0b" strokeWidth={4} strokeLinecap="round" />
          <circle cx={42} cy={-40} r={10} fill="#f43f5e" stroke="#111827" strokeWidth={3} />
          <circle cx={42} cy={-40} r={4} fill="#fde047" />
          <circle cx={52} cy={-28} r={6} fill="#fda4af" stroke="#111827" strokeWidth={2.5} />
          {/* Bangs with hair sheen & side locks */}
          <path
            d="M -58 -4 C -60 -50 -24 -66 6 -64 C 38 -62 58 -38 58 -4 C 42 -26 20 -36 2 -28 C -10 -34 -32 -32 -46 -18 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -26 -50 Q 4 -58 28 -44" fill="none" stroke="#475569" strokeWidth={4} strokeLinecap="round" />
          <path d="M -57 -2 L -63 26 L -48 22 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M 57 -2 L 63 26 L 48 22 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      );
    }

    if (character === "modern_boy") {
      return (
        <g>
          {/* Styled modern anime/cartoon hair with layered tufts & sheen */}
          <path
            d="M -58 -4 C -62 -46 -32 -68 2 -68 C 36 -68 62 -44 58 -4 C 48 -24 32 -36 16 -24 C 6 -36 -8 -36 -18 -22 C -32 -34 -48 -26 -58 -4 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Top cowlick / ahoge */}
          <path d="M -6 -64 Q 8 -82 22 -66 Q 10 -66 4 -60 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.8} strokeLinejoin="round" />
          {/* Hair highlight */}
          <path d="M -24 -52 Q 4 -60 28 -46" fill="none" stroke="#475569" strokeWidth={4} strokeLinecap="round" />
          {/* Sideburns */}
          <path d="M -56 -4 L -62 12 L -50 10 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M 56 -4 L 62 12 L 50 10 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.2} strokeLinejoin="round" />
        </g>
      );
    }

    if (character === "merchant") {
      return (
        <g>
          {/* Sleek side-parted business hair */}
          <path
            d="M -58 -6 C -60 -52 -24 -68 8 -66 C 40 -64 60 -42 58 -6 C 46 -26 24 -36 -8 -34 C -24 -32 -32 -20 -36 -18 C -44 -28 -52 -20 -58 -6 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -22 -52 Q 8 -60 32 -46" fill="none" stroke="#57534e" strokeWidth={4} strokeLinecap="round" />
          <path d="M -28 -46 L -14 -34" fill="none" stroke="#78716c" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    }

    if (character === "scientist") {
      return (
        <g>
          {/* Wild messy professor hair + round glasses */}
          <path
            d="M -64 -2 L -74 -20 L -58 -30 L -62 -56 L -34 -54 L -16 -74 L 6 -60 L 28 -72 L 42 -52 L 66 -54 L 58 -28 L 72 -16 L 60 -2 C 44 -28 20 -36 0 -32 C -22 -36 -44 -28 -64 -2 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -24 -52 Q 4 -60 28 -46" fill="none" stroke="#94a3b8" strokeWidth={3.5} strokeLinecap="round" />
          {/* Glasses */}
          <circle cx={-18} cy={-6} r={14} fill="rgba(186,230,253,0.28)" stroke="#1e293b" strokeWidth={3.5} />
          <circle cx={18} cy={-6} r={14} fill="rgba(186,230,253,0.28)" stroke="#1e293b" strokeWidth={3.5} />
          <line x1={-4} y1={-6} x2={4} y2={-6} stroke="#1e293b" strokeWidth={3.5} />
          <line x1={-56} y1={-8} x2={-32} y2={-6} stroke="#1e293b" strokeWidth={3} />
          <line x1={32} y1={-6} x2={56} y2={-8} stroke="#1e293b" strokeWidth={3} />
        </g>
      );
    }

    if (character === "doctor") {
      return (
        <g>
          {/* Neat parted hair + classic doctor head mirror */}
          <path
            d="M -58 -6 C -60 -52 -24 -68 6 -66 C 38 -64 60 -42 58 -6 C 42 -28 20 -36 -4 -30 C -26 -36 -46 -26 -58 -6 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -20 -52 Q 6 -60 28 -46" fill="none" stroke="#475569" strokeWidth={3.8} strokeLinecap="round" />
          {/* Headband & reflector mirror */}
          <path d="M -56 -24 Q 0 -38 56 -24" fill="none" stroke="#334155" strokeWidth={6} strokeLinecap="round" />
          <circle cx={14} cy={-34} r={15} fill="#e2e8f0" stroke="#111827" strokeWidth={3.5} />
          <circle cx={14} cy={-34} r={9} fill="#bae6fd" stroke="#475569" strokeWidth={2} />
          <circle cx={14} cy={-34} r={3} fill="#1e293b" />
        </g>
      );
    }

    if (character === "student") {
      return (
        <g>
          {/* Layered student hair with soft bangs */}
          <path
            d="M -58 -4 C -60 -50 -26 -68 4 -66 C 36 -66 60 -44 58 -4 C 46 -26 28 -36 10 -26 C -2 -34 -18 -34 -30 -24 C -42 -32 -52 -22 -58 -4 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -26 -50 Q 4 -58 28 -46" fill="none" stroke="#475569" strokeWidth={3.8} strokeLinecap="round" />
          <path d="M -56 -4 L -60 14 L -49 12 Z" fill={colors.hair} stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
    }

    if (character === "caveman") {
      return (
        <g>
          <path
            d="M -62 -2 L -72 -24 L -50 -32 L -48 -64 L -20 -54 L 0 -76 L 20 -54 L 48 -64 L 50 -32 L 72 -24 L 62 -2 C 42 -26 -42 -26 -62 -2 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Bone hair clip */}
          <g transform="translate(28, -46) rotate(22)">
            <rect x={-16} y={-4} width={32} height={8} rx={3} fill="#fef3c7" stroke="#111827" strokeWidth={2.8} />
            <circle cx={-16} cy={-4} r={5} fill="#fef3c7" stroke="#111827" strokeWidth={2.5} />
            <circle cx={-16} cy={4} r={5} fill="#fef3c7" stroke="#111827" strokeWidth={2.5} />
            <circle cx={16} cy={-4} r={5} fill="#fef3c7" stroke="#111827" strokeWidth={2.5} />
            <circle cx={16} cy={4} r={5} fill="#fef3c7" stroke="#111827" strokeWidth={2.5} />
          </g>
          {/* Scruffy beard */}
          <path d="M -42 32 Q -22 58 0 60 Q 22 58 42 32 Q 20 44 0 44 Q -20 44 -42 32 Z" fill={colors.hair} stroke="#111827" strokeWidth={3.5} />
        </g>
      );
    }

    if (character === "king" || character === "queen") {
      const isQueen = character === "queen";
      return (
        <g>
          <path
            d="M -58 -6 C -60 -52 -24 -66 6 -66 C 38 -64 60 -40 58 -6 C 42 -28 24 -36 4 -26 C -16 -36 -40 -30 -58 -6 Z"
            fill={colors.hair}
            stroke="#111827"
            strokeWidth={4.5}
          />
          <polygon
            points={isQueen ? "-30,-44 -36,-80 -12,-60 0,-88 12,-60 36,-80 30,-44" : "-38,-42 -44,-86 -16,-64 0,-94 16,-64 44,-86 38,-42"}
            fill="#facc15"
            stroke="#111827"
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          <rect x={isQueen ? -30 : -38} y={-50} width={isQueen ? 60 : 76} height={11} rx={3} fill="#eab308" stroke="#111827" strokeWidth={3.2} />
          <circle cx={0} cy={-64} r={6} fill="#ef4444" stroke="#111827" strokeWidth={2.2} />
          <circle cx={-20} cy={-56} r={4.5} fill="#38bdf8" stroke="#111827" strokeWidth={2} />
          <circle cx={20} cy={-56} r={4.5} fill="#38bdf8" stroke="#111827" strokeWidth={2} />
          {!isQueen && (
            <path d="M -32 34 Q 0 56 32 34 Q 14 44 0 42 Q -14 44 -32 34 Z" fill={colors.hair} stroke="#111827" strokeWidth={3} />
          )}
        </g>
      );
    }

    if (character === "soldier") {
      return (
        <g>
          <path
            d="M -64 -10 C -64 -60 -32 -70 0 -70 C 32 -70 64 -60 64 -10 Z"
            fill="#4d7c0f"
            stroke="#111827"
            strokeWidth={4.8}
          />
          <path d="M -64 -14 L 64 -14" stroke="#365314" strokeWidth={8} strokeLinecap="round" />
          <path d="M -34 -50 Q 0 -60 30 -48" fill="none" stroke="#84cc16" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          {/* Goggles on helmet */}
          <rect x={-34} y={-40} width={28} height={18} rx={6} fill="#38bdf8" stroke="#111827" strokeWidth={3.5} />
          <rect x={6} y={-40} width={28} height={18} rx={6} fill="#38bdf8" stroke="#111827" strokeWidth={3.5} />
          <line x1={-6} y1={-31} x2={6} y2={-31} stroke="#111827" strokeWidth={4} />
        </g>
      );
    }

    if (character === "astronaut") {
      return (
        <g>
          <circle cx={0} cy={0} r={68} fill="none" stroke="#e2e8f0" strokeWidth={10} />
          <circle cx={0} cy={0} r={68} fill="none" stroke="#111827" strokeWidth={4} />
          <ellipse cx={2} cy={-4} rx={50} ry={42} fill="rgba(56,189,248,0.22)" stroke="#0284c7" strokeWidth={3.5} />
          {/* Visor reflection */}
          <path d="M -32 -26 Q -18 -38 2 -36" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
          {/* Side comm earpieces */}
          <rect x={-76} y={-14} width={14} height={28} rx={6} fill="#94a3b8" stroke="#111827" strokeWidth={3.5} />
          <rect x={62} y={-14} width={14} height={28} rx={6} fill="#94a3b8" stroke="#111827" strokeWidth={3.5} />
        </g>
      );
    }

    if (character === "police") {
      return (
        <g>
          <path d="M -58 -16 L -50 -62 L 50 -62 L 58 -16 Z" fill="#1e3a8a" stroke="#111827" strokeWidth={4.5} strokeLinejoin="round" />
          <rect x={-52} y={-28} width={104} height={12} fill="#172554" stroke="#111827" strokeWidth={3} />
          <ellipse cx={0} cy={-16} rx={60} ry={11} fill="#0f172a" stroke="#111827" strokeWidth={3.5} />
          <polygon points="0,-54 4,-44 14,-44 6,-38 9,-28 0,-34 -9,-28 -6,-38 -14,-44 -4,-44" fill="#facc15" stroke="#111827" strokeWidth={2.2} />
        </g>
      );
    }

    if (character === "chef") {
      return (
        <g>
          <path
            d="M -44 -26 C -68 -54 -48 -92 -18 -84 C -8 -102 16 -102 26 -84 C 54 -92 70 -54 46 -26 Z"
            fill="#ffffff"
            stroke="#111827"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -20 -44 L -16 -72 M 0 -42 L 0 -78 M 20 -44 L 16 -72" stroke="#cbd5e1" strokeWidth={3.5} strokeLinecap="round" />
          <rect x={-44} y={-34} width={88} height={18} rx={4} fill="#f1f5f9" stroke="#111827" strokeWidth={4} />
        </g>
      );
    }

    if (character === "farmer") {
      return (
        <g>
          <ellipse cx={0} cy={-18} rx={84} ry={16} fill="#fde047" stroke="#78350f" strokeWidth={4.5} />
          <path d="M -48 -20 C -46 -64 46 -64 48 -20 Z" fill="#facc15" stroke="#78350f" strokeWidth={4.5} />
          <path d="M -46 -26 Q 0 -18 46 -26" fill="none" stroke="#dc2626" strokeWidth={8} strokeLinecap="round" />
          <path d="M -24 -48 Q 0 -54 24 -48" fill="none" stroke="#ca8a04" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    }

    if (character === "pirate") {
      return (
        <g>
          <path d="M -72 -14 Q 0 -82 72 -14 L 54 -4 Q 0 -22 -54 -4 Z" fill="#1c1917" stroke="#000000" strokeWidth={4.5} />
          <path d="M -52 -12 Q 0 -28 52 -12" fill="none" stroke="#facc15" strokeWidth={4} />
          {/* Skull emblem */}
          <circle cx={0} cy={-40} r={10} fill="#ffffff" stroke="#111827" strokeWidth={2.5} />
          <circle cx={-3.5} cy={-41} r={2} fill="#111827" />
          <circle cx={3.5} cy={-41} r={2} fill="#111827" />
          <line x1={-12} y1={-32} x2={12} y2={-46} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
          <line x1={12} y1={-32} x2={-12} y2={-46} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
          {/* Eye patch */}
          <line x1={-54} y1={-20} x2={52} y2={-2} stroke="#111827" strokeWidth={4} />
          <ellipse cx={-18} cy={-6} rx={12} ry={10} fill="#111827" />
        </g>
      );
    }

    if (character === "robot") {
      return (
        <g>
          <path d="M -56 -24 C -54 -64 54 -64 56 -24 Z" fill="#64748b" stroke="#111827" strokeWidth={4.5} />
          <line x1={0} y1={-60} x2={0} y2={-90} stroke="#111827" strokeWidth={5.5} />
          <circle cx={0} cy={-94} r={10} fill="#38bdf8" stroke="#111827" strokeWidth={3.5} />
          <circle cx={-3} cy={-97} r={3} fill="#ffffff" />
          {/* Ear bolts */}
          <rect x={-68} y={-12} width={12} height={24} rx={4} fill="#94a3b8" stroke="#111827" strokeWidth={3.5} />
          <rect x={56} y={-12} width={12} height={24} rx={4} fill="#94a3b8" stroke="#111827" strokeWidth={3.5} />
        </g>
      );
    }

    if (character === "wizard") {
      return (
        <g>
          <ellipse cx={0} cy={-24} rx={78} ry={15} fill="#581c87" stroke="#111827" strokeWidth={4.5} />
          <polygon points="-46,-28 8,-112 46,-28" fill="#6b21a8" stroke="#111827" strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M -42 -32 Q 0 -22 42 -32" fill="none" stroke="#facc15" strokeWidth={6} />
          <polygon points="4,-72 7,-64 15,-64 9,-59 11,-51 4,-56 -3,-51 -1,-59 -7,-64 1,-64" fill="#fde047" />
          {/* Long wizard beard */}
          <path d="M -30 34 Q 0 88 30 34 Q 0 46 -30 34 Z" fill="#e2e8f0" stroke="#111827" strokeWidth={3.8} strokeLinejoin="round" />
        </g>
      );
    }

    if (character === "elder") {
      return (
        <g>
          <path
            d="M -56 -8 C -56 -38 -32 -52 -16 -46 C -26 -28 -44 -20 -56 -8 Z M 56 -8 C 56 -38 32 -52 16 -46 C 26 -28 44 -20 56 -8 Z"
            fill="#e2e8f0"
            stroke="#111827"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Round spectacles */}
          <circle cx={-18} cy={-6} r={13} fill="none" stroke="#78350f" strokeWidth={3.2} />
          <circle cx={18} cy={-6} r={13} fill="none" stroke="#78350f" strokeWidth={3.2} />
          <line x1={-5} y1={-6} x2={5} y2={-6} stroke="#78350f" strokeWidth={3} />
          {/* Wise white beard */}
          <path d="M -28 32 Q 0 70 28 32 Q 0 42 -28 32 Z" fill="#e2e8f0" stroke="#111827" strokeWidth={3.5} />
        </g>
      );
    }

    // Samurai default topknot
    return (
      <g>
        <path
          d="M -24 -42 C -58 -86 -94 -72 -76 -46 C -100 -42 -96 -18 -70 -20 C -82 -6 -62 4 -42 -10 C -30 -18 -20 -30 -18 -38 Z"
          fill={colors.hair}
          stroke="#111827"
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <rect
          x={-35}
          y={-49}
          width={19}
          height={12}
          rx={4}
          transform="rotate(-38 -25 -42)"
          fill="#e2e8f0"
          stroke="#111827"
          strokeWidth={3.5}
        />
        <path
          d="M -58 -4 C -60 -50 -24 -66 6 -64 C 38 -62 58 -38 58 -4 C 44 -28 20 -38 -6 -36 C -32 -34 -46 -20 -58 -4 Z"
          fill={colors.hair}
          stroke="#111827"
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M -20 -50 Q 8 -58 30 -44" fill="none" stroke="#475569" strokeWidth={4} strokeLinecap="round" />
        <path
          d="M -57 -6 L -69 6 L -55 11 L -65 22 L -50 22"
          fill={colors.hair}
          stroke="#111827"
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
      </g>
    );
  };

  const isKimonoStyle =
    character === "samurai" ||
    character === "girl_kimono" ||
    character === "elder" ||
    character === "king" ||
    character === "queen" ||
    character === "wizard";

  const squashY = interpolate(enter, [0, 0.5, 1], [0.88, 1.05, 1]);
  const squashX = interpolate(enter, [0, 0.5, 1], [1.1, 0.96, 1]);
  const stickerFilterId = `cutout-sticker-${character}-${chibiMode ? "c" : "s"}`;

  return (
    <svg
      width={420}
      height={500}
      viewBox="-210 -240 420 500"
      style={{
        transform: `translate(${offsetX}px, ${offsetY}px) rotate(${bodyRotate}deg) scale(${(flipX ? -scale : scale) * squashX}, ${scale * squashY})`,
        transformOrigin: "center bottom",
        overflow: "visible",
      }}
    >
      <defs>
        {/* Smooth 360-degree warm-cream paper cutout sticker border + soft ambient shadow */}
        <filter id={stickerFilterId} x="-18%" y="-18%" width="136%" height="136%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={chibiMode ? "5" : "3.8"} result="dilated" />
          <feFlood floodColor="#fff7e6" result="borderColor" />
          <feComposite in="borderColor" in2="dilated" operator="in" result="stickerBorder" />
          <feDropShadow dx="0" dy="10" stdDeviation="7" floodColor="#1a110b" floodOpacity="0.42" result="shadowedBorder" />
          <feMerge>
            <feMergeNode in="shadowedBorder" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Grounded contact shadow ellipse */}
      <ellipse cx={0} cy={218} rx={94} ry={15} fill="rgba(18,12,8,0.42)" />

      <g filter={`url(#${stickerFilterId})`}>
        {/* Ninja Katana on back (hilt + scabbard) */}
        {character === "ninja" && (
          <g>
            <line x1={-62} y1={-70} x2={56} y2={68} stroke="#1f2937" strokeWidth={13} strokeLinecap="round" />
            <line x1={-62} y1={-70} x2={-44} y2={-48} stroke="#dc2626" strokeWidth={11} strokeLinecap="round" />
            <line x1={-48} y1={-42} x2={-32} y2={-56} stroke="#facc15" strokeWidth={6} strokeLinecap="round" />
          </g>
        )}

        {/* Royal Cape behind King / Queen */}
        {(character === "king" || character === "queen") && (
          <path
            d="M -52 -24 L -88 158 Q 0 180 88 158 L 52 -24 Z"
            fill={character === "king" ? "#7f1d1d" : "#581c87"}
            stroke="#111827"
            strokeWidth={5}
            strokeLinejoin="round"
          />
        )}

        {/* Legs & Role-specific Shoes */}
        <g transform={`translate(-30, 146) rotate(${leftLegAngle})`}>
          <line x1={0} y1={0} x2={-16} y2={58} stroke={character === "robot" ? "#64748b" : "#0f172a"} strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={-28} cy={64} rx={29} ry={12} fill={character === "astronaut" ? "#e2e8f0" : character === "farmer" ? "#78350f" : "#111827"} stroke="#000000" strokeWidth={3.2} />
          {(character === "modern_boy" || character === "student") && (
            <path d="M -54 68 Q -28 76 -2 68" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
          )}
        </g>
        <g transform={`translate(30, 146) rotate(${rightLegAngle})`}>
          <line x1={0} y1={0} x2={16} y2={58} stroke={character === "robot" ? "#64748b" : "#0f172a"} strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={28} cy={64} rx={29} ry={12} fill={character === "astronaut" ? "#e2e8f0" : character === "farmer" ? "#78350f" : "#111827"} stroke="#000000" strokeWidth={3.2} />
          {(character === "modern_boy" || character === "student") && (
            <path d="M 2 68 Q 28 76 54 68" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
          )}
        </g>

        {/* Right Arm */}
        <g transform={`translate(34, -18) rotate(${rightArmAngle})`}>
          {isKimonoStyle ? (
            <>
              <path d="M -2 -8 L 62 -14 L 58 58 L 12 46 Z" fill={colors.main} stroke="#111827" strokeWidth={5} strokeLinejoin="round" />
              <path d="M 56 -12 L 62 -14 L 58 58 L 44 54 Z" fill={colors.dark} stroke="#111827" strokeWidth={3.5} strokeLinejoin="round" />
              <path d="M 62 -10 C 70 -6 66 28 58 48" fill="none" stroke="#e2e8f0" strokeWidth={4} strokeLinecap="round" />
              {character === "samurai" && <KamonCrest cx={32} cy={14} r={12} />}
              {character === "wizard" && <circle cx={34} cy={18} r={5} fill="#fde047" />}
              <path
                d="M 54 2 C 66 -6 70 -18 74 -22 C 78 -25 81 -18 76 -10 C 86 -16 100 -18 102 -12 C 104 -6 92 2 82 6 C 76 12 66 14 54 12 Z"
                fill="#ffffff"
                stroke="#111827"
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              {/* Tapered cel-shaded sleeve */}
              <path
                d="M -6 -10 L 50 -8 C 56 -8 58 18 50 18 L -6 20 Z"
                fill={colors.main}
                stroke="#111827"
                strokeWidth={4.6}
                strokeLinejoin="round"
              />
              {/* Sleeve underside shadow */}
              <path d="M -4 8 L 52 8 L 50 18 L -6 20 Z" fill={colors.dark} opacity={0.65} />
              {/* Cuff accent */}
              <rect
                x={42}
                y={-9}
                width={10}
                height={28}
                rx={4}
                fill={
                  character === "merchant" || character === "doctor" || character === "scientist"
                    ? "#ffffff"
                    : character === "pirate"
                    ? "#facc15"
                    : character === "astronaut"
                    ? "#ef4444"
                    : colors.light
                }
                stroke="#111827"
                strokeWidth={3.5}
              />
              {/* Expressive sculpted hand */}
              <path
                d="M 48 0 C 60 -8 64 -20 68 -24 C 72 -27 75 -20 70 -12 C 80 -18 94 -20 96 -14 C 98 -8 86 0 76 4 C 70 10 60 12 48 10 Z"
                fill={character === "robot" ? "#cbd5e1" : character === "astronaut" ? "#f1f5f9" : "#ffffff"}
                stroke="#111827"
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
            </>
          )}
        </g>

        {/* Lower Outfit */}
        {isKimonoStyle ? (
          <>
            <path
              d="M -42 36 L 42 36 L 78 164 Q 0 176 -78 164 Z"
              fill={
                character === "girl_kimono"
                  ? "#9f1239"
                  : character === "king"
                  ? "#7f1d1d"
                  : character === "queen"
                  ? "#6b21a8"
                  : character === "wizard"
                  ? "#3b0764"
                  : "#4b5563"
              }
              stroke="#111827"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <line x1={-24} y1={42} x2={-48} y2={165} stroke="#1f2937" strokeWidth={4} />
            <line x1={0} y1={42} x2={0} y2={169} stroke="#1f2937" strokeWidth={4} />
            <line x1={24} y1={42} x2={48} y2={165} stroke="#1f2937" strokeWidth={4} />
            {character === "girl_kimono" && (
              <>
                <circle cx={-34} cy={126} r={8} fill="#fda4af" opacity={0.85} />
                <circle cx={36} cy={112} r={9} fill="#fda4af" opacity={0.85} />
                <circle cx={10} cy={142} r={7} fill="#fde047" opacity={0.8} />
              </>
            )}
            {character === "wizard" && (
              <path d="M -72 154 Q 0 166 72 154" fill="none" stroke="#facc15" strokeWidth={6} />
            )}
          </>
        ) : (
          <>
            {/* Tailored trousers with shading & cuffs */}
            <path
              d="M -40 74 L -4 74 L -6 154 L -38 154 Z"
              fill={
                character === "astronaut"
                  ? "#e2e8f0"
                  : character === "soldier"
                  ? "#365314"
                  : character === "farmer"
                  ? "#075985"
                  : character === "caveman"
                  ? "#92400e"
                  : "#1e293b"
              }
              stroke="#111827"
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            <path
              d="M 4 74 L 40 74 L 38 154 L 6 154 Z"
              fill={
                character === "astronaut"
                  ? "#e2e8f0"
                  : character === "soldier"
                  ? "#365314"
                  : character === "farmer"
                  ? "#075985"
                  : character === "caveman"
                  ? "#92400e"
                  : "#1e293b"
              }
              stroke="#111827"
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            {/* Inner leg shading */}
            <path d="M -14 78 L -6 78 L -8 150 L -16 150 Z" fill="#0f172a" opacity={0.28} />
            <path d="M 6 78 L 14 78 L 16 150 L 8 150 Z" fill="#0f172a" opacity={0.28} />
            {/* Waistband / belt */}
            <rect x={-42} y={70} width={84} height={14} rx={4} fill="#0f172a" stroke="#111827" strokeWidth={3.5} />
            <rect x={-9} y={69} width={18} height={16} rx={3} fill="#facc15" stroke="#111827" strokeWidth={3} />
          </>
        )}

        {/* Upper Outfit */}
        {isKimonoStyle ? (
          <>
            <path
              d="M -40 -26 Q 0 -36 40 -26 L 66 112 L 28 118 L 16 32 L -16 32 L -28 118 L -66 112 Z"
              fill={colors.main}
              stroke="#111827"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Side cel-shade */}
            <path d="M 18 -26 L 40 -26 L 64 110 L 34 114 Z" fill={colors.dark} opacity={0.4} />
            {/* Collar */}
            <polygon points="-18,-28 0,14 18,-28 0,-20" fill="#ffffff" stroke="#111827" strokeWidth={4.2} strokeLinejoin="round" />
            {/* Royal ermine trim for King/Queen */}
            {(character === "king" || character === "queen") && (
              <>
                <path d="M -44 -26 Q 0 -10 44 -26 L 46 -8 Q 0 10 -46 -8 Z" fill="#f8fafc" stroke="#111827" strokeWidth={4} />
                <circle cx={-24} cy={-14} r={3} fill="#111827" />
                <circle cx={0} cy={-8} r={3} fill="#111827" />
                <circle cx={24} cy={-14} r={3} fill="#111827" />
                <circle cx={0} cy={12} r={9} fill="#facc15" stroke="#111827" strokeWidth={3} />
              </>
            )}
            {/* Obi / Sash */}
            <rect
              x={-42}
              y={32}
              width={84}
              height={16}
              rx={5}
              fill={
                character === "girl_kimono" || character === "king" || character === "queen" || character === "wizard"
                  ? "#facc15"
                  : "#374151"
              }
              stroke="#111827"
              strokeWidth={4}
            />
            <rect
              x={-10}
              y={31}
              width={20}
              height={18}
              rx={5}
              fill={
                character === "girl_kimono" || character === "king" || character === "queen"
                  ? "#f59e0b"
                  : "#6b7280"
              }
              stroke="#111827"
              strokeWidth={3.8}
            />
          </>
        ) : (
          <>
            {/* Tailored cel-shaded torso */}
            <path
              d="M -42 -28 Q 0 -38 42 -28 L 46 78 Q 0 86 -46 78 Z"
              fill={colors.main}
              stroke="#111827"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Right-side cel-shade band for 3D volume */}
            <path
              d="M 18 -30 L 42 -28 L 45 76 Q 30 80 18 78 Z"
              fill={colors.dark}
              opacity={0.38}
            />

            {/* Modern Boy: Layered Hoodie/Jacket over White Tee + Zipper & Pocket */}
            {character === "modern_boy" && (
              <>
                <path d="M -32 -30 Q 0 -10 32 -30 L 38 -16 Q 0 4 -38 -16 Z" fill={colors.dark} stroke="#111827" strokeWidth={3.5} />
                <polygon points="-14,-28 14,-28 12,74 -12,74" fill="#f8fafc" stroke="#111827" strokeWidth={3.5} />
                <line x1={-13} y1={-26} x2={-13} y2={74} stroke="#cbd5e1" strokeWidth={2.5} />
                <line x1={13} y1={-26} x2={13} y2={74} stroke="#cbd5e1" strokeWidth={2.5} />
                {/* Drawstrings */}
                <line x1={-8} y1={-16} x2={-8} y2={12} stroke="#e2e8f0" strokeWidth={3.5} strokeLinecap="round" />
                <line x1={8} y1={-16} x2={8} y2={12} stroke="#e2e8f0" strokeWidth={3.5} strokeLinecap="round" />
                {/* Side pockets */}
                <path d="M -38 40 L -18 46 L -18 68 L -40 68 Z" fill={colors.dark} stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
                <path d="M 38 40 L 18 46 L 18 68 L 40 68 Z" fill={colors.dark} stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
              </>
            )}

            {/* Merchant: Full Business Suit with Notched Lapels, Tie, Pocket Square & Buttons */}
            {character === "merchant" && (
              <>
                <polygon points="-18,-28 0,24 18,-28" fill="#ffffff" stroke="#111827" strokeWidth={3.5} />
                {/* Suit lapels */}
                <polygon points="-18,-28 -30,-8 -16,6 0,24" fill={colors.light} stroke="#111827" strokeWidth={3.2} strokeLinejoin="round" />
                <polygon points="18,-28 30,-8 16,6 0,24" fill={colors.light} stroke="#111827" strokeWidth={3.2} strokeLinejoin="round" />
                {/* Silk red tie */}
                <polygon points="-6,-22 6,-22 4,-10 -4,-10" fill="#dc2626" stroke="#111827" strokeWidth={2.5} />
                <polygon points="-4,-10 4,-10 7,34 0,46 -7,34" fill="#ef4444" stroke="#111827" strokeWidth={3} />
                {/* Pocket square & buttons */}
                <polygon points="18,16 34,16 32,8 22,10" fill="#facc15" stroke="#111827" strokeWidth={2.5} />
                <line x1={16} y1={16} x2={36} y2={16} stroke="#111827" strokeWidth={3.2} />
                <circle cx={0} cy={46} r={3.5} fill="#0f172a" />
                <circle cx={0} cy={60} r={3.5} fill="#0f172a" />
              </>
            )}

            {/* Scientist: Open Lab Coat over Shirt + Bowtie + Test Tube Pocket */}
            {character === "scientist" && (
              <>
                <polygon points="-16,-28 0,32 16,-28" fill="#0284c7" stroke="#111827" strokeWidth={3.5} />
                <polygon points="-16,-28 -28,0 -12,18 0,32" fill="#e2e8f0" stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
                <polygon points="16,-28 28,0 12,18 0,32" fill="#e2e8f0" stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
                {/* Red bowtie */}
                <polygon points="-12,-24 0,-18 -12,-12" fill="#ef4444" stroke="#111827" strokeWidth={2.2} />
                <polygon points="12,-24 0,-18 12,-12" fill="#ef4444" stroke="#111827" strokeWidth={2.2} />
                <circle cx={0} cy={-18} r={3.5} fill="#b91c1c" />
                {/* Pocket with pens/vial */}
                <rect x={18} y={8} width={6} height={18} rx={2} fill="#22c55e" stroke="#111827" strokeWidth={2} />
                <rect x={26} y={10} width={5} height={16} rx={2} fill="#f59e0b" stroke="#111827" strokeWidth={2} />
                <rect x={14} y={20} width={22} height={24} rx={3} fill="#f1f5f9" stroke="#111827" strokeWidth={3} />
              </>
            )}

            {/* Doctor: Medical Coat over Scrubs + Detailed Stethoscope + Red Cross Badge */}
            {character === "doctor" && (
              <>
                <polygon points="-16,-28 0,26 16,-28" fill="#0d9488" stroke="#111827" strokeWidth={3.5} />
                <polygon points="-16,-28 -28,-4 -14,12 0,26" fill="#e2e8f0" stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
                <polygon points="16,-28 28,-4 14,12 0,26" fill="#e2e8f0" stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
                {/* Dual-tube stethoscope + chestpiece */}
                <path d="M -22 -28 C -26 6 -12 22 0 22 C 12 22 26 6 22 -28" fill="none" stroke="#1e293b" strokeWidth={6} strokeLinecap="round" />
                <path d="M 0 22 L 0 42" stroke="#1e293b" strokeWidth={5} strokeLinecap="round" />
                <circle cx={0} cy={46} r={9} fill="#cbd5e1" stroke="#111827" strokeWidth={3.2} />
                <circle cx={0} cy={46} r={4} fill="#38bdf8" />
                {/* Red cross pocket badge */}
                <rect x={16} y={26} width={20} height={22} rx={3} fill="#f8fafc" stroke="#111827" strokeWidth={2.8} />
                <path d="M 26 31 L 26 43 M 20 37 L 32 37" stroke="#ef4444" strokeWidth={4} strokeLinecap="round" />
              </>
            )}

            {/* Student: Blazer Uniform + Tie + School Crest + Sweater Hem */}
            {character === "student" && (
              <>
                <polygon points="-16,-28 0,20 16,-28" fill="#ffffff" stroke="#111827" strokeWidth={3.5} />
                <polygon points="-5,-20 5,-20 6,28 0,38 -6,28" fill="#dc2626" stroke="#111827" strokeWidth={2.8} />
                <polygon points="-16,-28 -28,-8 -14,6 0,20" fill={colors.light} stroke="#111827" strokeWidth={3} />
                <polygon points="16,-28 28,-8 14,6 0,20" fill={colors.light} stroke="#111827" strokeWidth={3} />
                {/* Golden crest badge */}
                <circle cx={24} cy={14} r={7} fill="#facc15" stroke="#111827" strokeWidth={2.5} />
                <line x1={-40} y1={58} x2={40} y2={58} stroke="#f8fafc" strokeWidth={4} />
              </>
            )}

            {/* Police: Epaulettes, Tie, Star Badge & Chest Pockets */}
            {character === "police" && (
              <>
                <polygon points="-16,-28 0,14 16,-28" fill="#dbeafe" stroke="#111827" strokeWidth={3} />
                <polygon points="-4,-20 4,-20 5,32 0,42 -5,32" fill="#0f172a" stroke="#111827" strokeWidth={2.5} />
                <rect x={-36} y={14} width={20} height={18} rx={3} fill={colors.dark} stroke="#111827" strokeWidth={2.8} />
                <rect x={16} y={14} width={20} height={18} rx={3} fill={colors.dark} stroke="#111827" strokeWidth={2.8} />
                <polygon points="26,2 28,8 34,8 29,12 31,18 26,14 21,18 23,12 18,8 24,8" fill="#facc15" stroke="#111827" strokeWidth={2} />
                <rect x={-42} y={-28} width={16} height={8} rx={3} fill="#facc15" stroke="#111827" strokeWidth={2.5} />
                <rect x={26} y={-28} width={16} height={8} rx={3} fill="#facc15" stroke="#111827" strokeWidth={2.5} />
              </>
            )}

            {/* Soldier: Tactical Vest + Pouches + Dog Tags */}
            {character === "soldier" && (
              <>
                <rect x={-32} y={-16} width={64} height={74} rx={8} fill="#365314" stroke="#111827" strokeWidth={3.8} />
                <rect x={-26} y={24} width={18} height={24} rx={4} fill="#4d7c0f" stroke="#111827" strokeWidth={3} />
                <rect x={8} y={24} width={18} height={24} rx={4} fill="#4d7c0f" stroke="#111827" strokeWidth={3} />
                <path d="M -12 -28 Q 0 -6 12 -28" fill="none" stroke="#cbd5e1" strokeWidth={3} />
                <rect x={-4} y={-10} width={8} height={12} rx={2} fill="#e2e8f0" stroke="#111827" strokeWidth={2} />
              </>
            )}

            {/* Farmer: Plaid Shirt + Denim Overalls with Brass Buttons */}
            {character === "farmer" && (
              <>
                <rect x={-40} y={-28} width={80} height={42} fill="#ef4444" stroke="#111827" strokeWidth={3.5} />
                <line x1={-40} y1={-12} x2={40} y2={-12} stroke="#991b1b" strokeWidth={3} />
                <line x1={-16} y1={-28} x2={-16} y2={14} stroke="#991b1b" strokeWidth={3} />
                <line x1={16} y1={-28} x2={16} y2={14} stroke="#991b1b" strokeWidth={3} />
                {/* Overall bib & straps */}
                <rect x={-28} y={6} width={56} height={68} rx={6} fill="#0369a1" stroke="#111827" strokeWidth={4} />
                <rect x={-26} y={-28} width={12} height={40} fill="#0369a1" stroke="#111827" strokeWidth={3.2} />
                <rect x={14} y={-28} width={12} height={40} fill="#0369a1" stroke="#111827" strokeWidth={3.2} />
                <circle cx={-20} cy={12} r={4.5} fill="#facc15" stroke="#111827" strokeWidth={2} />
                <circle cx={20} cy={12} r={4.5} fill="#facc15" stroke="#111827" strokeWidth={2} />
                <rect x={-14} y={26} width={28} height={22} rx={4} fill="#0c4a6e" stroke="#111827" strokeWidth={3} />
              </>
            )}

            {/* Pirate: Captain Coat with Gold Trim, Striped Shirt & Sash */}
            {character === "pirate" && (
              <>
                <rect x={-16} y={-28} width={32} height={96} fill="#ffffff" stroke="#111827" strokeWidth={3} />
                <line x1={-16} y1={-10} x2={16} y2={-10} stroke="#1e293b" strokeWidth={5} />
                <line x1={-16} y1={8} x2={16} y2={8} stroke="#1e293b" strokeWidth={5} />
                <line x1={-16} y1={26} x2={16} y2={26} stroke="#1e293b" strokeWidth={5} />
                <line x1={-16} y1={-28} x2={-16} y2={74} stroke="#facc15" strokeWidth={5} />
                <line x1={16} y1={-28} x2={16} y2={74} stroke="#facc15" strokeWidth={5} />
                <rect x={-44} y={-28} width={18} height={10} rx={4} fill="#facc15" stroke="#111827" strokeWidth={2.8} />
                <rect x={26} y={-28} width={18} height={10} rx={4} fill="#facc15" stroke="#111827" strokeWidth={2.8} />
              </>
            )}

            {/* Chef: Double-breasted Jacket + Neckerchief + Buttons */}
            {character === "chef" && (
              <>
                <polygon points="-20,-28 0,0 20,-28" fill="#ef4444" stroke="#111827" strokeWidth={3.2} />
                <circle cx={0} cy={-4} r={6} fill="#b91c1c" stroke="#111827" strokeWidth={2.5} />
                <line x1={0} y1={4} x2={0} y2={74} stroke="#cbd5e1" strokeWidth={3} />
                <circle cx={-12} cy={18} r={4} fill="#111827" />
                <circle cx={12} cy={18} r={4} fill="#111827" />
                <circle cx={-12} cy={38} r={4} fill="#111827" />
                <circle cx={12} cy={38} r={4} fill="#111827" />
                <circle cx={-12} cy={58} r={4} fill="#111827" />
                <circle cx={12} cy={58} r={4} fill="#111827" />
              </>
            )}

            {/* Astronaut: EVA Chest Control Pack + Mission Patch + Straps */}
            {character === "astronaut" && (
              <>
                <line x1={-24} y1={-28} x2={-24} y2={72} stroke="#94a3b8" strokeWidth={6} />
                <line x1={24} y1={-28} x2={24} y2={72} stroke="#94a3b8" strokeWidth={6} />
                <rect x={-22} y={4} width={44} height={36} rx={6} fill="#cbd5e1" stroke="#111827" strokeWidth={3.5} />
                <circle cx={-10} cy={16} r={5} fill="#ef4444" stroke="#111827" strokeWidth={2} />
                <circle cx={6} cy={16} r={5} fill="#22c55e" stroke="#111827" strokeWidth={2} />
                <rect x={-14} y={26} width={28} height={8} rx={3} fill="#0284c7" stroke="#111827" strokeWidth={2} />
                <circle cx={26} cy={-10} r={7} fill="#1d4ed8" stroke="#ffffff" strokeWidth={2} />
              </>
            )}

            {/* Robot: Riveted Armor Plate + Glowing Waveform Chest Screen */}
            {character === "robot" && (
              <>
                <rect x={-26} y={2} width={52} height={38} rx={7} fill="#0f172a" stroke="#38bdf8" strokeWidth={3.8} />
                <polyline
                  points="-18,22 -10,22 -5,10 2,32 8,16 14,22 20,22"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={-32} cy={-16} r={3.5} fill="#334155" />
                <circle cx={32} cy={-16} r={3.5} fill="#334155" />
                <circle cx={-32} cy={58} r={3.5} fill="#334155" />
                <circle cx={32} cy={58} r={3.5} fill="#334155" />
              </>
            )}

            {/* Caveman: Leopard Fur Tunic + Bone Tooth Necklace */}
            {character === "caveman" && (
              <>
                <path d="M -26 -28 Q 0 -6 26 -28" fill="none" stroke="#451a03" strokeWidth={4} />
                <polygon points="-14,-18 -8,-4 -2,-16" fill="#fef3c7" stroke="#111827" strokeWidth={2.2} />
                <polygon points="-3,-16 3,-2 9,-16" fill="#fef3c7" stroke="#111827" strokeWidth={2.2} />
                <polygon points="8,-16 14,-4 20,-18" fill="#fef3c7" stroke="#111827" strokeWidth={2.2} />
                <circle cx={-18} cy={18} r={7.5} fill="#78350f" />
                <circle cx={14} cy={34} r={9.5} fill="#78350f" />
                <circle cx={-12} cy={54} r={6.5} fill="#78350f" />
                <circle cx={22} cy={58} r={6} fill="#78350f" />
              </>
            )}

            {/* Ninja: Chest Armor Cross-Straps & Red Scarf */}
            {character === "ninja" && (
              <>
                <line x1={-36} y1={-24} x2={36} y2={68} stroke="#3f3f46" strokeWidth={8} />
                <line x1={36} y1={-24} x2={-36} y2={68} stroke="#3f3f46" strokeWidth={8} />
                <path d="M -40 -28 Q 0 -10 40 -28 L 46 -8 Q 0 10 -46 -8 Z" fill="#dc2626" stroke="#111827" strokeWidth={4} />
                <path d="M 22 -12 L 54 14 L 40 24 L 14 -4 Z" fill="#b91c1c" stroke="#111827" strokeWidth={3.5} strokeLinejoin="round" />
              </>
            )}
          </>
        )}

        {/* Left Arm */}
        <g transform={`translate(-34, -18) rotate(${leftArmAngle})`}>
          {isKimonoStyle ? (
            <>
              <path d="M 2 -8 L -52 24 L -48 92 L -6 72 Z" fill={colors.main} stroke="#111827" strokeWidth={5} strokeLinejoin="round" />
              <path d="M -52 24 L -48 92 L -36 86 L -40 28 Z" fill={colors.dark} opacity={0.55} />
              {character === "samurai" && <KamonCrest cx={-28} cy={40} r={12} />}
              {character === "samurai" && (
                <g transform="translate(-44, 18) rotate(-14)">
                  <polygon points="0,0 44,-14 68,6 24,20" fill="#fef3c7" stroke="#111827" strokeWidth={3.8} strokeLinejoin="round" />
                  <polygon points="0,0 24,20 24,84 0,64" fill="#451a03" stroke="#111827" strokeWidth={4} strokeLinejoin="round" />
                  <polygon points="24,20 68,6 68,70 24,84" fill="#292524" stroke="#111827" strokeWidth={4} strokeLinejoin="round" />
                  <polygon points="35,23 55,17 55,58 35,64" fill="#d6c5a3" stroke="#111827" strokeWidth={2.5} />
                  <text x="45" y="32" fontSize="11" fontWeight="800" fill="#111827" textAnchor="middle">日</text>
                  <text x="45" y="44" fontSize="11" fontWeight="800" fill="#111827" textAnchor="middle">本</text>
                  <text x="45" y="56" fontSize="11" fontWeight="800" fill="#111827" textAnchor="middle">史</text>
                </g>
              )}
              <path
                d="M -36 48 C -24 40 -14 44 -14 54 C -14 62 -22 68 -34 66 C -42 64 -44 54 -36 48 Z"
                fill="#ffffff"
                stroke="#111827"
                strokeWidth={4}
              />
            </>
          ) : (
            <>
              <path
                d="M 6 -10 L -50 -8 C -56 -8 -58 18 -50 18 L 6 20 Z"
                fill={colors.main}
                stroke="#111827"
                strokeWidth={4.6}
                strokeLinejoin="round"
              />
              <path d="M 4 8 L -52 8 L -50 18 L 6 20 Z" fill={colors.dark} opacity={0.65} />
              <rect
                x={-52}
                y={-9}
                width={10}
                height={28}
                rx={4}
                fill={
                  character === "merchant" || character === "doctor" || character === "scientist"
                    ? "#ffffff"
                    : character === "pirate"
                    ? "#facc15"
                    : character === "astronaut"
                    ? "#ef4444"
                    : colors.light
                }
                stroke="#111827"
                strokeWidth={3.5}
              />
              <path
                d="M -46 -4 C -58 -6 -66 0 -66 8 C -66 16 -58 20 -46 16 C -40 14 -40 -2 -46 -4 Z"
                fill={character === "robot" ? "#cbd5e1" : character === "astronaut" ? "#f1f5f9" : "#ffffff"}
                stroke="#111827"
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
            </>
          )}
        </g>

        {/* Neck */}
        <rect x={-9} y={-44} width={18} height={18} fill="#ffffff" stroke="#111827" strokeWidth={4.5} />

        {/* Head */}
        <g transform={`translate(0, ${chibiMode ? -88 : -96}) rotate(${headRotate}) scale(${chibiMode ? 1.22 : 1})`}>
          {character === "girl_kimono" && (
            <path
              d="M -58 -4 L -68 58 L -38 48 L 38 48 L 68 58 L 58 -4 Z"
              fill={colors.hair}
              stroke="#111827"
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          )}
          <circle cx={0} cy={0} r={58} fill="#fff8f0" stroke="#2d211b" strokeWidth={5.2} />
          <path d="M -48 24 A 55 55 0 0 0 42 36 A 58 58 0 0 1 -48 24 Z" fill="#eadbc8" opacity={0.85} />
          {/* Soft storybook upper-right highlight */}
          <ellipse cx={18} cy={-26} rx={16} ry={9} fill="#ffffff" opacity={0.45} transform="rotate(24 18 -26)" />
          {renderHair()}
          {renderFace()}
        </g>
      </g>
    </svg>
  );
};
