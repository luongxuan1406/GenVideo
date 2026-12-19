export type PoseType =
  | "idle"
  | "wave"
  | "walk"
  | "run"
  | "jump"
  | "fall"
  | "shock"
  | "think"
  | "point"
  | "shrug"
  | "salute"
  | "reading"
  | "rewind"
  | "celebrate"
  | "facepalm"
  | "flex"
  | "hold_up"
  | "sneak";

export type ExpressionType =
  | "neutral"
  | "happy"
  | "laugh"
  | "shocked"
  | "sad"
  | "cry"
  | "angry"
  | "smug"
  | "sweat"
  | "thinking"
  | "terrified"
  | "excited"
  | "confused";

export type BackgroundType =
  | "dark_studio"
  | "office_desk"
  | "stairs"
  | "classroom"
  | "prehistoric_cave"
  | "forest"
  | "blueprint"
  | "japanese_temple"
  | "samurai_castle"
  | "bamboo_grove"
  | "edo_street"
  | "zen_garden"
  | "ancient_ruins"
  | "desert_pyramids"
  | "snowy_mountain"
  | "volcano"
  | "ocean_beach"
  | "deep_underwater"
  | "stormy_night"
  | "savanna_sunset"
  | "apocalypse_city"
  | "tokyo_night"
  | "cafe_shop"
  | "subway_station"
  | "rooftop_city"
  | "cozy_bedroom"
  | "library_hall"
  | "supermarket"
  | "science_lab"
  | "space_cosmos"
  | "mars_surface"
  | "cyber_matrix"
  | "server_room"
  | "factory_floor"
  | "courtroom_stage"
  | "fishing_lake"
  | "fishing_pier_sunset"
  | "hospital_room"
  | "human_body_inside"
  | "museum_hall"
  | "medieval_village"
  | "desert_canyon"
  | "thunder_peaks";

export type PropType =
  | "none"
  | "coffee_cup"
  | "cat"
  | "blackboard"
  | "fire"
  | "spear"
  | "clock"
  | "lightbulb"
  | "coins"
  | "chart_up"
  | "chart_down"
  | "scroll"
  | "katana"
  | "factory"
  | "rocket"
  | "megaphone"
  | "laptop"
  | "magnifying_glass"
  | "globe"
  | "trophy"
  | "fishing_rod"
  | "fish"
  | "brain"
  | "heart"
  | "dna_helix"
  | "microscope"
  | "lightning_bolt"
  | "shield";

export type CharacterType =
  | "samurai"
  | "modern_boy"
  | "girl_kimono"
  | "merchant"
  | "scientist"
  | "ninja"
  | "elder"
  | "caveman"
  | "king"
  | "queen"
  | "soldier"
  | "astronaut"
  | "doctor"
  | "police"
  | "chef"
  | "student"
  | "farmer"
  | "pirate"
  | "robot"
  | "wizard";

export type ActionType =
  | "none"
  | "jump_onto_boat"
  | "sail_map"
  | "walk_across"
  | "run_away"
  | "climb_up"
  | "drive_car"
  | "swim_ocean"
  | "parachute_drop"
  | "rocket_launch"
  | "fly_plane"
  | "teleport"
  | "float_space"
  | "push_heavy";

export type CameraFraming =
  | "wide"
  | "medium"
  | "close_up"
  | "extreme_close_up"
  | "crash_zoom"
  | "pull_back_reveal"
  | "over_shoulder"
  | "low_angle";

export type HookStyle =
  | "none"
  | "curiosity_whisper"
  | "story_cold_open"
  | "spotlight_mystery"
  | "split_contrast"
  | "mystery_silhouette"
  | "evidence_board"
  | "stat_counter_hook"
  | "crash_zoom_hook"
  | "glitch_shock";

export type LightingMood =
  | "neutral"
  | "warm_golden"
  | "cool_night"
  | "dramatic_contrast"
  | "soft_pastel"
  | "neon_cyber"
  | "misty_dawn";

export type AtmosphereOverride =
  | "auto"
  | "none"
  | "warm_dust"
  | "rain"
  | "snow"
  | "embers"
  | "sparkles"
  | "speed_lines"
  | "vignette_focus";

export interface StoryboardDirection {
  backgroundNote?: string;
  emotionNote?: string;
  emotionIntensity?: "low" | "medium" | "high";
  actionNote?: string;
  visualDetail?: string;
  focalPoint?: string;
  backgroundPrompt?: string;
  cameraFraming?: CameraFraming;
  lightingMood?: LightingMood;
  atmosphere?: AtmosphereOverride;
}

export type VisualStyle = "classic" | "chibi_cutout";

export type ForegroundParallax =
  | "none"
  | "foliage"
  | "dark_branches"
  | "mist"
  | "crossroads_posts"
  | "roof_eaves"
  | "wooden_table"
  | "ots_silhouette";

export type SubtitleStyle = "classic_box" | "shorts_chunk" | "word_pop";

export type RenderMode = "vtp" | "3d" | "2.5d";

export type MixedOverlayType =
  | "none"
  | "chapter_bumper"
  | "grid_counter"
  | "logic_flow"
  | "comparison_split"
  | "newspaper"
  | "diagram_ok"
  | "diagram_bad"
  | "arrow_expand"
  | "rivet_pop"
  | "spark_burst"
  | "timeline_bar"
  | "stat_vs_bar"
  | "quiz_card"
  | "warning_stamp"
  | "checklist_reveal"
  | "scale_zoom_card";

export type BgmMood =
  | "none"
  | "mystery"
  | "upbeat"
  | "cinematic"
  | "lofi"
  | "cheerful"
  | "playful"
  | "chill_happy";

export type InteractionType =
  | "none"
  | "dialogue"
  | "argue"
  | "handover"
  | "explain"
  | "celebrate"
  | "chase";

export interface ExtraCharacterItem {
  character: CharacterType;
  pose?: PoseType;
  expression?: ExpressionType;
  speechBubble?: string;
}

export type ShotKind = "character_action" | "visual_explainer";

export interface ShotItem {
  id: string;
  shotKind?: ShotKind;
  title: string;
  narration: string;
  durationInFrames: number;
  background: BackgroundType;
  pose: PoseType;
  expression: ExpressionType;
  prop: PropType;
  character?: CharacterType;
  secondCharacter?: CharacterType | "none";
  secondPose?: PoseType;
  secondExpression?: ExpressionType;
  extraCharacters?: ExtraCharacterItem[];
  interaction?: InteractionType;
  speechBubble1?: string;
  speechBubble2?: string;
  action?: ActionType;
  customSvg?: string;
  badge?: string;
  caption?: string;
  calloutText?: string;
  calloutSubtext?: string;
  audioFile?: string;
  cameraZoom?: number;
  cameraFraming?: CameraFraming;
  hookStyle?: HookStyle;
  lightingMood?: LightingMood;
  atmosphere?: AtmosphereOverride;
  visualStyle?: VisualStyle;
  depthBlur?: boolean;
  foregroundParallax?: ForegroundParallax;
  floatingPopup?: string;
  storyboard?: StoryboardDirection;
  storyboardSuggestion?: Record<string, unknown>;
  rewindEffect?: boolean;
  /** Optional custom accent color */
  accentColor?: string;
  /** Optional AI-generated background image path relative to public/ */
  customBackgroundImage?: string;
  /** Optional AI-generated character image path relative to public/ */
  customCharacterImage?: string;
  /** Optional AI-generated second character image path relative to public/ */
  secondCustomCharacterImage?: string;
  /** Optional 3D GLB scene/set path relative to public/ (e.g. models/canyon_bridge.glb) */
  customGlbScene?: string;
  /** Optional 3D GLB prop path relative to public/ (e.g. models/expansion_comb.glb) */
  customGlbProp?: string;
  /** Optional 2D mixed-media overlay on top of 3D world (YouChangeHistory style) */
  overlayType?: MixedOverlayType;
  overlayTitle?: string;
  overlaySubtitle?: string;
}

export type ProjectData = {
  title: string;
  fps: number;
  width: number;
  height: number;
  showSubtitles: boolean;
  subtitleStyle?: SubtitleStyle;
  renderMode?: RenderMode;
  bgmMood?: BgmMood;
  bgmVolume?: number;
  enableSfx?: boolean;
  styleBible?: string;
  shots: ShotItem[];
};
