import React, { useEffect, useRef, useState } from "react";
import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { AbsoluteFill, continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type {
  BackgroundType,
  CameraFraming,
  CharacterType,
  ExpressionType,
  LightingMood,
  PoseType,
  ShotItem,
} from "../types";
import type {
  CameraAngle,
  CameraMove,
  Character,
  CharacterStyle,
  CustomBackground,
  Emotion,
  MouthShape,
  Pose,
  ShotSize,
  TimeOfDay,
} from "./shared/schemas";
import { hashStringToSeed } from "./shared/prng";
import { buildCharacterView, updateCharacterView, type CharacterRigView } from "./character/rig";
import { ThreeStageRenderer } from "./scene/threeStageRenderer";

/**
 * Map every GenVideo BackgroundType onto the ACTUAL 18 built-in 3D scenes
 * + natureThemes ('ocean', 'forest', 'meadow-wind') + custom 3D plates in threeScenes.ts
 */
function mapBackgroundToVtp(
  bg: BackgroundType,
  mood?: LightingMood
): { backgroundId: string; customBg?: CustomBackground; timeOfDay: TimeOfDay } {
  const timeOfDay: TimeOfDay =
    mood === "cool_night" ||
    mood === "neon_cyber" ||
    bg === "stormy_night" ||
    bg === "tokyo_night" ||
    bg === "dark_studio" ||
    bg === "space_cosmos" ||
    bg === "cyber_matrix"
      ? "night"
      : mood === "warm_golden" || mood === "misty_dawn" || bg === "savanna_sunset" || bg === "desert_pyramids"
      ? "sunset"
      : "day";

  const map: Record<BackgroundType, { id: string; custom?: CustomBackground }> = {
    dark_studio: { id: "studio-board" },
    office_desk: { id: "office" },
    stairs: { id: "apartment" },
    classroom: { id: "studio-board" },
    prehistoric_cave: {
      id: "forest",
      custom: {
        id: "forest",
        label: "Rừng đá tiền sử",
        style: "nature",
        skyTop: "#451a03",
        skyBottom: "#78350f",
        wall: "#57534e",
        floor: "#78716c",
        accent: "#f97316",
        timeOfDay: "sunset",
      },
    },
    forest: { id: "forest" },
    blueprint: { id: "inventor-workshop" },
    japanese_temple: { id: "pho-co" },
    samurai_castle: { id: "palace-hall" },
    bamboo_grove: { id: "forest" },
    edo_street: { id: "pho-co" },
    zen_garden: { id: "nha-cap-4" },
    ancient_ruins: { id: "pho-co" },
    desert_pyramids: {
      id: "canh-dong-lua",
      custom: {
        id: "sa-mac",
        label: "Sa mạc hoàng hôn",
        style: "outdoor",
        skyTop: "#7c2d12",
        skyBottom: "#fb923c",
        wall: "#d97706",
        floor: "#f59e0b",
        accent: "#fde047",
        timeOfDay: "sunset",
      },
    },
    snowy_mountain: {
      id: "forest",
      custom: {
        id: "nui-tuyet",
        label: "Núi tuyết",
        style: "outdoor",
        skyTop: "#1e3a8a",
        skyBottom: "#bae6fd",
        wall: "#cbd5e1",
        floor: "#f1f5f9",
        accent: "#38bdf8",
        timeOfDay: "day",
      },
    },
    volcano: {
      id: "cong-truong",
      custom: {
        id: "nui-lua",
        label: "Núi lửa",
        style: "outdoor",
        skyTop: "#450a0a",
        skyBottom: "#dc2626",
        wall: "#292524",
        floor: "#44403c",
        accent: "#f97316",
        timeOfDay: "sunset",
      },
    },
    ocean_beach: { id: "ocean-beach" },
    deep_underwater: { id: "ocean-beach" },
    stormy_night: { id: "street" },
    savanna_sunset: { id: "canh-dong-lua" },
    apocalypse_city: { id: "cong-truong" },
    tokyo_night: { id: "street" },
    cafe_shop: { id: "cafe" },
    subway_station: { id: "street" },
    rooftop_city: { id: "apartment" },
    cozy_bedroom: { id: "bedroom" },
    library_hall: { id: "living-room" },
    supermarket: { id: "market" },
    science_lab: { id: "inventor-workshop" },
    space_cosmos: {
      id: "vu-tru",
      custom: {
        id: "vu-tru",
        label: "Vũ trụ",
        style: "space",
        skyTop: "#020617",
        skyBottom: "#1e1b4b",
        wall: "#0f172a",
        floor: "#1e293b",
        accent: "#38bdf8",
        timeOfDay: "night",
      },
    },
    mars_surface: {
      id: "sao-hoa",
      custom: {
        id: "sao-hoa",
        label: "Sao Hỏa",
        style: "space",
        skyTop: "#450a0a",
        skyBottom: "#9a3412",
        wall: "#7c2d12",
        floor: "#c2410c",
        accent: "#fdba74",
        timeOfDay: "sunset",
      },
    },
    cyber_matrix: {
      id: "cyber",
      custom: {
        id: "cyber",
        label: "Không gian số",
        style: "tech",
        skyTop: "#020617",
        skyBottom: "#0e7490",
        wall: "#0f172a",
        floor: "#164e63",
        accent: "#22d3ee",
        timeOfDay: "night",
      },
    },
    server_room: { id: "inventor-workshop" },
    factory_floor: { id: "cong-truong" },
    courtroom_stage: { id: "palace-hall" },
    fishing_lake: {
      id: "ho-cau-ca",
      custom: {
        id: "ho-cau-ca",
        label: "Hồ câu cá",
        style: "nature",
        skyTop: "#7dd3fc",
        skyBottom: "#fef3c7",
        wall: "#15803d",
        floor: "#0e7490",
        accent: "#ef4444",
        timeOfDay: "day",
      },
    },
    fishing_pier_sunset: {
      id: "cau-cang-hoang-hon",
      custom: {
        id: "cau-cang-hoang-hon",
        label: "Cầu cảng hoàng hôn",
        style: "nature",
        skyTop: "#7c2d12",
        skyBottom: "#fdba74",
        wall: "#431407",
        floor: "#1e3a5f",
        accent: "#fbbf24",
        timeOfDay: "sunset",
      },
    },
    hospital_room: {
      id: "hospital-room",
      custom: {
        id: "hospital-room",
        label: "Phòng bệnh",
        style: "room",
        skyTop: "#e0f2fe",
        skyBottom: "#bae6fd",
        wall: "#f0f9ff",
        floor: "#cbd5e1",
        accent: "#ef4444",
        timeOfDay: "day",
      },
    },
    human_body_inside: {
      id: "human-body",
      custom: {
        id: "human-body",
        label: "Bên trong cơ thể",
        style: "tech",
        skyTop: "#450a0a",
        skyBottom: "#1e1b4b",
        wall: "#7f1d1d",
        floor: "#4c0519",
        accent: "#fb7185",
        timeOfDay: "night",
      },
    },
    museum_hall: { id: "palace-hall" },
    medieval_village: { id: "street" },
    desert_canyon: {
      id: "desert-canyon",
      custom: {
        id: "desert-canyon",
        label: "Hẻm núi sa mạc",
        style: "nature",
        skyTop: "#f97316",
        skyBottom: "#fef08a",
        wall: "#b45309",
        floor: "#7c2d12",
        accent: "#fde047",
        timeOfDay: "sunset",
      },
    },
    thunder_peaks: {
      id: "thunder-peaks",
      custom: {
        id: "thunder-peaks",
        label: "Đỉnh núi bão sét",
        style: "nature",
        skyTop: "#0f172a",
        skyBottom: "#334155",
        wall: "#1e293b",
        floor: "#020617",
        accent: "#facc15",
        timeOfDay: "night",
      },
    },
  };

  const entry = map[bg] ?? { id: "street" };
  return { backgroundId: entry.id, customBg: entry.custom, timeOfDay };
}

function mapCharacterToVtp(
  ch: CharacterType,
  rigStyle: CharacterStyle,
  accentColor?: string
): Character {
  const base: Character = {
    id: ch.replace(/_/g, "-"),
    name: ch,
    seed: hashStringToSeed(ch),
    rigStyle,
    stickerOutline: true,
    gender: ch === "girl_kimono" || ch === "queen" ? "female" : "male",
    ageGroup: ch === "elder" || ch === "wizard" ? "senior" : ch === "student" ? "young" : "adult",
    voiceId: "auto",
    parts: {
      hairStyle: "short-neat",
      facialHair: "none",
      accessory: "none",
      topStyle: "t-shirt",
      bottomStyle: "long-pants",
      footwearStyle: "sneakers",
    },
    palette: {
      skin: "#fde2c8",
      hair: "#1e293b",
      shirt: accentColor && accentColor !== "#243354" ? accentColor : "#2563eb",
      pants: "#1e293b",
      shoes: "#0f172a",
      accent: "#facc15",
    },
    proportions: { heightScale: 1, headScale: 1, shoulderScale: 1 },
  };

  switch (ch) {
    case "samurai":
      base.parts = { hairStyle: "bun", facialHair: "none", accessory: "none", topStyle: "ao-dai", bottomStyle: "long-pants", footwearStyle: "sandals" };
      base.palette = { ...base.palette, shirt: "#263554", pants: "#334155", accent: "#e2e8f0" };
      break;
    case "modern_boy":
      base.parts = { hairStyle: "spiky", facialHair: "none", accessory: "headset", topStyle: "jacket", bottomStyle: "long-pants", footwearStyle: "sneakers" };
      base.palette = { ...base.palette, shirt: accentColor && accentColor !== "#243354" ? accentColor : "#0284c7", pants: "#1e293b" };
      break;
    case "girl_kimono":
      base.parts = { hairStyle: "pigtails", facialHair: "none", accessory: "none", topStyle: "ao-dai", bottomStyle: "long-skirt", footwearStyle: "sandals" };
      base.palette = { ...base.palette, shirt: "#be123c", pants: "#881337", accent: "#facc15" };
      break;
    case "merchant":
      base.parts = { hairStyle: "short-neat", facialHair: "mustache", accessory: "tie", topStyle: "dress-shirt", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#334155", pants: "#1e293b", accent: "#ef4444" };
      break;
    case "scientist":
      base.parts = { hairStyle: "curly", facialHair: "goatee", accessory: "glasses", topStyle: "lab-coat", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, hair: "#64748b", shirt: "#f8fafc", pants: "#334155", accent: "#0284c7" };
      break;
    case "ninja":
      base.parts = { hairStyle: "short-neat", facialHair: "none", accessory: "red-scarf", topStyle: "jacket", bottomStyle: "long-pants", footwearStyle: "sandals" };
      base.palette = { ...base.palette, shirt: "#18181b", pants: "#09090b", accent: "#dc2626" };
      break;
    case "elder":
      base.parts = { hairStyle: "receding", facialHair: "long-beard", accessory: "glasses", topStyle: "ao-ba-ba", bottomStyle: "long-pants", footwearStyle: "dep-to-ong" };
      base.palette = { ...base.palette, hair: "#e2e8f0", shirt: "#78350f", pants: "#451a03" };
      break;
    case "caveman":
      base.parts = { hairStyle: "curly", facialHair: "full-beard", accessory: "none", topStyle: "tank-top", bottomStyle: "shorts", footwearStyle: "barefoot" };
      base.palette = { ...base.palette, hair: "#451a03", shirt: "#d97706", pants: "#92400e" };
      break;
    case "king":
      base.parts = { hairStyle: "short-neat", facialHair: "full-beard", accessory: "crown", topStyle: "royal-cape", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#991b1b", accent: "#facc15" };
      break;
    case "queen":
      base.parts = { hairStyle: "long-straight", facialHair: "none", accessory: "crown", topStyle: "royal-cape", bottomStyle: "long-skirt", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, hair: "#78350f", shirt: "#7e22ce", accent: "#facc15" };
      break;
    case "soldier":
      base.parts = { hairStyle: "short-neat", facialHair: "stubble", accessory: "bearskin-hat", topStyle: "royal-guard", bottomStyle: "cargo-shorts", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#4d7c0f", pants: "#365314" };
      break;
    case "astronaut":
      base.parts = { hairStyle: "short-neat", facialHair: "none", accessory: "goggles", topStyle: "jacket", bottomStyle: "long-pants", footwearStyle: "sneakers" };
      base.palette = { ...base.palette, shirt: "#f1f5f9", pants: "#cbd5e1", accent: "#0284c7" };
      break;
    case "doctor":
      base.parts = { hairStyle: "short-neat", facialHair: "none", accessory: "glasses", topStyle: "lab-coat", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#ffffff", accent: "#0d9488" };
      break;
    case "police":
      base.parts = { hairStyle: "short-neat", facialHair: "none", accessory: "cap", topStyle: "dress-shirt", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#1e3a8a", pants: "#0f172a", accent: "#facc15" };
      break;
    case "chef":
      base.parts = { hairStyle: "short-neat", facialHair: "mustache", accessory: "scarf", topStyle: "polo", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#ffffff", accent: "#ef4444" };
      break;
    case "student":
      base.parts = { hairStyle: "bob", facialHair: "none", accessory: "tie", topStyle: "dress-shirt", bottomStyle: "long-pants", footwearStyle: "sneakers" };
      base.palette = { ...base.palette, shirt: "#1e293b", accent: "#dc2626" };
      break;
    case "farmer":
      base.parts = { hairStyle: "short-neat", facialHair: "stubble", accessory: "non-la", topStyle: "ao-ba-ba", bottomStyle: "cargo-shorts", footwearStyle: "dep-to-ong" };
      base.palette = { ...base.palette, shirt: "#0369a1", pants: "#0c4a6e" };
      break;
    case "pirate":
      base.parts = { hairStyle: "curly", facialHair: "full-beard", accessory: "bucket-hat", topStyle: "jacket", bottomStyle: "long-pants", footwearStyle: "leather-shoes" };
      base.palette = { ...base.palette, shirt: "#b91c1c", accent: "#facc15" };
      break;
    case "robot":
      base.parts = { hairStyle: "bald-cap", facialHair: "none", accessory: "spark-hair", topStyle: "inventor-vest", bottomStyle: "long-pants", footwearStyle: "sneakers" };
      base.palette = { ...base.palette, skin: "#cbd5e1", shirt: "#64748b", accent: "#38bdf8" };
      break;
    case "wizard":
      base.parts = { hairStyle: "long-straight", facialHair: "long-beard", accessory: "top-hat", topStyle: "royal-cape", bottomStyle: "long-pants", footwearStyle: "sandals" };
      base.palette = { ...base.palette, hair: "#cbd5e1", shirt: "#4c1d95", accent: "#facc15" };
      break;
  }
  return base;
}

function mapPose(pose?: PoseType, frame = 0): Pose {
  switch (pose) {
    case "walk":
    case "run":
      return Math.floor(frame / 7) % 2 === 0 ? "walk-1" : "walk-2";
    case "point":
    case "salute":
      return "point";
    case "shrug":
      return "shrug";
    case "think":
    case "reading":
      return "think";
    case "wave":
    case "celebrate":
      return Math.floor(frame / 18) % 2 === 0 ? "talk" : "point";
    case "shock":
      return "shrug";
    default:
      return "idle";
  }
}

function mapEmotion(exp?: ExpressionType): Emotion {
  switch (exp) {
    case "happy":
    case "laugh":
    case "smug":
      return "happy";
    case "sad":
    case "cry":
      return "sad";
    case "sweat":
      return "worried";
    case "shocked":
      return "surprised";
    case "angry":
      return "angry";
    case "thinking":
      return "thinking";
    default:
      return "neutral";
  }
}

function mapCamera(framing?: CameraFraming): {
  shotSize: ShotSize;
  cameraAngle: CameraAngle;
  cameraMove: CameraMove;
} {
  switch (framing) {
    case "wide":
      return { shotSize: "wide", cameraAngle: "eye-level", cameraMove: "drift" };
    case "close_up":
      return { shotSize: "close-up", cameraAngle: "eye-level", cameraMove: "push-in" };
    case "extreme_close_up":
    case "crash_zoom":
      return { shotSize: "close-up", cameraAngle: "eye-level", cameraMove: "zoom-in" };
    case "pull_back_reveal":
      return { shotSize: "wide", cameraAngle: "eye-level", cameraMove: "pull-out" };
    case "low_angle":
      return { shotSize: "medium", cameraAngle: "low-angle", cameraMove: "push-in" };
    case "over_shoulder":
      return { shotSize: "medium", cameraAngle: "eye-level", cameraMove: "pan-left" };
    default:
      return { shotSize: "medium", cameraAngle: "eye-level", cameraMove: "drift" };
  }
}

export const VideoToolStage: React.FC<{
  shot: ShotItem;
  isPortrait: boolean;
}> = ({ shot, isPortrait }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const threeRef = useRef<ThreeStageRenderer | null>(null);
  const bgSpriteRef = useRef<Sprite | null>(null);
  const fgSpriteRef = useRef<Sprite | null>(null);
  const charsLayerRef = useRef<Container | null>(null);
  const rigsRef = useRef<CharacterRigView[]>([]);
  const [ready, setReady] = useState(false);

  const [initHandle] = useState(() => delayRender("Khởi tạo sân khấu VideoToolPublic 3D + PixiJS"));
  const releasedRef = useRef(false);

  // Full crisp resolution for PixiJS character outlines & faces; ThreeStageRenderer caps WebGL safely internally
  const renderW = isPortrait ? 1080 : 1920;
  const renderH = isPortrait ? 1920 : 1080;

  const rigStyle: CharacterStyle =
    shot.visualStyle === "chibi_cutout" ? "chibi" : "classic";

  const hasSecond = Boolean(shot.secondCharacter && shot.secondCharacter !== "none");
  const extras = Array.isArray(shot.extraCharacters) ? shot.extraCharacters.slice(0, 2) : [];

  useEffect(() => {
    let alive = true;
    const app = new Application();
    app
      .init({
        width: renderW,
        height: renderH,
        backgroundColor: 0x020617,
        antialias: true,
        autoStart: false,
        preserveDrawingBuffer: true,
      })
      .then(() => {
        if (!alive) {
          app.destroy(true);
          return;
        }
        app.ticker.stop();
        const bgSprite = new Sprite(Texture.EMPTY);
        const charsLayer = new Container();
        const fgSprite = new Sprite(Texture.EMPTY);
        app.stage.addChild(bgSprite, charsLayer, fgSprite);

        app.canvas.style.width = "100%";
        app.canvas.style.height = "100%";
        app.canvas.style.display = "block";
        if (hostRef.current) {
          hostRef.current.innerHTML = "";
          hostRef.current.appendChild(app.canvas);
        }

        appRef.current = app;
        const tsRenderer = new ThreeStageRenderer();
        tsRenderer.init(isPortrait ? 540 : 960, isPortrait ? 960 : 540);
        threeRef.current = tsRenderer;
        bgSpriteRef.current = bgSprite;
        charsLayerRef.current = charsLayer;
        fgSpriteRef.current = fgSprite;
        setReady(true);
        if (!releasedRef.current) {
          releasedRef.current = true;
          continueRender(initHandle);
        }
      })
      .catch(() => {
        if (!releasedRef.current) {
          releasedRef.current = true;
          continueRender(initHandle);
        }
      });

    return () => {
      alive = false;
      appRef.current = null;
      try {
        threeRef.current?.destroy();
      } catch {
        // ignore cleanup
      }
      threeRef.current = null;
      try {
        app.destroy(true);
      } catch {
        // ignore cleanup
      }
      if (!releasedRef.current) {
        releasedRef.current = true;
        continueRender(initHandle);
      }
    };
  }, [renderW, renderH, isPortrait, initHandle]);

  useEffect(() => {
    if (!ready || !charsLayerRef.current) return;
    const layer = charsLayerRef.current;
    layer.removeChildren();
    const rigs: CharacterRigView[] = [];

    const ch1 = mapCharacterToVtp(shot.character ?? "samurai", rigStyle, shot.accentColor);
    rigs.push(buildCharacterView(ch1));

    if (hasSecond) {
      const secChar =
        shot.secondCharacter && shot.secondCharacter !== "none"
          ? shot.secondCharacter
          : "modern_boy";
      const ch2 = mapCharacterToVtp(secChar, rigStyle, shot.accentColor);
      rigs.push(buildCharacterView(ch2));
    }
    for (const ex of extras) {
      const chEx = mapCharacterToVtp(ex.character ?? "modern_boy", rigStyle, shot.accentColor);
      rigs.push(buildCharacterView(chEx));
    }

    for (const r of rigs) {
      const shadow = new Graphics()
        .ellipse(0, 0, 76, 18)
        .fill({ color: 0x0f172a, alpha: 0.34 });
      r.root.addChildAt(shadow, 0);
      layer.addChild(r.root);
    }
    rigsRef.current = rigs;
  }, [
    ready,
    shot.id,
    shot.character,
    shot.secondCharacter,
    shot.accentColor,
    rigStyle,
    hasSecond,
    extras.length,
  ]);

  useEffect(() => {
    if (!ready || !appRef.current || !threeRef.current || !bgSpriteRef.current || !fgSpriteRef.current) return;
    const app = appRef.current;
    const bgInfo = mapBackgroundToVtp(shot.background, shot.lightingMood);
    const camInfo = mapCamera(shot.cameraFraming ?? shot.storyboard?.cameraFraming);
    const shotProgress = Math.min(1, Math.max(0, frame / Math.max(1, shot.durationInFrames)));
    const timeMs = (frame / Math.max(1, fps)) * 1000;

    const threeOut = threeRef.current.renderStage({
      backgroundId: bgInfo.backgroundId,
      customBackground: bgInfo.customBg,
      timeOfDay: bgInfo.timeOfDay,
      cameraAngle: camInfo.cameraAngle,
      shotSize: camInfo.shotSize,
      cameraMove: camInfo.cameraMove,
      shotProgress,
      shotLocalTimeMs: timeMs,
      timeMs,
      seed: hashStringToSeed(shot.id || "SH001"),
      shotId: shot.id || "SH001",
      focusXNorm: hasSecond ? 0.44 : 0.5,
      includeForegroundDesk: shot.background === "office_desk" || shot.background === "science_lab",
    });

    if (threeOut) {
      const bgTex = Texture.from({ resource: threeOut.bgCanvas, alphaMode: "premultiplied-alpha" });
      bgTex.source.update();
      bgSpriteRef.current.texture = bgTex;
      bgSpriteRef.current.width = renderW;
      bgSpriteRef.current.height = renderH;

      if (threeOut.fgCanvas) {
        const fgTex = Texture.from({ resource: threeOut.fgCanvas, alphaMode: "premultiplied-alpha" });
        fgTex.source.update();
        fgSpriteRef.current.texture = fgTex;
        fgSpriteRef.current.width = renderW;
        fgSpriteRef.current.height = renderH;
        fgSpriteRef.current.visible = true;
      } else {
        fgSpriteRef.current.visible = false;
      }
    }

    const rigs = rigsRef.current;
    const interaction = shot.interaction ?? "none";
    const enter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
    const poseBlend = Math.min(1, frame / 10);

    // Keep characters grounded in lower-middle third so top sky & bottom captions never collide with faces
    const baseY = renderH * (camInfo.shotSize === "close-up" ? 0.85 : 0.78);
    const baseScale =
      (isPortrait ? 1.25 : 0.96) *
      (camInfo.shotSize === "close-up" ? 1.32 : camInfo.shotSize === "wide" ? 0.84 : 1.0);
    const mouthBeat: MouthShape[] = ["closed", "small", "medium", "wide", "round"];
    const activeMouth = mouthBeat[Math.floor(frame / 4) % mouthBeat.length];
    const isTalking = Boolean(shot.narration?.trim());

    // Expressive root choreography (walk/chase travel, argue step-in, shock recoil, celebrate bounce)
    const isMoving = shot.pose === "walk" || shot.pose === "run" || interaction === "chase";
    const walkTravelX = isMoving
      ? interpolate(shotProgress, [0, 1], [-renderW * 0.14, renderW * 0.14])
      : 0;
    const stepIn = interaction === "argue" || interaction === "handover"
      ? interpolate(enter, [0, 1], [0, renderW * 0.045])
      : 0;
    const enterSlide = interpolate(enter, [0, 1], [-renderW * 0.05, 0]);
    const walkBlend = isMoving ? (Math.sin(frame * 0.28) + 1) * 0.5 : undefined;

    if (rigs[0]) {
      const x1 =
        renderW * (hasSecond ? 0.34 : 0.5) +
        walkTravelX +
        stepIn +
        (hasSecond ? enterSlide : 0);
      const yBob =
        shot.pose === "celebrate"
          ? -Math.abs(Math.sin(frame * 0.28)) * 18
          : shot.pose === "shock"
          ? -Math.abs(Math.sin(frame * 0.5)) * 10
          : 0;
      rigs[0].root.x = x1;
      rigs[0].root.y = baseY + yBob;
      rigs[0].root.scale.set(baseScale, baseScale);
      const talk1 =
        interaction === "none"
          ? isTalking
          : interaction === "argue" || interaction === "celebrate"
          ? true
          : shotProgress < 0.52;
      updateCharacterView(rigs[0], {
        pose: mapPose(shot.pose, frame),
        prevPose: "idle",
        poseBlend,
        emotion: mapEmotion(shot.expression),
        mouthShape: talk1 ? activeMouth : "closed",
        timeMs,
        isSpeaking: talk1,
        isListening: hasSecond && !talk1,
        facing: isMoving ? "right" : hasSecond ? "right" : "right",
        walkBlend,
      });
    }

    if (hasSecond && rigs[1]) {
      const x2 = renderW * 0.68 + (interaction === "chase" ? walkTravelX : -stepIn - enterSlide);
      rigs[1].root.x = x2;
      rigs[1].root.y = baseY;
      rigs[1].root.scale.set(baseScale, baseScale);
      const talk2 =
        interaction === "argue" || interaction === "celebrate" || shotProgress >= 0.48;
      updateCharacterView(rigs[1], {
        pose: mapPose(shot.secondPose, frame),
        prevPose: "idle",
        poseBlend,
        emotion: mapEmotion(shot.secondExpression),
        mouthShape: talk2 ? activeMouth : "closed",
        timeMs,
        isSpeaking: talk2,
        isListening: !talk2,
        facing: interaction === "chase" ? "right" : "left",
        walkBlend: interaction === "chase" ? walkBlend : undefined,
      });
    }

    for (let i = 0; i < extras.length; i++) {
      const r = rigs[(hasSecond ? 2 : 1) + i];
      if (!r) continue;
      r.root.x = renderW * (i === 0 ? 0.16 : 0.84);
      r.root.y = baseY - renderH * 0.04;
      r.root.scale.set(baseScale * 0.82, baseScale * 0.82);
      updateCharacterView(r, {
        pose: mapPose(extras[i].pose, frame),
        prevPose: "idle",
        poseBlend,
        emotion: mapEmotion(extras[i].expression),
        mouthShape: "closed",
        timeMs,
        isSpeaking: false,
        isListening: true,
        facing: i === 1 ? "left" : "right",
      });
    }

    app.render();
  }, [ready, frame, fps, renderW, renderH, shot, isPortrait, hasSecond, extras]);

  return (
    <AbsoluteFill>
      <div
        ref={hostRef}
        style={{
          width,
          height,
          overflow: "hidden",
        }}
      />
    </AbsoluteFill>
  );
};
