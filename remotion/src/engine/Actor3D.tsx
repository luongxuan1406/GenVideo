import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterType, ExpressionType, PoseType, PropType } from "../types";
import { INK_COLOR, ToonBox, ToonCylinder, ToonSphere, getCelGradientMap } from "./ToonMesh";

export interface Actor3DProps {
  character?: CharacterType;
  pose?: PoseType;
  expression?: ExpressionType;
  prop?: PropType;
  accentColor?: string;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  isTalking?: boolean;
}

type BodyBuild = "standard" | "heavy" | "female" | "elder";

const OUTFIT_COLORS: Record<
  CharacterType,
  { main: string; trim: string; pants: string; hair: string; build: BodyBuild }
> = {
  samurai: { main: "#263554", trim: "#e2e8f0", pants: "#334155", hair: "#1f2937", build: "standard" },
  modern_boy: { main: "#0284c7", trim: "#f8fafc", pants: "#1e293b", hair: "#1e293b", build: "standard" },
  girl_kimono: { main: "#be123c", trim: "#facc15", pants: "#881337", hair: "#1f2937", build: "female" },
  merchant: { main: "#334155", trim: "#ef4444", pants: "#1e293b", hair: "#292524", build: "heavy" },
  scientist: { main: "#f8fafc", trim: "#0284c7", pants: "#334155", hair: "#64748b", build: "standard" },
  ninja: { main: "#18181b", trim: "#dc2626", pants: "#09090b", hair: "#18181b", build: "standard" },
  elder: { main: "#78350f", trim: "#d6c5a3", pants: "#451a03", hair: "#e2e8f0", build: "elder" },
  caveman: { main: "#d97706", trim: "#78350f", pants: "#92400e", hair: "#451a03", build: "heavy" },
  king: { main: "#991b1b", trim: "#facc15", pants: "#450a0a", hair: "#451a03", build: "heavy" },
  queen: { main: "#7e22ce", trim: "#facc15", pants: "#3b0764", hair: "#78350f", build: "female" },
  soldier: { main: "#4d7c0f", trim: "#365314", pants: "#365314", hair: "#1f2937", build: "standard" },
  astronaut: { main: "#f1f5f9", trim: "#0284c7", pants: "#e2e8f0", hair: "#1e293b", build: "standard" },
  doctor: { main: "#ffffff", trim: "#0d9488", pants: "#1e293b", hair: "#1e293b", build: "standard" },
  police: { main: "#1e3a8a", trim: "#facc15", pants: "#0f172a", hair: "#1e293b", build: "standard" },
  chef: { main: "#ffffff", trim: "#ef4444", pants: "#1e293b", hair: "#292524", build: "heavy" },
  student: { main: "#1e293b", trim: "#dc2626", pants: "#0f172a", hair: "#1e293b", build: "standard" },
  farmer: { main: "#0369a1", trim: "#ef4444", pants: "#0c4a6e", hair: "#451a03", build: "standard" },
  pirate: { main: "#b91c1c", trim: "#facc15", pants: "#1c1917", hair: "#1c1917", build: "standard" },
  robot: { main: "#94a3b8", trim: "#38bdf8", pants: "#475569", hair: "#64748b", build: "standard" },
  wizard: { main: "#4c1d95", trim: "#facc15", pants: "#2e1065", hair: "#cbd5e1", build: "elder" },
};

function createFaceTexture(
  expression: ExpressionType,
  isBlinking: boolean,
  mouthOpen: boolean,
  character: CharacterType
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  const ink = "#1f1a18";
  const eyeColor = character === "robot" ? "#06b6d4" : ink;
  const leftX = 104;
  const rightX = 152;
  const eyeY = 124;

  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Brows (thick expressive strokes)
  ctx.lineWidth = 8;
  if (expression === "angry") {
    ctx.beginPath();
    ctx.moveTo(82, 86);
    ctx.lineTo(116, 102);
    ctx.moveTo(174, 86);
    ctx.lineTo(140, 102);
    ctx.stroke();
  } else if (expression === "sad" || expression === "cry") {
    ctx.beginPath();
    ctx.moveTo(82, 100);
    ctx.lineTo(116, 90);
    ctx.moveTo(174, 100);
    ctx.lineTo(140, 90);
    ctx.stroke();
  } else if (expression === "shocked" || expression === "sweat") {
    ctx.beginPath();
    ctx.moveTo(84, 92);
    ctx.quadraticCurveTo(104, 76, 118, 92);
    ctx.moveTo(138, 92);
    ctx.quadraticCurveTo(152, 76, 172, 92);
    ctx.stroke();
  } else if (expression === "thinking" || expression === "smug") {
    ctx.beginPath();
    ctx.moveTo(84, 96);
    ctx.lineTo(116, 96);
    ctx.moveTo(138, 88);
    ctx.quadraticCurveTo(156, 76, 172, 90);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(86, 94);
    ctx.lineTo(114, 96);
    ctx.moveTo(142, 96);
    ctx.lineTo(170, 94);
    ctx.stroke();
  }

  // Eyes (dark ovals placed close together; shock = white circles with tiny pupils; laugh = > <; smug = deadpan — —)
  if (expression === "laugh") {
    ctx.lineWidth = 7.5;
    ctx.strokeStyle = ink;
    // > < squint eyes
    ctx.beginPath();
    ctx.moveTo(leftX - 13, eyeY - 10);
    ctx.lineTo(leftX + 10, eyeY);
    ctx.lineTo(leftX - 13, eyeY + 10);
    ctx.moveTo(rightX + 13, eyeY - 10);
    ctx.lineTo(rightX - 10, eyeY);
    ctx.lineTo(rightX + 13, eyeY + 10);
    ctx.stroke();
  } else if (isBlinking || expression === "smug") {
    ctx.lineWidth = 7.5;
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.moveTo(leftX - 13, eyeY);
    ctx.lineTo(leftX + 13, eyeY);
    ctx.moveTo(rightX - 13, eyeY);
    ctx.lineTo(rightX + 13, eyeY);
    ctx.stroke();
  } else if (expression === "shocked") {
    for (const ex of [leftX, rightX]) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 16, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = eyeColor;
    for (const ex of [leftX, rightX]) {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 8.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tears
  if (expression === "cry") {
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(leftX - 4, eyeY + 16);
    ctx.lineTo(leftX - 6, eyeY + 46);
    ctx.moveTo(rightX + 4, eyeY + 16);
    ctx.lineTo(rightX + 6, eyeY + 46);
    ctx.stroke();
  }

  // Sweat drop
  if (expression === "sweat") {
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(192, 92);
    ctx.quadraticCurveTo(202, 114, 192, 118);
    ctx.quadraticCurveTo(182, 114, 192, 92);
    ctx.fill();
    ctx.stroke();
  }

  // Mouth (5-beat/sec open/closed when talking)
  if (character !== "ninja") {
    const mouthY = 166;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    if (mouthOpen) {
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.ellipse(128, mouthY, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === "shocked") {
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.ellipse(128, mouthY + 2, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === "laugh") {
      // Wide D-shaped laughing mouth with white teeth & pink tongue
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.moveTo(100, mouthY - 8);
      ctx.lineTo(156, mouthY - 8);
      ctx.arc(128, mouthY - 8, 28, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      // White upper teeth strip
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(104, mouthY - 7, 48, 8);
      // Pink tongue
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.ellipse(128, mouthY + 12, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(100, mouthY - 8);
      ctx.lineTo(156, mouthY - 8);
      ctx.arc(128, mouthY - 8, 28, 0, Math.PI);
      ctx.closePath();
      ctx.stroke();
    } else if (expression === "happy") {
      ctx.beginPath();
      ctx.arc(128, mouthY - 4, 18, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (expression === "sad" || expression === "cry") {
      ctx.beginPath();
      ctx.arc(128, mouthY + 14, 16, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (expression === "angry") {
      ctx.beginPath();
      ctx.moveTo(110, mouthY + 6);
      ctx.lineTo(128, mouthY - 2);
      ctx.lineTo(146, mouthY + 6);
      ctx.stroke();
    } else if (expression === "smug") {
      ctx.beginPath();
      ctx.moveTo(116, mouthY + 2);
      ctx.quadraticCurveTo(132, mouthY + 6, 144, mouthY - 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(116, mouthY);
      ctx.lineTo(140, mouthY);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createOutfitTexture(
  character: CharacterType,
  mainColor: string,
  trimColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical shading bands for toon depth
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(0, 0, 90, 512);
  ctx.fillRect(422, 0, 90, 512);

  // Ultra-thin inner details (~35% of outer outline)
  ctx.strokeStyle = "#1f1a18";
  ctx.lineWidth = 4;

  // Front center x = 256
  if (character === "merchant" || character === "student" || character === "modern_boy") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(222, 24);
    ctx.lineTo(256, 110);
    ctx.lineTo(290, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bow tie at collar
    ctx.fillStyle = trimColor;
    ctx.beginPath();
    ctx.moveTo(256, 52);
    ctx.lineTo(234, 38);
    ctx.lineTo(234, 66);
    ctx.closePath();
    ctx.moveTo(256, 52);
    ctx.lineTo(278, 38);
    ctx.lineTo(278, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 crisp outlined buttons
    for (const by of [150, 215, 280]) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(256, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (character === "samurai" || character === "girl_kimono" || character === "elder" || character === "king" || character === "queen") {
    // Kimono / robe V-collar & sash
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(220, 24);
    ctx.lineTo(256, 128);
    ctx.lineTo(292, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Obi / sash
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 280, 512, 56);
    ctx.strokeRect(0, 280, 512, 56);
  } else if (character === "scientist" || character === "doctor") {
    ctx.fillStyle = trimColor;
    ctx.beginPath();
    ctx.moveTo(226, 24);
    ctx.lineTo(256, 130);
    ctx.lineTo(286, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pocket
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(292, 160, 56, 62);
    ctx.strokeRect(292, 160, 56, 62);
  } else if (character === "robot") {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(184, 120, 144, 110);
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(184, 120, 144, 110);
  } else if (character === "caveman") {
    ctx.fillStyle = trimColor;
    for (const [sx, sy, r] of [
      [190, 140, 18],
      [295, 210, 22],
      [215, 310, 16],
      [310, 350, 20],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Clean pocket + belt line
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 340, 512, 34);
    ctx.strokeRect(0, 340, 512, 34);
    ctx.strokeRect(292, 160, 48, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildTorsoLathe(build: BodyBuild): THREE.LatheGeometry {
  const height = build === "elder" ? 1.10 : 1.18;
  const rMain = build === "heavy" ? 0.42 : build === "female" ? 0.31 : 0.35;
  const rHip = build === "female" ? 0.35 : rMain;

  // Sleek symmetrical capsule/pill silhouette (YouChangeHistory style)
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(rHip * 0.62, 0.025),
    new THREE.Vector2(rHip * 0.94, 0.11),
    new THREE.Vector2(rHip, 0.24),
    new THREE.Vector2(rMain, height * 0.52),
    new THREE.Vector2(rMain * 0.98, height * 0.78),
    new THREE.Vector2(rMain * 0.86, height * 0.91),
    new THREE.Vector2(rMain * 0.48, height * 0.98),
    new THREE.Vector2(0.01, height),
  ];
  const smoothPts = new THREE.SplineCurve(pts).getPoints(22);
  return new THREE.LatheGeometry(smoothPts, 32);
}

function buildLimbGeometry(
  start: [number, number, number],
  mid: [number, number, number],
  end: [number, number, number],
  radius: number
): THREE.TubeGeometry {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(...start),
    new THREE.Vector3(...mid),
    new THREE.Vector3(...end)
  );
  return new THREE.TubeGeometry(curve, 12, radius, 10, false);
}

const HeldProp3D: React.FC<{ prop?: PropType }> = ({ prop }) => {
  if (!prop || prop === "none") return null;

  switch (prop) {
    case "coffee_cup":
      return (
        <group position={[0, 0.08, 0.05]}>
          <ToonCylinder args={[0.09, 0.075, 0.2, 14]} color="#f8fafc" />
          <ToonCylinder args={[0.08, 0.08, 0.03, 14]} position={[0, 0.09, 0]} color="#451a03" outline={0} />
        </group>
      );
    case "scroll":
      return (
        <group rotation={[0, 0, Math.PI / 4]}>
          <ToonCylinder args={[0.055, 0.055, 0.42, 12]} color="#fef3c7" />
          <ToonCylinder args={[0.065, 0.065, 0.06, 12]} position={[0, 0.21, 0]} color="#991b1b" />
          <ToonCylinder args={[0.065, 0.065, 0.06, 12]} position={[0, -0.21, 0]} color="#991b1b" />
        </group>
      );
    case "katana":
    case "spear":
      return (
        <group position={[0, 0.35, 0]} rotation={[0.25, 0, 0]}>
          <ToonCylinder args={[0.025, 0.025, 0.3, 10]} position={[0, -0.35, 0]} color="#1e293b" />
          <ToonBox args={[0.14, 0.03, 0.14]} position={[0, -0.2, 0]} color="#facc15" />
          <ToonBox args={[0.035, 0.9, 0.06]} position={[0, 0.25, 0]} color="#e2e8f0" />
        </group>
      );
    case "coins":
      return (
        <group position={[0, 0.05, 0.05]}>
          <ToonCylinder args={[0.14, 0.14, 0.05, 16]} rotation={[Math.PI / 2, 0, 0]} color="#facc15" />
          <ToonBox args={[0.07, 0.07, 0.06]} color="#854d0e" outline={0} />
        </group>
      );
    case "lightbulb":
      return (
        <group position={[0, 0.12, 0.05]}>
          <ToonSphere args={[0.11, 14, 12]} color="#fef08a" />
          <ToonCylinder args={[0.05, 0.05, 0.08, 10]} position={[0, -0.11, 0]} color="#94a3b8" />
        </group>
      );
    case "magnifying_glass":
      return (
        <group position={[0, 0.16, 0.05]}>
          <ToonCylinder args={[0.025, 0.025, 0.26, 10]} position={[0, -0.14, 0]} color="#78350f" />
          <ToonCylinder args={[0.13, 0.13, 0.03, 16]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} color="#bae6fd" />
        </group>
      );
    case "trophy":
      return (
        <group position={[0, 0.14, 0.05]}>
          <ToonCylinder args={[0.12, 0.06, 0.2, 14]} color="#facc15" />
          <ToonBox args={[0.14, 0.07, 0.14]} position={[0, -0.14, 0]} color="#78350f" />
        </group>
      );
    case "megaphone":
      return (
        <group position={[0, 0.06, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <ToonCylinder args={[0.14, 0.05, 0.28, 14]} color="#ef4444" />
        </group>
      );
    case "laptop":
      return (
        <group position={[0, 0.06, 0.16]}>
          <ToonBox args={[0.38, 0.03, 0.26]} color="#94a3b8" />
          <ToonBox args={[0.38, 0.26, 0.025]} position={[0, 0.13, -0.12]} rotation={[-0.2, 0, 0]} color="#38bdf8" />
        </group>
      );
    case "fishing_rod":
      return (
        <group position={[0, 0.04, 0.08]} rotation={[0.58, 0, -0.1]}>
          {/* Cork handle & reel */}
          <ToonCylinder args={[0.032, 0.035, 0.28, 10]} position={[0, -0.05, 0]} color="#b45309" />
          <ToonCylinder args={[0.055, 0.055, 0.06, 12]} position={[0, 0.06, 0.05]} rotation={[0, 0, Math.PI / 2]} color="#94a3b8" />
          {/* Rod blank */}
          <ToonCylinder args={[0.012, 0.024, 1.35, 10]} position={[0, 0.68, 0]} color="#1e293b" />
          {/* Fishing line & red-white bobber */}
          <ToonCylinder args={[0.005, 0.005, 0.62, 6]} position={[0, 1.05, 0.26]} rotation={[-0.58, 0, 0]} color="#e2e8f0" outline={0} />
          <ToonSphere args={[0.055, 12, 10]} position={[0, 0.78, 0.44]} color="#ef4444" />
        </group>
      );
    case "fish":
      return (
        <group position={[0, 0.08, 0.14]} rotation={[0, 0.3, 0.15]}>
          <ToonSphere args={[0.16, 14, 12]} scale={[1.45, 0.8, 0.55]} color="#0ea5e9" />
          <ToonBox args={[0.14, 0.16, 0.03]} position={[0.24, 0, 0]} rotation={[0, 0, 0.78]} color="#f97316" />
          <ToonSphere args={[0.025, 8, 8]} position={[-0.14, 0.03, 0.08]} color="#ffffff" outline={0} />
        </group>
      );
    default:
      return null;
  }
};

const Headgear3D: React.FC<{ character: CharacterType; hairColor: string }> = ({
  character,
  hairColor,
}) => {
  if (character === "samurai") {
    return (
      <group>
        <ToonSphere args={[0.52, 18, 14]} position={[0, 0.16, -0.05]} scale={[1.06, 0.65, 1.02]} color={hairColor} />
        <ToonSphere args={[0.18, 14, 12]} position={[-0.12, 0.6, -0.14]} scale={[1.2, 0.9, 0.9]} color={hairColor} />
      </group>
    );
  }
  if (character === "ninja") {
    return (
      <group>
        <ToonSphere args={[0.53, 18, 14]} position={[0, 0.08, -0.02]} scale={[1.08, 0.92, 1.02]} color="#18181b" />
        <ToonBox args={[0.52, 0.14, 0.12]} position={[0, 0.24, 0.45]} color="#cbd5e1" />
      </group>
    );
  }
  if (character === "king" || character === "queen") {
    return (
      <group position={[0, 0.56, 0]}>
        <ToonCylinder args={[0.32, 0.26, 0.26, 8]} color="#facc15" />
        <ToonSphere args={[0.07, 10, 10]} position={[0, 0.02, 0.28]} color="#ef4444" />
      </group>
    );
  }
  if (character === "wizard") {
    return (
      <group position={[0, 0.46, 0]}>
        <ToonCylinder args={[0.68, 0.68, 0.06, 20]} color="#581c87" />
        <ToonCylinder args={[0.04, 0.38, 0.68, 16]} position={[0, 0.34, 0]} color="#6b21a8" />
      </group>
    );
  }
  if (character === "chef") {
    return (
      <group position={[0, 0.56, 0]}>
        <ToonCylinder args={[0.36, 0.32, 0.34, 16]} color="#ffffff" />
      </group>
    );
  }
  if (character === "farmer") {
    return (
      <group position={[0, 0.48, 0]}>
        <ToonCylinder args={[0.05, 0.72, 0.36, 20]} color="#fde047" />
      </group>
    );
  }
  if (character === "police") {
    return (
      <group position={[0, 0.46, 0]}>
        <ToonCylinder args={[0.42, 0.38, 0.22, 16]} color="#1e3a8a" />
        <ToonBox args={[0.54, 0.06, 0.24]} position={[0, -0.08, 0.34]} color="#0f172a" />
      </group>
    );
  }
  if (character === "soldier") {
    return (
      <ToonSphere args={[0.55, 18, 14]} position={[0, 0.16, 0]} scale={[1.06, 0.8, 1.06]} color="#4d7c0f" />
    );
  }
  if (character === "astronaut") {
    return (
      <group>
        <mesh>
          <sphereGeometry args={[0.62, 22, 18]} />
          <meshToonMaterial color="#bae6fd" transparent opacity={0.28} />
        </mesh>
      </group>
    );
  }
  if (character === "robot") {
    return (
      <group position={[0, 0.54, 0]}>
        <ToonCylinder args={[0.03, 0.03, 0.26, 8]} position={[0, 0.1, 0]} color="#1e293b" />
        <ToonSphere args={[0.09, 12, 12]} position={[0, 0.26, 0]} color="#38bdf8" />
      </group>
    );
  }
  if (character === "pirate") {
    return (
      <group position={[0, 0.48, 0]}>
        <ToonBox args={[0.92, 0.28, 0.54]} color="#1c1917" />
      </group>
    );
  }
  if (character === "girl_kimono") {
    return (
      <group>
        <ToonSphere args={[0.52, 18, 14]} position={[0, 0.14, -0.06]} scale={[1.08, 0.72, 1.04]} color={hairColor} />
        <ToonSphere args={[0.19, 14, 12]} position={[0.42, 0.36, -0.1]} color={hairColor} />
        <ToonSphere args={[0.09, 10, 10]} position={[0.38, 0.34, 0.05]} color="#f43f5e" />
      </group>
    );
  }
  // Standard / modern_boy / merchant / scientist / doctor / student / elder / caveman
  return (
    <ToonSphere
      args={[0.52, 20, 16]}
      position={[0, 0.25, -0.06]}
      scale={[1.07, 0.68, 1.03]}
      color={hairColor}
    />
  );
};

export const Actor3D: React.FC<Actor3DProps> = ({
  character = "samurai",
  pose = "idle",
  expression = "neutral",
  prop = "none",
  accentColor,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  isTalking = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const palette = OUTFIT_COLORS[character] || OUTFIT_COLORS.samurai;
  const mainColor =
    character === "modern_boy" && accentColor && accentColor !== "#243354"
      ? accentColor
      : palette.main;

  const gradientMap = useMemo(() => getCelGradientMap(), []);
  const torsoGeo = useMemo(() => buildTorsoLathe(palette.build), [palette.build]);
  const outfitTex = useMemo(
    () => createOutfitTexture(character, mainColor, palette.trim),
    [character, mainColor, palette.trim]
  );

  // Blink every ~2.5s (75 frames) for 3 frames
  const isBlinking = frame % 75 >= 72;
  // 5-beat/sec talking mouth synced to fps
  const talkBeat = Math.floor((frame / Math.max(1, fps)) * 5) % 2 === 0;
  const mouthOpen = isTalking && talkBeat;

  const faceTex = useMemo(
    () => createFaceTexture(expression, isBlinking, mouthOpen, character),
    [expression, isBlinking, mouthOpen, character]
  );

  // Grounded V4.1 micro-motion (ZERO pogo-stick bouncing; feet planted at y=0)
  const talkSquash = isTalking ? 1 + Math.sin(frame * 0.42) * 0.02 : 1 + Math.sin(frame * 0.1) * 0.01;
  const headNod = isTalking
    ? Math.sin(frame * 0.35) * 0.06
    : pose === "reading"
    ? 0.16
    : pose === "think"
    ? -0.08
    : 0;
  const leanAngle =
    palette.build === "elder"
      ? 0.08
      : pose === "shock"
      ? -0.14
      : pose === "run"
      ? 0.18
      : isTalking
      ? Math.sin(frame * 0.18) * 0.03
      : 0;
  const shiverX = pose === "shock" ? Math.sin(frame * 1.4) * 0.025 : 0;

  // Walk cycle only when pose === "walk" or "run"
  const isWalking = pose === "walk" || pose === "run";
  const walkSwing = isWalking ? Math.sin(frame * (pose === "run" ? 0.45 : 0.25)) : 0;

  // Arm poses (with grounded gestures and zero floating props)
  const hasHeldProp = Boolean(prop && prop !== "none" && prop !== "cat" && prop !== "blackboard" && prop !== "fire" && prop !== "factory" && prop !== "rocket" && prop !== "globe" && prop !== "clock");
  const rightArmRotZ = hasHeldProp
    ? -0.45 + (isTalking ? Math.sin(frame * 0.25) * 0.08 : 0)
    : pose === "wave"
    ? 2.2 + Math.sin(frame * 0.4) * 0.35
    : pose === "celebrate"
    ? 2.1 + Math.sin(frame * 0.35) * 0.2
    : pose === "point"
    ? 1.35 + Math.sin(frame * 0.2) * 0.08
    : pose === "shock"
    ? 1.8
    : isTalking
    ? 0.45 + Math.sin(frame * 0.32) * 0.22
    : -0.15;

  const leftArmRotZ =
    pose === "celebrate"
      ? -2.1 - Math.sin(frame * 0.35) * 0.2
      : pose === "shock"
      ? -1.8
      : isTalking
      ? -0.35 - Math.cos(frame * 0.28) * 0.18
      : 0.15;

  const legGeoL = useMemo(
    () => buildLimbGeometry([-0.15, 0.70, 0], [-0.16, 0.35, walkSwing * 0.18], [-0.16, 0.03, walkSwing * 0.25], 0.026),
    [walkSwing]
  );
  const legGeoR = useMemo(
    () => buildLimbGeometry([0.15, 0.70, 0], [0.16, 0.35, -walkSwing * 0.18], [0.16, 0.03, -walkSwing * 0.25], 0.026),
    [walkSwing]
  );
  const armGeoR = useMemo(
    () => buildLimbGeometry([0, 0, 0], [0.20, -0.18, 0.05], [0.34, -0.38, 0.12], 0.024),
    []
  );
  const armGeoL = useMemo(
    () => buildLimbGeometry([0, 0, 0], [-0.20, -0.18, 0.04], [-0.34, -0.38, 0.08], 0.024),
    []
  );

  const headColor = expression === "angry" ? "#7b3fe4" : "#f8f7f2";
  const torsoHeight = palette.build === "elder" ? 1.10 : 1.18;
  const hipY = 0.66;

  // Ground contact shadow opacity fades slightly on shock
  const shadowScale = interpolate(talkSquash, [0.98, 1.02], [1.04, 0.96]);

  return (
    <group position={[position[0] + shiverX, position[1], position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[shadowScale, shadowScale, 1]}>
        <circleGeometry args={[0.48, 24]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.32} />
      </mesh>

      {/* Legs planted on ground y=0 */}
      <group>
        <mesh geometry={legGeoL} castShadow>
          <meshToonMaterial color={palette.pants} gradientMap={gradientMap} />
        </mesh>
        <mesh geometry={legGeoL} scale={[1.38, 1.0, 1.38]}>
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>
        <mesh geometry={legGeoR} castShadow>
          <meshToonMaterial color={palette.pants} gradientMap={gradientMap} />
        </mesh>
        <mesh geometry={legGeoR} scale={[1.38, 1.0, 1.38]}>
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>
        {/* Flat oval feet (YouChangeHistory style) */}
        <ToonSphere
          args={[0.10, 12, 10]}
          position={[-0.16, 0.03, walkSwing * 0.25 + 0.06]}
          scale={[0.85, 0.32, 1.55]}
          color={INK_COLOR}
          outline={0}
        />
        <ToonSphere
          args={[0.10, 12, 10]}
          position={[0.16, 0.03, -walkSwing * 0.25 + 0.06]}
          scale={[0.85, 0.32, 1.55]}
          color={INK_COLOR}
          outline={0}
        />
      </group>

      {/* Upper Body Group (Torso + Arms + Head) */}
      <group position={[0, hipY, 0]} rotation={[leanAngle, 0, 0]} scale={[1 / Math.sqrt(talkSquash), talkSquash, 1 / Math.sqrt(talkSquash)]}>
        {/* Lathe Torso (rotation y=PI so UV center faces +Z) */}
        <mesh geometry={torsoGeo} rotation={[0, Math.PI, 0]} castShadow receiveShadow>
          <meshToonMaterial map={outfitTex} gradientMap={gradientMap} />
        </mesh>
        <mesh geometry={torsoGeo} rotation={[0, Math.PI, 0]} scale={[1.05, 1.02, 1.05]}>
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>

        {/* Right Arm + Parented Held Prop (zero floating props) */}
        <group position={[0.31, torsoHeight * 0.80, 0]} rotation={[0, 0, rightArmRotZ]}>
          <mesh geometry={armGeoR} castShadow>
            <meshToonMaterial color={mainColor} gradientMap={gradientMap} />
          </mesh>
          <mesh geometry={armGeoR} scale={[1.38, 1.05, 1.38]}>
            <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
          </mesh>
          <group position={[0.34, -0.38, 0.12]}>
            <ToonSphere args={[0.062, 12, 10]} color="#f8f7f2" />
            {hasHeldProp && <HeldProp3D prop={prop} />}
          </group>
        </group>

        {/* Left Arm */}
        <group position={[-0.31, torsoHeight * 0.80, 0]} rotation={[0, 0, leftArmRotZ]}>
          <mesh geometry={armGeoL} castShadow>
            <meshToonMaterial color={mainColor} gradientMap={gradientMap} />
          </mesh>
          <mesh geometry={armGeoL} scale={[1.38, 1.05, 1.38]}>
            <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
          </mesh>
          <ToonSphere args={[0.062, 12, 10]} position={[-0.34, -0.38, 0.08]} color="#f8f7f2" />
        </group>

        {/* Head (3D Ellipsoid, NO neck, NO nose, NO ears, NO blush) */}
        <group position={[0, torsoHeight + 0.43, 0]} rotation={[headNod, 0, 0]}>
          <ToonSphere
            args={[0.5, 24, 20]}
            scale={[1.08, 1.0, 0.96]}
            color={headColor}
            outline={0.048}
          />
          {/* Curved 2D Face Decal on front +Z */}
          <mesh rotation={[0, 0, 0]} scale={[1.09, 1.01, 0.97]}>
            <sphereGeometry args={[0.503, 24, 18, 0.22 * Math.PI, 0.56 * Math.PI, 0.2 * Math.PI, 0.6 * Math.PI]} />
            <meshBasicMaterial map={faceTex} transparent />
          </mesh>
          <Headgear3D character={character} hairColor={palette.hair} />
        </group>
      </group>
    </group>
  );
};
