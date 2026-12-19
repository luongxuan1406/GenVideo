import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundType, CameraFraming, LightingMood, PropType, ShotItem } from "../types";
import { Actor3D } from "./Actor3D";
import { GlbToonModel, ToonBox, ToonCylinder, ToonSphere, getCelGradientMap } from "./ToonMesh";

interface WorldTheme {
  sky: string;
  ground: string;
  road: string;
  wall: string;
  roof: string;
  foliage: string;
  isExterior: boolean;
  isNight: boolean;
}

function getWorldTheme(bg: BackgroundType): WorldTheme {
  switch (bg) {
    case "stormy_night":
    case "apocalypse_city":
      return {
        sky: "#0f172a",
        ground: "#334155",
        road: "#1e293b",
        wall: "#475569",
        roof: "#1e293b",
        foliage: "#1e3a2f",
        isExterior: true,
        isNight: true,
      };
    case "tokyo_night":
    case "cyber_matrix":
    case "server_room":
    case "space_cosmos":
      return {
        sky: "#090d1f",
        ground: "#1e293b",
        road: "#0f172a",
        wall: "#312e81",
        roof: "#06b6d4",
        foliage: "#0f766e",
        isExterior: bg !== "server_room",
        isNight: true,
      };
    case "desert_pyramids":
    case "savanna_sunset":
    case "mars_surface":
    case "fishing_pier_sunset":
      return {
        sky: bg === "mars_surface" ? "#7c2d12" : "#fdba74",
        ground: bg === "fishing_pier_sunset" ? "#0369a1" : "#d97706",
        road: bg === "fishing_pier_sunset" ? "#78350f" : "#b45309",
        wall: "#f59e0b",
        roof: "#92400e",
        foliage: "#65a30d",
        isExterior: true,
        isNight: false,
      };
    case "fishing_lake":
      return {
        sky: "#7dd3fc",
        ground: "#0e7490",
        road: "#78350f",
        wall: "#fef3c7",
        roof: "#b45309",
        foliage: "#15803d",
        isExterior: true,
        isNight: false,
      };
    case "snowy_mountain":
      return {
        sky: "#bae6fd",
        ground: "#f1f5f9",
        road: "#cbd5e1",
        wall: "#94a3b8",
        roof: "#475569",
        foliage: "#1e3a8a",
        isExterior: true,
        isNight: false,
      };
    case "japanese_temple":
    case "samurai_castle":
    case "edo_street":
    case "bamboo_grove":
    case "zen_garden":
      return {
        sky: "#fed7aa",
        ground: "#a8a29e",
        road: "#78716c",
        wall: "#f5f5f4",
        roof: "#7f1d1d",
        foliage: "#15803d",
        isExterior: true,
        isNight: false,
      };
    case "dark_studio":
    case "office_desk":
    case "classroom":
    case "library_hall":
    case "cozy_bedroom":
    case "cafe_shop":
    case "science_lab":
    case "courtroom_stage":
      return {
        sky: bg === "dark_studio" ? "#0f172a" : "#e2e8f0",
        ground: bg === "dark_studio" ? "#1e293b" : "#cbd5e1",
        road: bg === "dark_studio" ? "#334155" : "#94a3b8",
        wall: bg === "dark_studio" ? "#1e293b" : "#f8fafc",
        roof: "#78350f",
        foliage: "#16a34a",
        isExterior: false,
        isNight: bg === "dark_studio",
      };
    default:
      return {
        sky: "#93c5fd",
        ground: "#84cc16",
        road: "#a8a29e",
        wall: "#fef3c7",
        roof: "#b91c1c",
        foliage: "#16a34a",
        isExterior: true,
        isNight: false,
      };
  }
}

const CameraRig3D: React.FC<{
  framing?: CameraFraming;
  durationInFrames: number;
  localFrame?: number;
  isPortrait: boolean;
  hasSecondChar: boolean;
  cameraZoom?: number;
}> = ({ framing = "medium", durationInFrames, localFrame, isPortrait, hasSecondChar, cameraZoom = 1.06 }) => {
  const { camera } = useThree();
  const rawFrame = useCurrentFrame();
  const frame = localFrame ?? rawFrame;
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });

  const baseDist = isPortrait ? 5.9 : 4.7;
  let posX = 0;
  let posY = 1.65;
  let posZ = baseDist;
  let lookX = 0;
  let lookY = 1.45;
  let lookZ = 0;

  switch (framing) {
    case "wide":
      posX = interpolate(progress, [0, 1], [-1.1, 1.1]);
      posY = 2.15;
      posZ = baseDist * 1.18;
      lookY = 1.35;
      break;
    case "close_up":
      posX = hasSecondChar ? -0.45 : 0;
      posY = 1.95;
      posZ = interpolate(progress, [0, 1], [baseDist * 0.62, baseDist * 0.48]);
      lookX = hasSecondChar ? -0.55 : 0;
      lookY = 1.95;
      break;
    case "extreme_close_up":
      posX = 0;
      posY = 2.02;
      posZ = interpolate(progress, [0, 1], [baseDist * 0.46, baseDist * 0.36]);
      lookY = 2.02;
      break;
    case "crash_zoom": {
      const snap = spring({ frame, fps, config: { damping: 10, stiffness: 220 } });
      posX = 0;
      posY = interpolate(snap, [0, 1], [1.7, 2.0]);
      posZ = interpolate(snap, [0, 1], [baseDist * 1.15, baseDist * 0.42]);
      lookY = interpolate(snap, [0, 1], [1.45, 2.0]);
      break;
    }
    case "pull_back_reveal":
      posX = interpolate(progress, [0, 1], [0, -0.35]);
      posY = interpolate(progress, [0, 1], [2.0, 2.1]);
      posZ = interpolate(progress, [0, 1], [baseDist * 0.44, baseDist * 1.25]);
      lookY = interpolate(progress, [0, 1], [1.98, 1.4]);
      break;
    case "over_shoulder":
      posX = -1.65;
      posY = 2.15;
      posZ = interpolate(progress, [0, 1], [baseDist * 0.86, baseDist * 0.72]);
      lookX = 0.55;
      lookY = 1.75;
      break;
    case "low_angle":
      posX = interpolate(progress, [0, 1], [-0.4, 0.4]);
      posY = 0.85;
      posZ = baseDist * 0.88;
      lookY = 1.85;
      break;
    case "medium":
    default: {
      const zoomScale = Math.max(0.8, 1 / Math.max(1, cameraZoom));
      posX = interpolate(progress, [0, 1], [-0.35, 0.35]);
      posY = 1.75;
      posZ = baseDist * zoomScale;
      lookY = 1.45;
      break;
    }
  }

  camera.position.set(posX, posY, posZ);
  camera.lookAt(lookX, lookY, lookZ);
  return null;
};

const ScenerySet3D: React.FC<{
  theme: WorldTheme;
  background: BackgroundType;
}> = ({ theme, background }) => {
  const frame = useCurrentFrame();

  const celMap = useMemo(() => getCelGradientMap(), []);

  if (!theme.isExterior) {
    // Interior 3D room set (walls, floor, window/bookshelf props)
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <meshToonMaterial color={theme.ground} gradientMap={celMap} />
        </mesh>
        <ToonBox args={[24, 10, 0.4]} position={[0, 5, -6.5]} color={theme.wall} outline={0} />
        {/* Window frame */}
        <ToonBox args={[4.4, 3.6, 0.25]} position={[0, 3.6, -6.2]} color={theme.isNight ? "#0f172a" : "#bae6fd"} outline={0.02} />
        <ToonBox args={[0.18, 3.6, 0.35]} position={[0, 3.6, -6.1]} color={theme.roof} outline={0} />
        <ToonBox args={[4.4, 0.18, 0.35]} position={[0, 3.6, -6.1]} color={theme.roof} outline={0} />
        {/* Desk / Counter */}
        <ToonBox args={[2.8, 0.9, 1.1]} position={[-2.6, 0.45, -3.5]} color={theme.roof} />
      </group>
    );
  }

  // Exterior 3-Layer Cinema Depth (staggered z = -4 to -18 + receding road + foreground framing)
  const isCity = background === "tokyo_night" || background === "apocalypse_city" || background === "cyber_matrix" || background === "rooftop_city";
  const buildings: Array<{ x: number; z: number; w: number; h: number; d: number }> = [
    { x: -4.2, z: -5.5, w: 2.2, h: isCity ? 6.5 : 2.2, d: 2.2 },
    { x: 4.5, z: -6.2, w: 2.4, h: isCity ? 7.8 : 2.5, d: 2.2 },
    { x: -7.5, z: -10.5, w: 2.8, h: isCity ? 9.5 : 2.6, d: 2.8 },
    { x: 6.8, z: -12.0, w: 2.6, h: isCity ? 8.2 : 2.4, d: 2.6 },
    { x: -2.2, z: -14.5, w: 2.5, h: isCity ? 10.5 : 2.3, d: 2.4 },
    { x: 2.4, z: -16.0, w: 2.8, h: isCity ? 9.0 : 2.5, d: 2.5 },
  ];

  const treeCoords: Array<[number, number, number]> = [
    [-2.8, -4.2, 1.0],
    [3.1, -4.8, 1.1],
    [-5.6, -8.5, 1.25],
    [5.2, -9.2, 1.15],
    [-3.4, -12.5, 1.3],
  ];

  const crowX = interpolate(frame % 180, [0, 180], [-8, 8]);

  return (
    <group>
      {/* Ground plane receiving real 3D shadows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshToonMaterial color={theme.ground} gradientMap={celMap} />
      </mesh>

      {/* Stylized Rounded Toon Clouds in Sky (unlit crisp white, unaffected by fog) */}
      {!theme.isNight && (
        <group position={[0, 6.2, -16]}>
          {[
            [-4.5, 0.2, 0, 1.0],
            [-3.7, 0.55, 0, 0.8],
            [-5.2, 0.1, 0, 0.72],
            [4.2, -0.2, -2, 1.1],
            [4.9, 0.2, -2, 0.82],
            [3.5, -0.3, -2, 0.75],
          ].map(([cx, cy, cz, cr], ci) => (
            <group key={`cloud-${ci}`} position={[cx, cy, cz]}>
              <mesh scale={[1.35, 0.8, 0.75]}>
                <sphereGeometry args={[cr, 14, 12]} />
                <meshBasicMaterial color="#ffffff" fog={false} />
              </mesh>
              <mesh scale={[1.41, 0.86, 0.8]}>
                <sphereGeometry args={[cr, 14, 12]} />
                <meshBasicMaterial color="#1f1a18" side={THREE.BackSide} fog={false} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Distant Mesa / Canyon Cliffs for Desert & Savanna */}
      {(background === "desert_pyramids" || background === "savanna_sunset" || background === "mars_surface") && (
        <group>
          <ToonBox args={[8, 4.2, 3.5]} position={[-9.5, 2.1, -13]} color="#c2410c" />
          <ToonBox args={[9, 5.0, 3.8]} position={[9.8, 2.5, -14.5]} color="#9a3412" />
          <ToonBox args={[12, 3.4, 3.0]} position={[0, 1.7, -21]} color="#b45309" />
          {/* Outlined desert rocks */}
          <ToonSphere args={[0.45, 7, 6]} position={[-2.9, 0.2, -2.5]} scale={[1.4, 0.75, 1.1]} color="#92400e" />
          <ToonSphere args={[0.35, 7, 6]} position={[2.8, 0.16, -3.1]} scale={[1.3, 0.7, 1.0]} color="#78350f" />
        </group>
      )}

      {/* Receding Crossroads / Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -6]} receiveShadow>
        <planeGeometry args={[2.4, 36]} />
        <meshToonMaterial color={theme.road} gradientMap={celMap} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -2.5]} receiveShadow>
        <planeGeometry args={[18, 1.8]} />
        <meshToonMaterial color={theme.road} gradientMap={celMap} />
      </mesh>

      {/* Crossroads wooden signpost */}
      <group position={[-1.9, 0, -2.2]}>
        <ToonCylinder args={[0.07, 0.08, 2.2, 10]} position={[0, 1.1, 0]} color="#78350f" />
        <ToonBox args={[0.95, 0.24, 0.08]} position={[0.25, 1.9, 0]} rotation={[0, 0.2, 0.06]} color="#fde68a" />
        <ToonBox args={[0.85, 0.22, 0.08]} position={[-0.22, 1.55, 0]} rotation={[0, -0.25, -0.05]} color="#fef3c7" />
      </group>

      {/* Staggered Midground & Background Architecture with Door & Window Details */}
      {buildings.map((b, idx) => (
        <group key={`bld-${idx}`} position={[b.x, 0, b.z]}>
          <ToonBox args={[b.w, b.h, b.d]} position={[0, b.h / 2, 0]} color={theme.wall} />
          {/* Door */}
          <ToonBox args={[b.w * 0.24, 0.95, 0.08]} position={[0, 0.48, b.d / 2 + 0.02]} color="#78350f" />
          {/* Windows */}
          <ToonBox
            args={[b.w * 0.22, 0.46, 0.08]}
            position={[-b.w * 0.26, b.h * 0.62, b.d / 2 + 0.02]}
            color={theme.isNight ? "#fef08a" : "#bae6fd"}
          />
          <ToonBox
            args={[b.w * 0.22, 0.46, 0.08]}
            position={[b.w * 0.26, b.h * 0.62, b.d / 2 + 0.02]}
            color={theme.isNight ? "#fef08a" : "#bae6fd"}
          />
          {!isCity && (
            <ToonCylinder
              args={[0.1, b.w * 0.85, 1.15, 4]}
              position={[0, b.h + 0.55, 0]}
              rotation={[0, Math.PI / 4, 0]}
              color={theme.roof}
            />
          )}
        </group>
      ))}

      {/* Stylized 3D Low-Poly Trees */}
      {!isCity &&
        treeCoords.map(([tx, tz, ts], idx) => (
          <group key={`tree-${idx}`} position={[tx, 0, tz]} scale={ts}>
            <ToonCylinder args={[0.14, 0.22, 1.6, 10]} position={[0, 0.8, 0]} color="#78350f" />
            <ToonSphere args={[0.95, 12, 10]} position={[0, 2.1, 0]} color={theme.foliage} />
            <ToonSphere args={[0.68, 12, 10]} position={[0.55, 1.85, 0.2]} color={theme.foliage} />
          </group>
        ))}

      {/* Living World: Background Crowd Villagers + Crow Flock */}
      <Actor3D
        character="elder"
        pose="walk"
        position={[-3.2 + Math.sin(frame * 0.015) * 1.4, 0, -5.8]}
        rotationY={0.4}
        scale={0.85}
      />
      <Actor3D
        character="farmer"
        pose="idle"
        position={[3.4, 0, -7.2]}
        rotationY={-0.6}
        scale={0.85}
      />

      {/* CrowFlock3D gliding across sky */}
      {[0, 1, 2].map((ci) => (
        <group
          key={`crow-${ci}`}
          position={[crowX - ci * 1.1, 4.8 + Math.sin(frame * 0.12 + ci) * 0.25, -10 - ci * 1.4]}
        >
          <ToonBox args={[0.32, 0.08, 0.14]} color="#0f172a" outline={0} />
          <ToonBox
            args={[0.48, 0.04, 0.22]}
            position={[0, 0.04, 0]}
            rotation={[Math.sin(frame * 0.35 + ci) * 0.45, 0, 0]}
            color="#1e293b"
            outline={0}
          />
        </group>
      ))}

      {/* Foreground Framing Layer (z = +3.2..+4.2 for unmistakable 3D parallax) */}
      <group position={[-2.6, 0, 3.4]}>
        <ToonSphere args={[0.75, 10, 10]} position={[0, 0.45, 0]} color={theme.foliage} />
      </group>
      <group position={[2.7, 0, 3.6]}>
        <ToonSphere args={[0.82, 10, 10]} position={[0, 0.4, 0]} color={theme.foliage} />
      </group>
    </group>
  );
};

const SceneGroundedProp3D: React.FC<{ prop?: PropType }> = ({ prop }) => {
  if (!prop || prop === "none") return null;
  if (prop === "blackboard") {
    return (
      <group position={[1.45, 0, -0.6]} rotation={[0, -0.35, 0]}>
        <ToonBox args={[1.4, 1.0, 0.08]} position={[0, 1.25, 0]} color="#14532d" />
        <ToonCylinder args={[0.04, 0.04, 1.4, 8]} position={[-0.5, 0.7, 0]} color="#78350f" />
        <ToonCylinder args={[0.04, 0.04, 1.4, 8]} position={[0.5, 0.7, 0]} color="#78350f" />
      </group>
    );
  }
  if (prop === "clock") {
    return (
      <group position={[1.3, 0, -0.2]} rotation={[0, -0.25, 0]}>
        <ToonBox args={[0.46, 1.7, 0.36]} position={[0, 0.85, 0]} color="#78350f" />
        <ToonCylinder args={[0.2, 0.2, 0.08, 16]} position={[0, 1.42, 0.19]} rotation={[Math.PI / 2, 0, 0]} color="#fefce8" />
      </group>
    );
  }
  if (prop === "fire") {
    return (
      <group position={[1.1, 0, 0.2]}>
        <ToonCylinder args={[0.32, 0.42, 0.16, 10]} position={[0, 0.08, 0]} color="#451a03" />
        <ToonCylinder args={[0.02, 0.28, 0.65, 10]} position={[0, 0.45, 0]} color="#f97316" />
      </group>
    );
  }
  if (prop === "globe") {
    return (
      <group position={[1.25, 0, -0.2]}>
        <ToonCylinder args={[0.16, 0.22, 0.6, 12]} position={[0, 0.3, 0]} color="#78350f" />
        <ToonSphere args={[0.32, 16, 14]} position={[0, 0.9, 0]} color="#0284c7" />
      </group>
    );
  }
  if (prop === "fishing_rod") {
    return (
      <group position={[1.15, 0, -0.1]} rotation={[0.42, -0.3, 0]}>
        <ToonCylinder args={[0.04, 0.045, 0.35, 10]} position={[0, 0.2, 0]} color="#b45309" />
        <ToonCylinder args={[0.015, 0.03, 1.8, 10]} position={[0, 1.15, 0]} color="#1e293b" />
        <ToonSphere args={[0.08, 12, 10]} position={[0, 1.2, 0.65]} color="#ef4444" />
      </group>
    );
  }
  if (prop === "fish") {
    return (
      <group position={[1.2, 0.25, 0.1]}>
        {/* Bucket + Jumping Fish */}
        <ToonCylinder args={[0.24, 0.18, 0.36, 14]} position={[0, -0.05, 0]} color="#94a3b8" />
        <ToonSphere args={[0.18, 14, 12]} position={[0, 0.25, 0]} scale={[1.45, 0.85, 0.55]} color="#0ea5e9" />
        <ToonBox args={[0.14, 0.18, 0.04]} position={[0.26, 0.25, 0]} rotation={[0, 0, 0.78]} color="#f97316" />
      </group>
    );
  }
  return null;
};

function getLightingSetup(mood?: LightingMood) {
  switch (mood) {
    case "warm_golden":
      return {
        ambient: 0.55,
        keyColor: "#ffedd5",
        keyIntensity: 1.85,
        keyPos: [6, 5, 4] as [number, number, number],
        rimColor: "#fb923c",
      };
    case "cool_night":
      return {
        ambient: 0.4,
        keyColor: "#93c5fd",
        keyIntensity: 1.35,
        keyPos: [-5, 7, 5] as [number, number, number],
        rimColor: "#38bdf8",
      };
    case "dramatic_contrast":
      return {
        ambient: 0.32,
        keyColor: "#fef08a",
        keyIntensity: 2.1,
        keyPos: [3, 8, 5] as [number, number, number],
        rimColor: "#ef4444",
      };
    case "neon_cyber":
      return {
        ambient: 0.45,
        keyColor: "#67e8f9",
        keyIntensity: 1.65,
        keyPos: [4, 6, 5] as [number, number, number],
        rimColor: "#e879f9",
      };
    default:
      return {
        ambient: 0.65,
        keyColor: "#ffffff",
        keyIntensity: 1.55,
        keyPos: [5, 8, 6] as [number, number, number],
        rimColor: "#e2e8f0",
      };
  }
}

export const World3D: React.FC<{
  shot: ShotItem;
  isPortrait: boolean;
}> = ({ shot, isPortrait }) => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const theme = useMemo(() => getWorldTheme(shot.background), [shot.background]);
  const light = useMemo(() => getLightingSetup(shot.lightingMood), [shot.lightingMood]);

  const hasSecond = Boolean(shot.secondCharacter && shot.secondCharacter !== "none");
  const baseFraming = shot.cameraFraming ?? shot.storyboard?.cameraFraming;
  const beatFrames = Math.round(fps * 4);
  const useSubcut = shot.durationInFrames > Math.round(fps * 5);
  const beatIdx = useSubcut ? Math.floor(frame / beatFrames) : 0;
  const progression3d: CameraFraming[] = [
    "wide",
    "medium",
    "close_up",
    hasSecond ? "over_shoulder" : "low_angle",
    "extreme_close_up",
  ];
  const activeFraming: CameraFraming | undefined =
    useSubcut && beatIdx > 0
      ? progression3d[((baseFraming ? progression3d.indexOf(baseFraming) : -1) >= 0 ? progression3d.indexOf(baseFraming!) + beatIdx : beatIdx) % progression3d.length]
      : baseFraming;
  const activeCamDuration = useSubcut
    ? Math.min(beatFrames, shot.durationInFrames - beatIdx * beatFrames)
    : shot.durationInFrames;
  const extras = Array.isArray(shot.extraCharacters) ? shot.extraCharacters.slice(0, 2) : [];
  const interaction = shot.interaction ?? "none";

  const half = Math.max(15, Math.floor(shot.durationInFrames / 2));
  const talk1 =
    interaction === "none"
      ? Boolean(shot.narration?.trim())
      : interaction === "argue" || interaction === "celebrate"
      ? true
      : frame < half;
  const talk2 =
    hasSecond &&
    (interaction === "argue" || interaction === "celebrate" || frame >= half);

  const primaryX = hasSecond ? -0.95 : 0;
  const primaryRotY = hasSecond ? 0.42 : 0.08;

  const activeLocalFrame = useSubcut ? frame - beatIdx * beatFrames : frame;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{ fov: isPortrait ? 48 : 42, near: 0.1, far: 100 }}
      style={{ backgroundColor: theme.sky }}
    >
      <color attach="background" args={[theme.sky]} />
      <fog attach="fog" args={[theme.sky, 11, 28]} />

      <ambientLight intensity={light.ambient} />
      <directionalLight
        position={light.keyPos}
        intensity={light.keyIntensity}
        color={light.keyColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 4, -5]} intensity={0.75} color={light.rimColor} />

      <CameraRig3D
        framing={activeFraming}
        durationInFrames={activeCamDuration}
        localFrame={activeLocalFrame}
        isPortrait={isPortrait}
        hasSecondChar={hasSecond}
        cameraZoom={shot.cameraZoom}
      />

      {shot.customGlbScene ? (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
            <planeGeometry args={[60, 60]} />
            <meshToonMaterial color={theme.ground} gradientMap={getCelGradientMap()} />
          </mesh>
          <GlbToonModel src={shot.customGlbScene} position={[0, 0, -2]} scale={1} />
        </group>
      ) : (
        <ScenerySet3D theme={theme} background={shot.background} />
      )}
      {shot.customGlbProp ? (
        <GlbToonModel src={shot.customGlbProp} position={[1.25, 0, -0.2]} scale={1} />
      ) : (
        <SceneGroundedProp3D prop={shot.prop} />
      )}

      {/* Primary 3D Toon Actor */}
      <Actor3D
        character={shot.character ?? "samurai"}
        pose={shot.pose}
        expression={shot.expression}
        prop={shot.prop}
        accentColor={shot.accentColor}
        position={[primaryX, 0, 0]}
        rotationY={primaryRotY}
        isTalking={talk1}
      />

      {/* Second 3D Toon Actor */}
      {hasSecond && (
        <Actor3D
          character={shot.secondCharacter as Exclude<typeof shot.secondCharacter, "none">}
          pose={shot.secondPose ?? "idle"}
          expression={shot.secondExpression ?? "neutral"}
          accentColor={shot.accentColor}
          position={[0.95, 0, 0.15]}
          rotationY={-0.46}
          isTalking={talk2}
        />
      )}

      {/* Extra 3D Crowd / Group Actors */}
      {extras.map((ex, idx) => (
        <Actor3D
          key={`ex3d-${idx}`}
          character={ex.character}
          pose={ex.pose ?? "idle"}
          expression={ex.expression ?? "neutral"}
          position={[idx === 0 ? -1.8 : 1.85, 0, -1.2]}
          rotationY={idx === 0 ? 0.35 : -0.35}
          scale={0.92}
        />
      ))}
    </ThreeCanvas>
  );
};
