import asyncio
import base64
import json
import math
import os
import random
import re
import shutil
import subprocess
import tempfile
from collections import deque
from datetime import datetime
from io import BytesIO
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote

import edge_tts
import requests
from mutagen.mp3 import MP3
from PIL import Image

BASE_DIR = Path(__file__).resolve().parent
REMOTION_DIR = BASE_DIR / "remotion"
PROJECT_JSON_PATH = REMOTION_DIR / "src" / "project.json"
LOCAL_SETTINGS_PATH = BASE_DIR / ".local_settings.json"
PUBLIC_AUDIO_DIR = REMOTION_DIR / "public" / "audio"
PUBLIC_ASSETS_DIR = REMOTION_DIR / "public" / "assets"
CHARACTERS_ASSET_DIR = PUBLIC_ASSETS_DIR / "characters"
BACKGROUNDS_ASSET_DIR = PUBLIC_ASSETS_DIR / "backgrounds"
OUTPUT_DIR = BASE_DIR / "output"


DEFAULT_STYLE_BIBLE_25D = (
    "2.5D cel-shaded flat cartoon explainer illustration, bold #111827 dark ink outlines, "
    "layered foreground-midground-background diorama depth, vibrant cohesive palette, "
    "crisp storybook rim lighting, single coherent scene, no people, no characters, no text, no watermark"
)

SHOT_KINDS = ["character_action", "visual_explainer"]


def load_local_settings() -> Dict[str, Any]:
    """Load local API keys and library settings from .local_settings.json (never stored in project.json)."""
    defaults: Dict[str, Any] = {
        "gemini_api_key": "",
        "gemini_model": "gemini-2.5-flash-lite",
        "pexels_api_key": "",
        "pixabay_api_key": "",
        "image_provider": "pollinations",
        "custom_image_dir": "",
        "vieneu_ref_audio": "",
        "ui_theme": "dark",
        "style_bible": DEFAULT_STYLE_BIBLE_25D,
    }
    if not LOCAL_SETTINGS_PATH.exists():
        return defaults
    try:
        data = json.loads(LOCAL_SETTINGS_PATH.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            defaults.update({k: v for k, v in data.items() if k in defaults})
    except Exception:
        pass
    return defaults


def save_local_settings(settings: Dict[str, Any]) -> Dict[str, Any]:
    """Persist local API keys & preferences to .local_settings.json."""
    current = load_local_settings()
    for k in current:
        if k in settings:
            current[k] = settings[k]
    LOCAL_SETTINGS_PATH.write_text(
        json.dumps(current, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    if current.get("vieneu_ref_audio"):
        os.environ["VIENEU_REF_AUDIO"] = str(current["vieneu_ref_audio"])
    return current


def list_library_backgrounds(custom_dir: str = "") -> List[Path]:
    """List background images from public/assets/backgrounds and an optional custom folder."""
    exts = {".png", ".jpg", ".jpeg", ".webp"}
    results: List[Path] = []
    dirs = [BACKGROUNDS_ASSET_DIR]
    if custom_dir and Path(custom_dir).is_dir():
        dirs.append(Path(custom_dir))
    seen: set = set()
    for d in dirs:
        if not d.exists():
            continue
        for p in sorted(d.iterdir()):
            if p.is_file() and p.suffix.lower() in exts and str(p.resolve()) not in seen:
                seen.add(str(p.resolve()))
                results.append(p)
    return results


def get_effective_style_bible(project: Optional[Dict[str, Any]] = None) -> str:
    """Return project-level Style Bible, falling back to local settings or DEFAULT_STYLE_BIBLE_25D."""
    if isinstance(project, dict):
        proj_sb = str(project.get("styleBible") or "").strip()
        if proj_sb:
            return proj_sb
    saved_sb = str(load_local_settings().get("style_bible") or "").strip()
    return saved_sb or DEFAULT_STYLE_BIBLE_25D


def save_library_character_image(
    filename: str, content: bytes, remove_bg: bool = False
) -> Path:
    """Save an uploaded character PNG/WEBP into remotion/public/assets/characters/."""
    CHARACTERS_ASSET_DIR.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "_", Path(filename).stem).strip("_") or "character"
    target = CHARACTERS_ASSET_DIR / f"{stem}.png"
    img = Image.open(BytesIO(content))
    if remove_bg:
        img = remove_white_background(img)
    img.save(target, format="PNG")
    return target


def save_library_background_image(filename: str, content: bytes) -> Path:
    """Save an uploaded background image into remotion/public/assets/backgrounds/."""
    BACKGROUNDS_ASSET_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = re.sub(r"[^a-zA-Z0-9._-]+", "_", Path(filename).name).strip("_") or "bg.png"
    target = BACKGROUNDS_ASSET_DIR / safe_name
    target.write_bytes(content)
    return target

BACKGROUNDS = [
    "dark_studio",
    "office_desk",
    "stairs",
    "classroom",
    "prehistoric_cave",
    "forest",
    "blueprint",
    "japanese_temple",
    "samurai_castle",
    "bamboo_grove",
    "edo_street",
    "zen_garden",
    "ancient_ruins",
    "desert_pyramids",
    "snowy_mountain",
    "volcano",
    "ocean_beach",
    "deep_underwater",
    "stormy_night",
    "savanna_sunset",
    "apocalypse_city",
    "tokyo_night",
    "cafe_shop",
    "subway_station",
    "rooftop_city",
    "cozy_bedroom",
    "library_hall",
    "supermarket",
    "science_lab",
    "space_cosmos",
    "mars_surface",
    "cyber_matrix",
    "server_room",
    "factory_floor",
    "courtroom_stage",
    "fishing_lake",
    "fishing_pier_sunset",
    "hospital_room",
    "human_body_inside",
    "museum_hall",
    "medieval_village",
    "desert_canyon",
    "thunder_peaks",
]

POSES = [
    "idle",
    "wave",
    "walk",
    "run",
    "jump",
    "fall",
    "shock",
    "think",
    "point",
    "shrug",
    "salute",
    "reading",
    "rewind",
    "celebrate",
    "facepalm",
    "flex",
    "hold_up",
    "sneak",
]

EXPRESSIONS = [
    "neutral",
    "happy",
    "laugh",
    "shocked",
    "sad",
    "cry",
    "angry",
    "smug",
    "sweat",
    "thinking",
    "terrified",
    "excited",
    "confused",
]

PROPS = [
    "none",
    "coffee_cup",
    "cat",
    "blackboard",
    "fire",
    "spear",
    "clock",
    "lightbulb",
    "coins",
    "chart_up",
    "chart_down",
    "scroll",
    "katana",
    "factory",
    "rocket",
    "megaphone",
    "laptop",
    "magnifying_glass",
    "globe",
    "trophy",
    "fishing_rod",
    "fish",
    "brain",
    "heart",
    "dna_helix",
    "microscope",
    "lightning_bolt",
    "shield",
]

ACTIONS = [
    "none",
    "jump_onto_boat",
    "sail_map",
    "walk_across",
    "run_away",
    "climb_up",
    "drive_car",
    "swim_ocean",
    "parachute_drop",
    "rocket_launch",
    "fly_plane",
    "teleport",
    "float_space",
    "push_heavy",
]

CHARACTERS = [
    "samurai",
    "modern_boy",
    "girl_kimono",
    "merchant",
    "scientist",
    "ninja",
    "elder",
    "caveman",
    "king",
    "queen",
    "soldier",
    "astronaut",
    "doctor",
    "police",
    "chef",
    "student",
    "farmer",
    "pirate",
    "robot",
    "wizard",
]

CAMERA_FRAMINGS = [
    "wide",
    "medium",
    "close_up",
    "extreme_close_up",
    "crash_zoom",
    "pull_back_reveal",
    "over_shoulder",
    "low_angle",
]

HOOK_STYLES = [
    "none",
    "curiosity_whisper",
    "story_cold_open",
    "spotlight_mystery",
    "split_contrast",
    "mystery_silhouette",
    "evidence_board",
    "stat_counter_hook",
    "crash_zoom_hook",
    "glitch_shock",
]

HOOK_MODE_OPTIONS = ["auto"] + HOOK_STYLES

LIGHTING_MOODS = [
    "neutral",
    "warm_golden",
    "cool_night",
    "dramatic_contrast",
    "soft_pastel",
    "neon_cyber",
    "misty_dawn",
]

ATMOSPHERE_OVERRIDES = [
    "auto",
    "none",
    "warm_dust",
    "rain",
    "snow",
    "embers",
    "sparkles",
    "speed_lines",
    "vignette_focus",
]

EMOTION_INTENSITIES = ["low", "medium", "high"]

INTERACTIONS = [
    "none",
    "dialogue",
    "argue",
    "handover",
    "explain",
    "celebrate",
    "chase",
]

VISUAL_STYLES = ["classic", "chibi_cutout"]

FOREGROUND_PARALLAX = [
    "none",
    "foliage",
    "dark_branches",
    "mist",
    "crossroads_posts",
    "roof_eaves",
    "wooden_table",
    "ots_silhouette",
]

SUBTITLE_STYLES = ["word_pop", "shorts_chunk", "classic_box"]

RENDER_MODES = ["vtp", "3d", "2.5d"]

MIXED_OVERLAY_TYPES = [
    "none",
    "chapter_bumper",
    "grid_counter",
    "logic_flow",
    "comparison_split",
    "newspaper",
    "diagram_ok",
    "diagram_bad",
    "arrow_expand",
    "rivet_pop",
    "spark_burst",
    "timeline_bar",
    "stat_vs_bar",
    "quiz_card",
    "warning_stamp",
    "checklist_reveal",
    "scale_zoom_card",
]

BGM_MOODS = [
    "cheerful",
    "playful",
    "chill_happy",
    "mystery",
    "cinematic",
    "lofi",
    "upbeat",
    "none",
]


def list_glb_models() -> List[str]:
    models_dir = REMOTION_DIR / "public" / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    files = sorted(
        [
            f"models/{p.name}"
            for p in models_dir.iterdir()
            if p.is_file() and p.suffix.lower() in {".glb", ".gltf"}
        ]
    )
    return files

STORY_MODES = ["explainer_discovery", "folklore_rule_horror"]

SCENE_CHARACTER_MAP: Dict[str, List[str]] = {
    "dark_studio": ["samurai", "elder", "girl_kimono", "modern_boy"],
    "office_desk": ["merchant", "modern_boy", "scientist"],
    "stairs": ["modern_boy", "merchant", "girl_kimono"],
    "classroom": ["student", "scientist", "modern_boy"],
    "prehistoric_cave": ["caveman", "elder"],
    "forest": ["farmer", "ninja", "caveman", "soldier"],
    "blueprint": ["scientist", "robot", "modern_boy"],
    "japanese_temple": ["samurai", "girl_kimono", "elder", "ninja"],
    "samurai_castle": ["samurai", "king", "soldier", "ninja"],
    "bamboo_grove": ["samurai", "ninja", "elder", "girl_kimono"],
    "edo_street": ["samurai", "girl_kimono", "merchant", "elder"],
    "zen_garden": ["elder", "samurai", "girl_kimono"],
    "ancient_ruins": ["king", "queen", "soldier", "wizard"],
    "desert_pyramids": ["king", "queen", "merchant", "soldier"],
    "snowy_mountain": ["soldier", "caveman", "wizard", "modern_boy"],
    "volcano": ["caveman", "wizard", "soldier"],
    "ocean_beach": ["pirate", "farmer", "modern_boy"],
    "deep_underwater": ["astronaut", "pirate", "robot"],
    "stormy_night": ["ninja", "pirate", "police", "wizard"],
    "savanna_sunset": ["caveman", "farmer", "elder"],
    "apocalypse_city": ["soldier", "robot", "modern_boy"],
    "tokyo_night": ["modern_boy", "student", "police", "chef"],
    "cafe_shop": ["chef", "modern_boy", "student", "merchant"],
    "subway_station": ["modern_boy", "student", "merchant", "police"],
    "rooftop_city": ["student", "modern_boy", "ninja"],
    "cozy_bedroom": ["student", "modern_boy", "girl_kimono"],
    "library_hall": ["elder", "scientist", "student", "wizard"],
    "supermarket": ["chef", "modern_boy", "farmer", "merchant"],
    "science_lab": ["scientist", "doctor", "robot"],
    "space_cosmos": ["astronaut", "robot", "scientist"],
    "mars_surface": ["astronaut", "robot", "scientist"],
    "cyber_matrix": ["robot", "scientist", "ninja"],
    "server_room": ["robot", "scientist", "modern_boy"],
    "factory_floor": ["robot", "merchant", "farmer"],
    "courtroom_stage": ["king", "merchant", "police", "elder"],
    "fishing_lake": ["farmer", "modern_boy", "elder", "student"],
    "fishing_pier_sunset": ["modern_boy", "farmer", "elder", "girl_kimono"],
}

KEYWORD_CHARACTER_HINTS: List[Tuple[Tuple[str, ...], str]] = [
    (("space", "mars", "rocket", "planet", "宇宙", "火星", "ロケット", "vũ trụ", "phi hành"), "astronaut"),
    (("ai", "robot", "cyber", "server", "data", "ロボット", "データ", "máy tính"), "robot"),
    (("doctor", "hospital", "medicine", "health", "医者", "病院", "健康", "bác sĩ", "bệnh"), "doctor"),
    (("police", "crime", "law", "arrest", "警察", "犯罪", "cảnh sát"), "police"),
    (("cook", "food", "coffee", "cafe", "eat", "料理", "カフェ", "食べ", "đầu bếp", "ăn"), "chef"),
    (("school", "class", "exam", "study", "学校", "勉強", "試験", "học sinh", "trường"), "student"),
    (("money", "bank", "rich", "invest", "shop", "お金", "投資", "貯金", "ビジネス", "tiền", "kinh doanh"), "merchant"),
    (("science", "lab", "research", "experiment", "科学", "研究", "実験", "khoa học"), "scientist"),
    (("war", "battle", "army", "soldier", "戦争", "兵士", "chiến tranh", "lính"), "soldier"),
    (("king", "emperor", "royal", "kingdom", "王", "天皇", "vua", "hoàng"), "king"),
    (("samurai", "edo", "shogun", "侍", "江戸", "将軍"), "samurai"),
    (("ninja", "spy", "shadow", "忍者"), "ninja"),
    (("pirate", "ship", "sea", "ocean", "海賊", "船", "thuyền", "biển"), "pirate"),
    (("farm", "rice", "plant", "農", "米", "nông dân"), "farmer"),
    (("ancient", "stone", "cave", "primitive", "古代", "石器", "洞窟", "tiền sử"), "caveman"),
]


def _kw_matches(kw: str, text: str) -> bool:
    if not kw:
        return False
    # CJK keywords don't use whitespace word boundaries
    if any("\u3040" <= ch <= "\u9fff" for ch in kw):
        return kw in text
    return bool(re.search(rf"(?<!\w){re.escape(kw)}(?!\w)", text))


def _has_any_kw(text: str, kws: Tuple[str, ...]) -> bool:
    return any(_kw_matches(kw, text) for kw in kws)


def pick_best_character_for_shot(shot: Dict[str, Any], idx: int = 0) -> str:
    text = f"{shot.get('title', '')} {shot.get('narration', '')}".lower()
    for keywords, char_name in KEYWORD_CHARACTER_HINTS:
        if _has_any_kw(text, keywords):
            return char_name
    bg = shot.get("background", "dark_studio")
    pool = SCENE_CHARACTER_MAP.get(bg, CHARACTERS)
    return pool[idx % len(pool)]

POPULAR_VOICES = [
    "en-US-AndrewMultilingualNeural",
    "en-US-BrianMultilingualNeural",
    "en-US-GuyNeural",
    "en-US-JennyNeural",
    "en-US-AriaNeural",
    "en-GB-RyanNeural",
    "ja-JP-KeitaNeural",
    "ja-JP-NanamiNeural",
    "vi-VN-NamMinhNeural",
    "vi-VN-HoaiMyNeural",
]

TIKTOK_VOICES: List[Tuple[str, str]] = [
    ("BV074_streaming", "🇻🇳 TikTok Nữ Việt Nam (BV074)"),
    ("BV075_streaming", "🇻🇳 TikTok Nam Việt Nam (BV075)"),
    ("en_us_001", "🇺🇸 TikTok English US - Female (Jessie)"),
    ("en_us_006", "🇺🇸 TikTok English US - Male 1"),
    ("en_us_007", "🇺🇸 TikTok English US - Male 2"),
    ("en_us_009", "🇺🇸 TikTok English US - Male 3"),
    ("en_us_010", "🇺🇸 TikTok English US - Male 4"),
    ("en_uk_001", "🇬🇧 TikTok English UK - Male 1"),
    ("en_uk_003", "🇬🇧 TikTok English UK - Male 2"),
    ("en_au_001", "🇦🇺 TikTok English AU - Female"),
    ("jp_001", "🇯🇵 TikTok Japanese - Female 1"),
    ("jp_003", "🇯🇵 TikTok Japanese - Female 2"),
    ("jp_005", "🇯🇵 TikTok Japanese - Female 3"),
    ("jp_006", "🇯🇵 TikTok Japanese - Male"),
]

DEFAULT_TIKTOK_TTS_ENDPOINTS = [
    "https://tiktok-tts.weilnet.workers.dev/api/generation",
]


def ensure_dirs() -> None:
    PUBLIC_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    CHARACTERS_ASSET_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def list_character_pngs() -> List[str]:
    ensure_dirs()
    return sorted(p.stem for p in CHARACTERS_ASSET_DIR.glob("*.png"))


def apply_character_png_library(project: Dict[str, Any]) -> Tuple[Dict[str, Any], int]:
    available = set(list_character_pngs())
    matched = 0
    for s in project.get("shots", []):
        ch = s.get("character") or "samurai"
        if ch in available:
            s["customCharacterImage"] = f"assets/characters/{ch}.png"
            matched += 1
        else:
            s.pop("customCharacterImage", None)
        sec = s.get("secondCharacter") or "none"
        if sec != "none" and sec in available:
            s["secondCustomCharacterImage"] = f"assets/characters/{sec}.png"
        else:
            s.pop("secondCustomCharacterImage", None)
    save_project(project)
    return project, matched


def clear_character_png_library(project: Dict[str, Any]) -> Dict[str, Any]:
    for s in project.get("shots", []):
        s.pop("customCharacterImage", None)
        s.pop("secondCustomCharacterImage", None)
    save_project(project)
    return project


def load_project() -> Dict[str, Any]:
    ensure_dirs()
    with open(PROJECT_JSON_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def save_project(project: Dict[str, Any]) -> None:
    ensure_dirs()
    with open(PROJECT_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(project, f, ensure_ascii=False, indent=2)


def randomize_backgrounds(project: Dict[str, Any]) -> Dict[str, Any]:
    prev = None
    for idx, shot in enumerate(project.get("shots", [])):
        if idx == 0:
            chosen = "dark_studio"
        else:
            choices = [bg for bg in BACKGROUNDS if bg != prev]
            chosen = random.choice(choices)
        shot["background"] = chosen
        prev = chosen
    save_project(project)
    return project


def build_llm_prompt(
    topic: str,
    num_shots: int = 8,
    language: str = "English",
    story_mode: str = "explainer_discovery",
    hook_preference: str = "auto",
) -> str:
    is_folklore = story_mode == "folklore_rule_horror"
    hook_pref_line = (
        'For SH001, choose the most fitting "hookStyle" automatically from HOOK_STYLES based on the script\'s mood.'
        if hook_preference == "auto" or hook_preference not in HOOK_STYLES
        else f'MANDATORY FOR SH001: Set "hookStyle": "{hook_preference}" on SH001 and match its pacing/visuals to this style.'
    )
    mode_block = (
        """STORYTELLING MODE — RULE-HORROR / EERIE FOLKLORE (Shorts Viral Style):
- Write in the style of mysterious village rules / eerie folklore ("In this village, never pick up a coin dropped at a crossroads...").
- SH001 (Opening Hook): State the bizarre rule or warning calmly but ominously across the full opening sentence (Open Loop: make the viewer wonder WHY and what happens if broken). Use visualStyle="chibi_cutout", cameraFraming="close_up" or "extreme_close_up", hookStyle="curiosity_whisper" or "mystery_silhouette" (NO loud shaking unless it's a sudden jump-scare), and floatingPopup (e.g. "-1" or "?!").
- SH002: Immediately show the eerie consequence in 1 punchy line using floatingPopup (e.g. "-1") and pull_back_reveal.
- Middle shots: Escalate through a concrete story with named locals/roles (elder, girl_kimono/student, modern_boy, merchant), using "handover", "dialogue", "argue", and foregroundParallax ("foliage", "dark_branches", "mist", "crossroads_posts").
- Final shot: Chilling or ironic twist ending in warm_golden dusk or cool_night lighting that closes the loop from SH001.
- Set "subtitleStyle": "shorts_chunk" and "visualStyle": "chibi_cutout" on every shot, and "depthBlur": true on close-up shots."""
        if is_folklore
        else """CRITICAL STORYTELLING & RETENTION HOOK RULES (CURIOSITY-FIRST):
1. NO BORING INTRO: NEVER start with greetings or generic intros ("Hello", "Welcome", "Today we will talk about...", "Hôm nay chúng ta sẽ...", "皆さんこんにちは...").
2. ADAPTIVE CURIOSITY HOOK (SH001 — OPEN LOOP):
   - Do NOT force loud shock/shaking if the topic is calm, psychological, financial, or mysterious. Match the hook tone to the topic:
     * Mystery / Psychology / Money / Hidden Truth -> use hookStyle="curiosity_whisper" or "spotlight_mystery" + cameraFraming="close_up" or "pull_back_reveal" + expression="thinking"/"smug"/"sweat".
     * Story / History / What-If -> use hookStyle="story_cold_open" + cameraFraming="close_up" or "medium".
     * High-action / Disaster / Sudden Shock -> use hookStyle="crash_zoom_hook" or "glitch_shock" + cameraFraming="crash_zoom".
   - Open an irresistible **Curiosity Gap (Open Loop)** across the full opening sentence (SH001 — its visual hook lasts for the entire spoken opening line): a counter-intuitive paradox, a hidden rule, an unspoken secret, or a specific cliffhanger that makes the viewer NEED to watch until the final shot to get the answer.
3. DISCOVERY, NOT A DRY LIST: Do NOT write a boring bullet-point list ("First... Second... Third..."). Structure the shots as a curiosity-driven discovery journey:
   - SH001: Curiosity-gap hook (plant the central question/paradox without spoiling it)
   - SH002: Pull-back reveal / stakes (why most people get this wrong or what's really at stake)
   - Middle shots: Clues, cause-and-effect mini-twists, character interactions ("dialogue", "argue", "handover", "explain") that peel back layers of the mystery
   - Final shot: Surprising climax reveal that resolves SH001's open loop!
4. DYNAMIC CAMERA WORK & 2.5D DIORAMA RETENTION PACING:
   - Keep each shot punchy (2.5-4.5 seconds, 1-2 short spoken sentences of 6-14 words — NO long lecture paragraphs!).
   - Follow a Curiosity-Gap arc: Cold-Open Paradox Hook -> Micro-Escalation -> Contrast/Rule Deduction -> Climax Twist -> Circular Payoff.
   - 6-SHOT FRAMING GRAMMAR: Cycle across "wide" (establishing) -> "medium" (action) -> "close_up" (emotion) -> "low_angle" or "over_shoulder" (power/dialogue) -> "extreme_close_up" -> "pull_back_reveal". NEVER repeat two "wide" shots in a row; keep character faces readable!
   - FOREGROUND OCCLUDERS: Use foregroundParallax ("roof_eaves", "wooden_table", "ots_silhouette", "foliage", "mist") to create true 5-plane 2.5D depth.
   - 2D INFOGRAPHIC INSERTS (~15% of shots): Use overlayType ("grid_counter" for numbers/counts, "logic_flow" for rules/mysteries, "comparison_split" for contrasts, "chapter_bumper" for part titles, "newspaper", "rivet_pop", "spark_burst") with concise overlayTitle & overlaySubtitle!"""
    )

    default_style = "chibi_cutout" if is_folklore else "classic"
    default_sub = "shorts_chunk" if is_folklore else "classic_box"

    return f"""You are a viral YouTube retention scriptwriter & Remotion animation director for 2D/2.5D cartoon storytelling videos.
Create a complete video project JSON for the topic: "{topic}"
Language of narration: {language}
Number of shots: {num_shots}.

{mode_block}

Allowed values ONLY:
- background: {BACKGROUNDS}
- character: {CHARACTERS} (Match character to the shot's setting & topic!)
- secondCharacter: {["none"] + CHARACTERS} (Use a fitting second character when two people interact/converse/clash, otherwise "none")
- pose / secondPose: {POSES}
- expression / secondExpression: {EXPRESSIONS}
- prop: {PROPS}
- action: {ACTIONS}
- interaction: {INTERACTIONS} (When 2+ characters are present, pick a matching interaction: "dialogue", "argue", "handover", "explain", "celebrate", "chase", otherwise "none")
- cameraFraming: {CAMERA_FRAMINGS}
- hookStyle: {HOOK_STYLES} (Match SH001's tone: use "curiosity_whisper" or "spotlight_mystery" for intriguing/mysterious hooks, "story_cold_open" for smooth story hooks, "crash_zoom_hook"/"glitch_shock" ONLY for high-action/shock hooks; "none" on normal shots. {hook_pref_line})
- lightingMood: {LIGHTING_MOODS}
- atmosphere: {ATMOSPHERE_OVERRIDES}
- visualStyle: {VISUAL_STYLES}
- foregroundParallax: {FOREGROUND_PARALLAX}
- overlayType: {MIXED_OVERLAY_TYPES}
- subtitleStyle (root): {SUBTITLE_STYLES}

CRITICAL RETENTION & STRUCTURE RULES:
1. **Echo the Title for Anchor:** In `SH001` (or `SH002` right after a 2-second visual shock hook), explicitly **repeat/echo the core Video Title** in the narration so the viewer immediately knows what they are watching and why they should stay. Set `SH002` (or the title-reveal shot) `overlayType: "chapter_bumper"` with `overlayTitle` echoing the title.
2. **High-Impact Opening Hook:** `SH001` MUST be short (1 punchy sentence, 2-3 seconds, concrete visual image + curiosity gap) with `hookStyle: "crash_zoom_hook"` (or `"stat_counter_hook"` / `"glitch_shock"`), `cameraFraming: "crash_zoom"`, and `atmosphere: "speed_lines"`. Avoid calm essay intros.
3. **Numbered Signposts for Listicle Titles (e.g. "5 Sự Thật...", "7 Bí Mật...", "Top 10..."):** Every new item MUST start with a clear spoken marker ("Sự thật thứ nhất...", "Số 2...") AND `overlayType: "chapter_bumper"` with `overlayTitle: "#1 ..."`, `"#2 ..."`, etc.
4. **No Duplicate Arc / No Second Hook:** Do NOT repeat earlier facts or add a second `hookStyle` later in the script. Every shot advances the single narrative arc.
5. **Indoor/Outdoor Parallax Rule:** NEVER use `foliage`, `dark_branches`, `crossroads_posts`, or `roof_eaves` on indoor/studio/lab/space/tech backgrounds.

Return ONLY valid JSON matching this exact schema (no markdown fences if possible):
{{
  "title": "Viral curiosity-gap video title",
  "seo_description": "YouTube description (2-3 sentences)",
  "seo_tags": ["tag1", "tag2", "tag3"],
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "showSubtitles": true,
  "subtitleStyle": "{default_sub}",
  "shots": [
    {{
      "id": "SH001",
      "title": "Opening Hook",
      "narration": "A punchy opening hook sentence (or two) that creates an immediate curiosity gap and echoes the title.",
      "durationInFrames": 95,
      "background": "stormy_night",
      "character": "modern_boy",
      "pose": "shock",
      "expression": "shocked",
      "secondCharacter": "none",
      "secondPose": "idle",
      "secondExpression": "neutral",
      "prop": "clock",
      "action": "none",
      "interaction": "none",
      "speechBubble1": "?!",
      "speechBubble2": "",
      "floatingPopup": "-1",
      "visualStyle": "{default_style}",
      "depthBlur": true,
      "foregroundParallax": "none",
      "overlayType": "none",
      "overlayTitle": "",
      "overlaySubtitle": "",
      "calloutText": "3 SECONDS",
      "calloutSubtext": "Shocking hook keyword",
      "badge": "SH001",
      "rewindEffect": false,
      "cameraZoom": 1.24,
      "cameraFraming": "crash_zoom",
      "hookStyle": "crash_zoom_hook",
      "lightingMood": "dramatic_contrast",
      "atmosphere": "speed_lines",
      "accentColor": "#dc2626",
      "storyboard": {{
        "backgroundNote": "High-contrast dramatic setting matching the opening tension.",
        "emotionNote": "Sudden shock pulling the viewer into the mystery.",
        "emotionIntensity": "high",
        "actionNote": "Camera crash-zooms onto the character's shocked face.",
        "visualDetail": "Extreme close-up face, speed lines, blurred depth background.",
        "focalPoint": "Character's wide shocked eyes and floating popup",
        "backgroundPrompt": "2D/3D low-poly stylized cartoon background of a dramatic moody crossroads at dusk, clean crisp art, no people, no characters, no text"
      }}
    }}
  ]
}}"""


_HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")


def _sanitize_hex_color(value: Any, default: str = "#243354") -> str:
    if isinstance(value, str) and _HEX_COLOR_RE.match(value.strip()):
        return value.strip()
    return default


def _clamp_zoom(value: Any, default: float = 1.06) -> float:
    try:
        z = float(value)
        return round(max(1.0, min(1.25, z)), 2)
    except (TypeError, ValueError):
        return default


def _sanitize_extra_characters(raw: Any) -> List[Dict[str, Any]]:
    if not isinstance(raw, list):
        return []
    out: List[Dict[str, Any]] = []
    for item in raw[:2]:
        if not isinstance(item, dict):
            continue
        ch = item.get("character")
        if ch not in CHARACTERS:
            continue
        entry: Dict[str, Any] = {
            "character": ch,
            "pose": item.get("pose") if item.get("pose") in POSES else "idle",
            "expression": item.get("expression") if item.get("expression") in EXPRESSIONS else "neutral",
        }
        bubble = item.get("speechBubble")
        if isinstance(bubble, str) and bubble.strip():
            entry["speechBubble"] = bubble.strip()[:40]
        out.append(entry)
    return out


def _escape_newlines_in_json_strings(text: str) -> str:
    out: List[str] = []
    in_str = False
    escaped = False
    for ch in text:
        if in_str:
            if escaped:
                out.append(ch)
                escaped = False
            elif ch == "\\":
                out.append(ch)
                escaped = True
            elif ch == '"':
                out.append(ch)
                in_str = False
            elif ch == "\n":
                out.append("\\n")
            elif ch == "\r":
                continue
            elif ch == "\t":
                out.append("\\t")
            else:
                out.append(ch)
        else:
            if ch == '"':
                in_str = True
            out.append(ch)
    return "".join(out)


def _strip_json_comments(text: str) -> str:
    out: List[str] = []
    i = 0
    n = len(text)
    in_str = False
    escaped = False
    while i < n:
        ch = text[i]
        if in_str:
            out.append(ch)
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_str = False
            i += 1
        else:
            if ch == '"':
                in_str = True
                out.append(ch)
                i += 1
            elif ch == "/" and i + 1 < n and text[i + 1] == "/":
                i += 2
                while i < n and text[i] not in ("\n", "\r"):
                    i += 1
            elif ch == "/" and i + 1 < n and text[i + 1] == "*":
                i += 2
                while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                    i += 1
                i += 2
            else:
                out.append(ch)
                i += 1
    return "".join(out)


def _salvage_truncated_shots_json(text: str) -> Optional[Dict[str, Any]]:
    """If an LLM truncated JSON mid-way through a 'shots' array, salvage all complete shot objects."""
    shots_match = re.search(r'"shots"\s*:\s*\[', text)
    if not shots_match:
        return None
    arr_start = shots_match.end()
    in_str = False
    escaped = False
    depth = 0
    obj_start: Optional[int] = None
    last_complete_end: Optional[int] = None
    for idx in range(arr_start, len(text)):
        ch = text[idx]
        if in_str:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_str = False
        else:
            if ch == '"':
                in_str = True
            elif ch == "{":
                if depth == 0:
                    obj_start = idx
                depth += 1
            elif ch == "}":
                if depth > 0:
                    depth -= 1
                    if depth == 0 and obj_start is not None:
                        last_complete_end = idx
                        obj_start = None
    if last_complete_end is None:
        return None
    repaired = text[: last_complete_end + 1] + "]}"
    repaired = re.sub(r",\s*([}\]])", r"\1", repaired)
    try:
        parsed = json.loads(repaired)
        if isinstance(parsed, dict) and isinstance(parsed.get("shots"), list) and parsed["shots"]:
            return parsed
    except Exception:
        return None
    return None


def _repair_and_parse_json(raw: str) -> Any:
    cleaned = (raw or "").strip().lstrip("\ufeff")
    fence_match = re.search(r"```(?:json)?\s*([\[{].*)\s*```", cleaned, re.DOTALL)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    else:
        first_brace = cleaned.find("{")
        first_bracket = cleaned.find("[")
        starts = [p for p in (first_brace, first_bracket) if p != -1]
        if starts:
            start = min(starts)
            end_brace = cleaned.rfind("}")
            end_bracket = cleaned.rfind("]")
            end = max(end_brace, end_bracket)
            cleaned = cleaned[start : end + 1] if end > start else cleaned[start:]

    # Try direct parse first
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # Pass 1: strip comments, escape raw newlines inside strings, strip trailing commas
    fixed = _strip_json_comments(cleaned)
    fixed = _escape_newlines_in_json_strings(fixed)
    for _ in range(3):
        fixed = re.sub(r",\s*([}\]])", r"\1", fixed)
    try:
        return json.loads(fixed)
    except json.JSONDecodeError:
        pass

    # Pass 2: quote unquoted object property names like { title: "abc" }
    quoted_keys = re.sub(r'([{\[,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)', r'\1"\2"\3', fixed)
    quoted_keys = re.sub(r",\s*([}\]])", r"\1", quoted_keys)
    try:
        return json.loads(quoted_keys)
    except json.JSONDecodeError as orig_err:
        # Pass 3: salvage truncated shots JSON if output hit token limit
        salvaged = _salvage_truncated_shots_json(quoted_keys)
        if salvaged is not None:
            return salvaged
        raise orig_err


INDOOR_BACKGROUNDS = {
    "dark_studio",
    "office_desk",
    "stairs",
    "classroom",
    "blueprint",
    "cafe_shop",
    "subway_station",
    "cozy_bedroom",
    "library_hall",
    "supermarket",
    "science_lab",
    "server_room",
    "factory_floor",
    "courtroom_stage",
    "hospital_room",
    "human_body_inside",
    "museum_hall",
}

OUTDOOR_NATURE_PARALLAX = {"foliage", "dark_branches", "crossroads_posts", "roof_eaves"}

DEFAULT_PARALLAX_BY_BG = {
    "dark_studio": "none",
    "blueprint": "none",
    "science_lab": "wooden_table",
    "office_desk": "wooden_table",
    "classroom": "wooden_table",
    "cafe_shop": "wooden_table",
    "cozy_bedroom": "wooden_table",
    "library_hall": "wooden_table",
    "supermarket": "none",
    "subway_station": "none",
    "server_room": "none",
    "factory_floor": "none",
    "courtroom_stage": "wooden_table",
    "stairs": "none",
    "space_cosmos": "none",
    "mars_surface": "mist",
    "cyber_matrix": "none",
    "deep_underwater": "mist",
    "ocean_beach": "mist",
    "desert_pyramids": "mist",
    "snowy_mountain": "mist",
    "volcano": "mist",
    "prehistoric_cave": "mist",
    "stormy_night": "mist",
    "apocalypse_city": "mist",
    "tokyo_night": "none",
    "rooftop_city": "none",
    "japanese_temple": "roof_eaves",
    "samurai_castle": "roof_eaves",
    "edo_street": "roof_eaves",
    "ancient_ruins": "roof_eaves",
    "forest": "foliage",
    "bamboo_grove": "foliage",
    "zen_garden": "foliage",
    "savanna_sunset": "foliage",
    "fishing_lake": "foliage",
    "fishing_pier_sunset": "mist",
    "hospital_room": "none",
    "human_body_inside": "none",
    "museum_hall": "none",
    "medieval_village": "roof_eaves",
    "desert_canyon": "mist",
    "thunder_peaks": "mist",
}


def _sanitize_foreground_parallax(bg: str, parallax: Optional[str]) -> str:
    """Prevent outdoor foliage/branches from leaking into indoor, studio, tech, or space scenes."""
    p = (parallax or "").strip()
    if p not in FOREGROUND_PARALLAX:
        p = DEFAULT_PARALLAX_BY_BG.get(bg, "none")
    if bg in INDOOR_BACKGROUNDS or bg in ("space_cosmos", "mars_surface", "cyber_matrix", "deep_underwater"):
        if p in OUTDOOR_NATURE_PARALLAX:
            return DEFAULT_PARALLAX_BY_BG.get(bg, "none")
    return p


def _sanitize_custom_svg(raw_svg: Any) -> str:
    if not isinstance(raw_svg, str):
        return ""
    svg = raw_svg.strip()
    if not svg or "<svg" not in svg.lower():
        return ""
    # Strip scripts and inline event handlers
    svg = re.sub(r"<script[\s\S]*?>[\s\S]*?</script>", "", svg, flags=re.IGNORECASE)
    svg = re.sub(r"\son\w+\s*=\s*(\"[^\"]*\"|'[^']*')", "", svg, flags=re.IGNORECASE)
    if len(svg) > 12000:
        return ""
    return svg


def _infer_overlay_for_shot(shot: Dict[str, Any], idx: int) -> Tuple[str, str, str]:
    """Infer an explainer mixed-media overlay when narration compares concepts, cites numbers/ratios, or explains cause/effect."""
    title = (shot.get("title") or "").strip()
    narration = (shot.get("narration") or "").strip()
    text = f"{title} {narration}".lower()

    # Numbered listicle item marker ("Số 1", "Sự thật thứ 2", "#3", ...)
    list_match = re.search(r"(?:^|\b)(?:sự thật|bí mật|điều|hiện tượng|số|#)\s*(?:thứ\s*)?([1-9]|nhất|hai|ba|bốn|tư|năm)\b", text)
    if list_match and idx > 0:
        num_map = {"nhất": "1", "hai": "2", "ba": "3", "bốn": "4", "tư": "4", "năm": "5"}
        raw_n = list_match.group(1)
        n_str = num_map.get(raw_n, raw_n)
        return "chapter_bumper", f"#{n_str} — {title[:22].upper()}" if title else f"SỰ THẬT #{n_str}", narration[:52]

    if any(kw in text for kw in ("gấp ", "lần so với", "yếu hơn", "mạnh hơn", "cao hơn", "cứng gấp", " > ", " < ")) and re.search(r"\b\d+|một nghìn|bốn lần|hai lần|ba lần", text):
        return "stat_vs_bar", title[:28] or "SO SÁNH MỨC ĐỘ", f"Chuẩn thường | {title[:20] or 'Thực tế'}"
    if any(kw in text for kw in (" vs ", "versus", "so sánh", "khác nhau", "một nửa", "hai bên", "nửa kia", "50hz", "60hz", "bên trái", "bên phải", "trong khi", "opposite", "difference")):
        return "comparison_split", title[:28] or "SO SÁNH", narration[:48]
    if any(kw in text for kw in ("trải qua", "giai đoạn", "từ năm", "thế kỷ", "lịch sử phát triển", "sau ba ngày", "72 giờ", "24 giờ", "hai mươi tư giờ", "timeline", "evolution")):
        return "timeline_bar", title[:28] or "CHU KỲ THỜI GIAN", "KHỞI ĐẦU | BIẾN ĐỔI | TÁI TẠO | HOÀN TẤT"
    if any(kw in text for kw in ("bạn có nhận ra", "bạn nghĩ", "đố bạn", "theo bạn", "liệu có", "có tin", "what do you think", "guess")):
        return "quiz_card", title[:28] or "BẠN NGHĨ SAO?", f"A. Bình thường | B. {title[:24] or 'Sự thật gây sốc'}"
    if any(kw in text for kw in ("cảnh báo", "rùng mình", "ăn mòn", "tan chảy", "nung chảy", "độc tố", "chết người", "tuyệt đối đừng", "deadly", "toxic", "acid", "axit")):
        return "warning_stamp", (shot.get("calloutText") or title or "CẢNH BÁO")[:22], narration[:44]
    if any(kw in text for kw in ("tại sao", "nguyên nhân", "dẫn đến", "kết quả", "bởi vì", "chuỗi", "quy trình", "nhờ lớp", "lập tức bơm", "cause", "because", "therefore", "flow")):
        return "logic_flow", title[:28] or "CƠ CHẾ HOẠT ĐỘNG", narration[:48]
    big_num = re.search(r"\b(\d{2,3}[.,]\d{3}|\d+\s*(?:nghìn|triệu|tỷ|km|%|x|cm|phút|giờ))\b", text)
    if big_num:
        badge_val = (shot.get("calloutText") or big_num.group(1)).strip()[:14].upper()
        return "scale_zoom_card", badge_val, title[:32] or narration[:42]
    if re.search(r"\b\d+(?:[.,]\d+)?\s*(?:%|hz|giờ|tiếng|năm|tháng|ngày|triệu|tỷ|km|m|lần|phần)\b|\bmột phần (?:ba|tư|hai)\b|\b(?:chín|mười|trăm|nghìn)\s+(?:tiếng|giờ|năm|lần)\b|\b\d{4}\b", text):
        return "grid_counter", (shot.get("calloutText") or "9")[:10], title[:32] or narration[:44]
    if any(kw in text for kw in ("sai lầm", "thất bại", "nguy hiểm", "teo nhỏ", "sụp đổ", "ác mộng", "chết", "mất", "fail", "wrong", "collapse", "danger")):
        return "diagram_bad", title[:28] or "VẤN ĐỀ", narration[:48]
    if any(kw in text for kw in ("giải pháp", "thành công", "tối ưu", "phát minh", "tạo nên", "trí tuệ", "kiệt tác", "phép màu", "solution", "breakthrough", "success")):
        return "diagram_ok", title[:28] or "ĐIỂM ĐẶC BIỆT", narration[:48]
    if any(kw in text for kw in ("lịch sử", "báo cáo", "phát hiện", "bí mật", "năm ", "history", "report", "secret", "newspaper")):
        return "newspaper", title[:28] or "HỒ SƠ KHOA HỌC", narration[:48]
    return "none", "", ""


FULL_CARD_OVERLAYS = {
    "chapter_bumper",
    "grid_counter",
    "logic_flow",
    "comparison_split",
    "newspaper",
    "timeline_bar",
    "stat_vs_bar",
    "quiz_card",
    "checklist_reveal",
    "scale_zoom_card",
}


def _infer_shot_kind(shot: Dict[str, Any], overlay_type: str, idx: int) -> str:
    """Classify shot as 'visual_explainer' (graphic/stat/mechanism focus) vs 'character_action' (actor/emotion focus)."""
    if idx == 0:
        return "character_action"
    if overlay_type in FULL_CARD_OVERLAYS:
        return "visual_explainer"
    text = f"{shot.get('title', '')} {shot.get('narration', '')}".lower()
    if any(kw in text for kw in ("cơ chế", "tỷ lệ", "phần trăm", "cấu trúc", "hệ thống", "bản đồ", "so sánh", "diagram", "percent", "structure")):
        return "visual_explainer"
    return "character_action"


def _build_contextual_custom_svg(shot: Dict[str, Any], is_portrait: bool = True) -> str:
    """Build a lightweight 2.5D floating visual diagram SVG in the upper stage when no full-card overlay is active."""
    ov = shot.get("overlayType") or "none"
    if ov in FULL_CARD_OVERLAYS or (shot.get("hookStyle") and shot.get("hookStyle") != "none"):
        return ""
    title = re.sub(r"[<>\"'&]", "", (shot.get("title") or "").strip())[:24]
    callout = re.sub(r"[<>\"'&]", "", (shot.get("calloutText") or "").strip())[:14]
    text = f"{title} {shot.get('narration', '')}".lower()
    vw, vh = (1080, 1920) if is_portrait else (1920, 1080)
    cx = vw // 2
    cy = 340 if is_portrait else 230

    if any(kw in text for kw in ("phát sáng", "ánh sáng", "photon", "glow", "light", "hào quang")):
        return (
            f'<svg viewBox="0 0 {vw} {vh}" xmlns="http://www.w3.org/2000/svg">'
            f'<g transform="translate({cx},{cy})">'
            f'<circle r="118" fill="#fef08a" fill-opacity="0.22" stroke="#facc15" stroke-width="5" stroke-dasharray="14 10"/>'
            f'<circle r="74" fill="#fef9c3" fill-opacity="0.38" stroke="#111827" stroke-width="6"/>'
            f'<text y="12" text-anchor="middle" font-size="38" font-weight="900" fill="#111827" font-family="Segoe UI, sans-serif">{callout or "PHOTON"}</text>'
            f'</g></svg>'
        )
    if any(kw in text for kw in ("mạch máu", "trái đất", "quấn quanh", "vòng", "km", "orbit", "earth")):
        return (
            f'<svg viewBox="0 0 {vw} {vh}" xmlns="http://www.w3.org/2000/svg">'
            f'<g transform="translate({cx},{cy})">'
            f'<circle r="78" fill="#38bdf8" stroke="#111827" stroke-width="7"/>'
            f'<ellipse rx="148" ry="44" fill="none" stroke="#ef4444" stroke-width="8" stroke-dasharray="18 10" transform="rotate(-14)"/>'
            f'<rect x="-110" y="96" width="220" height="54" rx="14" fill="#fffaf0" stroke="#111827" stroke-width="5"/>'
            f'<text y="133" text-anchor="middle" font-size="30" font-weight="900" fill="#dc2626" font-family="Segoe UI, sans-serif">{callout or "2.5 VÒNG"}</text>'
            f'</g></svg>'
        )
    if any(kw in text for kw in ("não", "tế bào", "glymphatic", "da chết", "vi khuẩn", "dna", "cell", "brain")):
        return (
            f'<svg viewBox="0 0 {vw} {vh}" xmlns="http://www.w3.org/2000/svg">'
            f'<g transform="translate({cx},{cy})">'
            f'<rect x="-165" y="-70" width="330" height="140" rx="24" fill="#fffaf0" fill-opacity="0.92" stroke="#111827" stroke-width="6"/>'
            f'<circle cx="-92" cy="0" r="38" fill="#f472b6" stroke="#111827" stroke-width="5"/>'
            f'<circle cx="-82" cy="-8" r="10" fill="#fbcfe8"/>'
            f'<text x="36" y="-6" text-anchor="middle" font-size="32" font-weight="900" fill="#111827" font-family="Segoe UI, sans-serif">{callout or title or "SINH HỌC"}</text>'
            f'<text x="36" y="30" text-anchor="middle" font-size="22" font-weight="700" fill="#475569" font-family="Segoe UI, sans-serif">{title[:18]}</text>'
            f'</g></svg>'
        )
    return ""


def _sanitize_storyboard_dict(raw: Any) -> Dict[str, Any]:
    if not isinstance(raw, dict):
        return {}
    out: Dict[str, Any] = {}
    for key in (
        "backgroundNote",
        "emotionNote",
        "actionNote",
        "visualDetail",
        "focalPoint",
        "backgroundPrompt",
    ):
        val = raw.get(key)
        if isinstance(val, str) and val.strip():
            out[key] = val.strip()[:400]
    intensity = raw.get("emotionIntensity")
    if intensity in EMOTION_INTENSITIES:
        out["emotionIntensity"] = intensity
    if raw.get("cameraFraming") in CAMERA_FRAMINGS:
        out["cameraFraming"] = raw["cameraFraming"]
    if raw.get("lightingMood") in LIGHTING_MOODS:
        out["lightingMood"] = raw["lightingMood"]
    if raw.get("atmosphere") in ATMOSPHERE_OVERRIDES:
        out["atmosphere"] = raw["atmosphere"]
    return out


def normalize_and_autofill_shots(data: Dict[str, Any]) -> Dict[str, Any]:
    prev_pose = None
    prev_exp = None
    for idx, s in enumerate(data.get("shots", []), start=1):
        s["id"] = s.get("id") or f"SH{idx:03d}"
        s["badge"] = s.get("badge") or s["id"]
        if not s.get("durationInFrames"):
            s["durationInFrames"] = 120
        if s.get("background") not in BACKGROUNDS:
            s["background"] = BACKGROUNDS[(idx - 1) % len(BACKGROUNDS)]
        if s.get("character") not in CHARACTERS:
            s["character"] = pick_best_character_for_shot(s, idx - 1)
        if s.get("pose") not in POSES:
            s["pose"] = POSES[idx % len(POSES)]
        if s.get("expression") not in EXPRESSIONS:
            s["expression"] = EXPRESSIONS[idx % len(EXPRESSIONS)]
        if s.get("prop") not in PROPS:
            s["prop"] = "none"
        if s.get("action") not in ACTIONS:
            s["action"] = "none"

        sec = s.get("secondCharacter")
        if sec not in (["none"] + CHARACTERS):
            s["secondCharacter"] = "none"
        if s.get("secondPose") not in POSES:
            s["secondPose"] = "idle"
        if s.get("secondExpression") not in EXPRESSIONS:
            s["secondExpression"] = "neutral"

        if "cameraFraming" in s and s["cameraFraming"] not in CAMERA_FRAMINGS:
            s["cameraFraming"] = "medium"
        if "hookStyle" in s and s["hookStyle"] not in HOOK_STYLES:
            s["hookStyle"] = "none"
        if idx == 1 and not s.get("hookStyle"):
            s["hookStyle"] = infer_hook_style_from_shot(s, data.get("title", ""))
        if "visualStyle" in s and s["visualStyle"] not in VISUAL_STYLES:
            s["visualStyle"] = "classic"
        if "foregroundParallax" in s and s["foregroundParallax"] not in FOREGROUND_PARALLAX:
            s["foregroundParallax"] = "none"
        if "floatingPopup" in s:
            s["floatingPopup"] = (str(s.get("floatingPopup") or "")).strip()[:24]
        if "lightingMood" in s and s["lightingMood"] not in LIGHTING_MOODS:
            s["lightingMood"] = "neutral"
        if "atmosphere" in s and s["atmosphere"] not in ATMOSPHERE_OVERRIDES:
            s["atmosphere"] = "auto"
        if "cameraZoom" in s:
            s["cameraZoom"] = _clamp_zoom(s.get("cameraZoom"), 1.06)
        if "accentColor" in s:
            s["accentColor"] = _sanitize_hex_color(s.get("accentColor"), "#243354")
        if "interaction" in s and s["interaction"] not in INTERACTIONS:
            s["interaction"] = "none"
        for bkey in ("speechBubble1", "speechBubble2"):
            if bkey in s:
                s[bkey] = (str(s.get(bkey) or "")).strip()[:40]
        if "extraCharacters" in s:
            cleaned_extra = _sanitize_extra_characters(s.get("extraCharacters"))
            if cleaned_extra:
                s["extraCharacters"] = cleaned_extra
            else:
                s.pop("extraCharacters", None)
        if "storyboard" in s:
            cleaned_sb = _sanitize_storyboard_dict(s.get("storyboard"))
            if cleaned_sb:
                s["storyboard"] = cleaned_sb
            else:
                s.pop("storyboard", None)

        # Avoid two consecutive shots having the exact same pose & expression
        if s["pose"] == prev_pose and s["expression"] == prev_exp:
            s["pose"] = random.choice([p for p in POSES if p != prev_pose])
            s["expression"] = random.choice([e for e in EXPRESSIONS if e != prev_exp])
        prev_pose = s["pose"]
        prev_exp = s["expression"]
    return data


def auto_diversify_shots(project: Dict[str, Any]) -> Dict[str, Any]:
    framing_cycle = [
        "wide",
        "medium",
        "close_up",
        "low_angle",
        "extreme_close_up",
        "over_shoulder",
    ]
    for idx, s in enumerate(project.get("shots", []), start=1):
        s["character"] = pick_best_character_for_shot(s, idx - 1)
        s["pose"] = random.choice([p for p in POSES if p != "fall"])
        s["expression"] = random.choice(EXPRESSIONS)
        if idx > 1:
            has_two = bool(s.get("secondCharacter") and s.get("secondCharacter") != "none")
            picked = framing_cycle[(idx - 2) % len(framing_cycle)]
            if picked == "low_angle" and has_two:
                picked = "over_shoulder"
            elif picked == "over_shoulder" and not has_two:
                picked = "low_angle"
            s["cameraFraming"] = picked
        bg = s.get("background", "dark_studio")
        pool = SCENE_CHARACTER_MAP.get(bg, CHARACTERS)
        if idx % 4 == 0 and (not s.get("secondCharacter") or s.get("secondCharacter") == "none"):
            sec_choices = [c for c in pool if c != s["character"]] or [c for c in CHARACTERS if c != s["character"]]
            s["secondCharacter"] = random.choice(sec_choices)
            s["secondPose"] = random.choice(["wave", "think", "point", "shrug", "shock"])
            s["secondExpression"] = random.choice(EXPRESSIONS)
    normalize_and_autofill_shots(project)
    save_project(project)
    return project


# ---------------------------------------------------------------------------
# Shot Storyboard Analyzer (Story-aligned Background, Emotion, Action, Detail)
# ---------------------------------------------------------------------------

KEYWORD_BACKGROUND_HINTS: List[Tuple[Tuple[str, ...], str, str, str]] = [
    # (keywords, background, lightingMood, atmosphere)
    (("mạch máu", "hồng cầu", "dạ dày", "bao tử", "niêm mạc", "axit", "tế bào", "nội tạng", "glymphatic", "dịch não", "bloodstream", "stomach", "cell", "organ", "inside body"), "human_body_inside", "dramatic_contrast", "sparkles"),
    (("bệnh viện", "bác sĩ", "y tế", "xương", "cột sống", "đĩa đệm", "khám", "phẫu thuật", "hospital", "medical", "doctor", "bone", "spine", "x-ray"), "hospital_room", "soft_pastel", "none"),
    (("bảo tàng", "triển lãm", "hiện vật", "kiệt tác", "di sản", "museum", "exhibit", "artifact"), "museum_hall", "warm_golden", "warm_dust"),
    (("trung cổ", "làng cổ", "hiệp sĩ", "châu âu cổ", "medieval", "knight", "feudal"), "medieval_village", "warm_golden", "warm_dust"),
    (("hẻm núi", "đá tự chạy", "thung lũng chết", "vách đá", "canyon", "mesa", "death valley"), "desert_canyon", "warm_golden", "warm_dust"),
    (("bão sét", "tia sét", "sấm sét", "điện áp", "sét đánh", "lightning", "thunderstorm", "voltage"), "thunder_peaks", "dramatic_contrast", "rain"),
    (("fishing", "angler", "fishing rod", "fish", "bait", "fishing hook", "lake", "pier", "câu cá", "cần câu", "con cá", "phao câu", "mồi câu", "hồ câu", "ao cá", "釣り", "魚"), "fishing_lake", "misty_dawn", "sparkles"),
    (("sunset pier", "evening fishing", "hoàng hôn câu", "chiều tà", "bến đò"), "fishing_pier_sunset", "warm_golden", "warm_dust"),
    (("cave", "stone age", "prehistoric", "caveman", "mammoth", "hang động", "tiền sử", "đá cổ", "洞窟", "石器"), "prehistoric_cave", "warm_golden", "embers"),
    (("forest", "jungle", "wood", "tree", "hunt", "rừng", "cây", "săn bắn", "森", "林"), "forest", "misty_dawn", "warm_dust"),
    (("volcano", "lava", "eruption", "fire", "flame", "núi lửa", "lửa", "cháy", "火山", "炎"), "volcano", "dramatic_contrast", "embers"),
    (("snow", "winter", "ice", "freeze", "cold", "mountain", "tuyết", "lạnh", "băng", "núi", "雪", "氷"), "snowy_mountain", "cool_night", "snow"),
    (("storm", "thunder", "rain", "dark", "danger", "bão", "mưa", "sấm", "nguy hiểm", "嵐", "雨"), "stormy_night", "cool_night", "rain"),
    (("ocean", "sea", "beach", "island", "boat", "ship", "biển", "đại dương", "thuyền", "đảo", "海", "船"), "ocean_beach", "warm_golden", "sparkles"),
    (("underwater", "deep sea", "dive", "swim", "dưới nước", "lặn", "đáy biển", "深海"), "deep_underwater", "cool_night", "sparkles"),
    (("desert", "pyramid", "egypt", "sand", "sa mạc", "kim tự tháp", "cát", "砂漠", "ピラミッド"), "desert_pyramids", "warm_golden", "warm_dust"),
    (("ruin", "ancient", "empire", "roman", "greek", "tàn tích", "cổ đại", "đế chế", "遺跡", "古代"), "ancient_ruins", "warm_golden", "warm_dust"),
    (("temple", "shrine", "monk", "zen", "chùa", "đền", "thiền", "寺", "神社"), "japanese_temple", "misty_dawn", "warm_dust"),
    (("samurai", "castle", "shogun", "katana", "lâu đài", "võ sĩ", "城", "侍", "将軍"), "samurai_castle", "dramatic_contrast", "embers"),
    (("bamboo", "ninja", "stealth", "tre", "trúc", "竹", "忍者"), "bamboo_grove", "misty_dawn", "warm_dust"),
    (("edo", "village", "market", "street", "phố cổ", "làng", "chợ", "江戸", "町"), "edo_street", "warm_golden", "warm_dust"),
    (("space", "cosmos", "galaxy", "star", "universe", "vũ trụ", "thiên hà", "ngôi sao", "宇宙", "星"), "space_cosmos", "neon_cyber", "sparkles"),
    (("mars", "planet", "astronaut", "hành tinh", "sao hỏa", "火星"), "mars_surface", "warm_golden", "warm_dust"),
    (("ai", "cyber", "matrix", "code", "hack", "digital", "mạng", "số hóa", "lập trình", "サイバー"), "cyber_matrix", "neon_cyber", "sparkles"),
    (("server", "data", "cloud", "database", "máy chủ", "dữ liệu", "サーバー"), "server_room", "neon_cyber", "vignette_focus"),
    (("lab", "science", "experiment", "dna", "chemical", "phòng thí nghiệm", "khoa học", "実験", "科学"), "science_lab", "cool_night", "sparkles"),
    (("office", "work", "boss", "salary", "company", "văn phòng", "công ty", "làm việc", "会社", "オフィス"), "office_desk", "neutral", "auto"),
    (("school", "class", "exam", "teacher", "study", "trường", "lớp", "học", "thi", "学校", "授業"), "classroom", "soft_pastel", "warm_dust"),
    (("library", "book", "history", "read", "archive", "thư viện", "sách", "lịch sử", "図書館", "歴史"), "library_hall", "warm_golden", "warm_dust"),
    (("cafe", "coffee", "tea", "chat", "cà phê", "quán", "trà", "カフェ", "コーヒー"), "cafe_shop", "warm_golden", "warm_dust"),
    (("subway", "train", "commute", "station", "tàu điện", "ga", "地下鉄", "駅"), "subway_station", "cool_night", "speed_lines"),
    (("tokyo", "city", "night", "neon", "thành phố", "đêm", "東京", "夜景"), "tokyo_night", "neon_cyber", "sparkles"),
    (("rooftop", "skyline", "sunset", "sân thượng", "hoàng hôn", "屋上"), "rooftop_city", "warm_golden", "warm_dust"),
    (("bedroom", "sleep", "dream", "wake", "phòng ngủ", "ngủ", "mơ", "寝室"), "cozy_bedroom", "soft_pastel", "warm_dust"),
    (("factory", "industry", "machine", "manufacture", "nhà máy", "công nghiệp", "máy móc", "工場"), "factory_floor", "dramatic_contrast", "embers"),
    (("court", "law", "judge", "trial", "justice", "tòa án", "luật", "xét xử", "裁判"), "courtroom_stage", "dramatic_contrast", "vignette_focus"),
    (("supermarket", "shop", "buy", "price", "store", "siêu thị", "mua sắm", "giá", "スーパー"), "supermarket", "neutral", "auto"),
    (("apocalypse", "collapse", "war", "disaster", "destroy", "tận thế", "sụp đổ", "thảm họa", "chiến tranh", "崩壊", "戦争"), "apocalypse_city", "dramatic_contrast", "embers"),
    (("blueprint", "plan", "design", "system", "architecture", "bản vẽ", "kế hoạch", "thiết kế", "hệ thống", "設計"), "blueprint", "cool_night", "sparkles"),
    (("savanna", "africa", "wild", "tribe", "thảo nguyên", "bộ lạc", "hoang dã"), "savanna_sunset", "warm_golden", "warm_dust"),
]

KEYWORD_EMOTION_HINTS: List[Tuple[Tuple[str, ...], str, str, str, str]] = [
    # (keywords, expression, pose, intensity, emotionNote)
    (("rùng mình", "kinh hoàng", "ác mộng", "đáng sợ", "ăn mòn", "tan chảy", "terrified", "horrified", "nightmare"), "terrified", "shock", "high", "Visceral chill and horrified disbelief"),
    (("bối rối", "khó hiểu", "lạ lùng", "nghịch lý", "ảo tưởng", "confused", "puzzled", "paradox"), "confused", "facepalm", "medium", "Baffled realization at a counter-intuitive fact"),
    (("hào hứng", "siêu năng lực", "kỳ diệu", "phép màu", "kiệt tác", "excited", "superpower", "miracle", "amazing"), "excited", "hold_up", "high", "Energetic awe and fascination"),
    (("sức mạnh", "cứng gấp", "chịu lực", "xe tải", "bền bỉ", "strong", "muscle", "tough", "concrete"), "smug", "flex", "high", "Proud demonstration of extraordinary strength"),
    (("âm thầm", "lén", "vô hình", "ban đêm", "ngủ sâu", "sneak", "invisible", "silent", "stealth"), "thinking", "sneak", "medium", "Quiet, secretive motion matching hidden phenomena"),
    (("shock", "surprise", "unbelievable", "secret", "twist", "suddenly", "bất ngờ", "sốc", "bí mật", "đột nhiên", "衝撃", "驚"), "shocked", "shock", "high", "Sudden surprise or shocking revelation"),
    (("danger", "fear", "panic", "threat", "deadly", "survive", "nguy hiểm", "sợ", "chết chóc", "sinh tồn", "危険", "恐怖"), "sweat", "run", "high", "Urgent tension and survival pressure"),
    (("angry", "war", "fight", "conflict", "revolt", "furious", "tức giận", "đấu tranh", "xung đột", "chiến đấu", "怒り", "戦"), "angry", "point", "high", "Intense conflict or decisive confrontation"),
    (("sad", "loss", "tragic", "fail", "collapse", "cry", "buồn", "mất mát", "thất bại", "sụp đổ", "悲しい", "失敗"), "sad", "shrug", "medium", "Somber reflection on loss or setback"),
    (("think", "why", "how", "question", "mystery", "analyze", "tại sao", "làm sao", "bí ẩn", "phân tích", "suy nghĩ", "なぜ", "謎"), "thinking", "think", "medium", "Analytical curiosity and problem-solving"),
    (("idea", "discover", "invent", "breakthrough", "smart", "solution", "ý tưởng", "phát minh", "khám phá", "giải pháp", "発見", "発明"), "happy", "point", "high", "Eureka breakthrough and insight"),
    (("win", "success", "rich", "record", "achieve", "celebrate", "thành công", "chiến thắng", "kỷ lục", "ăn mừng", "成功", "勝利"), "laugh", "celebrate", "high", "Triumphant excitement and payoff"),
    (("smug", "trick", "clever", "genius", "hack", "thông minh", "mẹo", "thiên tài", "天才"), "smug", "salute", "medium", "Confident, clever realization"),
    (("read", "study", "history", "record", "book", "đọc", "nghiên cứu", "lịch sử", "sách", "本", "歴史"), "neutral", "reading", "low", "Focused storytelling and exposition"),
]

KEYWORD_PROP_HINTS: List[Tuple[Tuple[str, ...], str]] = [
    (("não", "ý thức", "trí tuệ", "thần kinh", "glymphatic", "brain", "mind", "neuron"), "brain"),
    (("tim", "mạch máu", "máu", "nhịp đập", "cơ thể sống", "heart", "blood", "pulse"), "heart"),
    (("dna", "gen", "di truyền", "sinh học", "tiến hóa", "tế bào", "gene", "biology", "cell"), "dna_helix"),
    (("vi khuẩn", "hiển vi", "bụi", "da chết", "photon", "phân tử", "microscope", "bacteria", "dust", "molecule"), "microscope"),
    (("sét", "điện", "50hz", "60hz", "năng lượng", "tia", "lightning", "electricity", "frequency"), "lightning_bolt"),
    (("khiên", "bảo vệ", "niêm mạc", "tái tạo", "miễn dịch", "chống lại", "shield", "protect", "immune", "armor"), "shield"),
    (("fire", "cook", "warm", "burn", "flame", "lửa", "nấu", "sưởi", "火"), "fire"),
    (("hunt", "spear", "weapon", "fight", "săn", "giáo", "vũ khí", "槍"), "spear"),
    (("time", "year", "century", "hour", "wait", "thời gian", "năm", "thế kỷ", "giờ", "時間", "年"), "clock"),
    (("idea", "smart", "invent", "discover", "think", "ý tưởng", "phát minh", "sáng kiến", "アイデア"), "lightbulb"),
    (("money", "coin", "gold", "rich", "cost", "pay", "tiền", "vàng", "giàu", "chi phí", "お金"), "coins"),
    (("grow", "rise", "boom", "increase", "profit", "tăng", "bùng nổ", "lợi nhuận", "成長", "増加"), "chart_up"),
    (("drop", "crash", "decline", "fall", "crisis", "giảm", "sụp", "khủng hoảng", "下落", "減少"), "chart_down"),
    (("history", "ancient", "law", "document", "scroll", "lịch sử", "cổ", "tài liệu", "cuộn giấy", "歴史"), "scroll"),
    (("samurai", "sword", "katana", "duel", "kiếm", "võ sĩ", "刀"), "katana"),
    (("factory", "industry", "build", "machine", "nhà máy", "công nghiệp", "工場"), "factory"),
    (("rocket", "space", "launch", "mars", "tên lửa", "vũ trụ", "phóng", "ロケット"), "rocket"),
    (("announce", "news", "viral", "shout", "public", "thông báo", "tin tức", "lan truyền", "発表"), "megaphone"),
    (("computer", "code", "ai", "online", "app", "máy tính", "lập trình", "ứng dụng", "パソコン"), "laptop"),
    (("clue", "mystery", "search", "inspect", "research", "bí ẩn", "tìm kiếm", "điều tra", "調査"), "magnifying_glass"),
    (("world", "global", "earth", "country", "continent", "thế giới", "toàn cầu", "trái đất", "世界"), "globe"),
    (("win", "best", "champion", "prize", "success", "chiến thắng", "giải thưởng", "đỉnh cao", "優勝"), "trophy"),
    (("coffee", "cafe", "morning", "break", "cà phê", "buổi sáng", "コーヒー"), "coffee_cup"),
    (("teach", "school", "explain", "formula", "dạy", "giải thích", "công thức", "黒板"), "blackboard"),
    (("cat", "pet", "animal", "mèo", "thú cưng", "猫"), "cat"),
]

KEYWORD_ACTION_HINTS: List[Tuple[Tuple[str, ...], str]] = [
    (("dịch chuyển", "biến mất", "tàng hình", "tức thời", "teleport", "vanish", "instant"), "teleport"),
    (("lơ lửng", "không trọng lực", "trôi nổi", "vũ trụ", "bụi lơ lửng", "float", "zero gravity", "weightless"), "float_space"),
    (("300kg", "300 ký", "đẩy", "tảng đá", "sức nặng", "nén", "xe tải", "heavy", "boulder", "push", "crush"), "push_heavy"),
    (("boat", "ship", "voyage", "sail", "thuyền", "tàu", "ra khơi", "船"), "sail_map"),
    (("escape", "flee", "chase", "run away", "chạy trốn", "đuổi", "逃げる"), "run_away"),
    (("climb", "mountain", "struggle up", "peak", "leo", "đỉnh núi", "登る"), "climb_up"),
    (("walk", "journey", "travel", "migrate", "đi bộ", "hành trình", "di cư", "歩く", "旅"), "walk_across"),
    (("car", "drive", "road", "highway", "lái xe", "ô tô", "車"), "drive_car"),
    (("swim", "dive", "ocean", "bơi", "lặn", "泳ぐ"), "swim_ocean"),
    (("drop", "parachute", "fall from sky", "nhảy dù", "rơi từ trên cao"), "parachute_drop"),
    (("rocket", "launch", "orbit", "space", "phóng tên lửa", "vũ trụ", "ロケット"), "rocket_launch"),
    (("fly", "plane", "flight", "air", "máy bay", "bay", "飛行機"), "fly_plane"),
]

BG_ACCENT_COLORS: Dict[str, str] = {
    "dark_studio": "#243354",
    "prehistoric_cave": "#9a3412",
    "forest": "#166534",
    "volcano": "#b91c1c",
    "snowy_mountain": "#1d4ed8",
    "stormy_night": "#312e81",
    "ocean_beach": "#0284c7",
    "deep_underwater": "#0f766e",
    "desert_pyramids": "#b45309",
    "ancient_ruins": "#92400e",
    "japanese_temple": "#991b1b",
    "samurai_castle": "#7c2d12",
    "bamboo_grove": "#15803d",
    "edo_street": "#a16207",
    "space_cosmos": "#4338ca",
    "mars_surface": "#c2410c",
    "cyber_matrix": "#0e7490",
    "server_room": "#1e3a8a",
    "science_lab": "#0369a1",
    "tokyo_night": "#6d28d9",
    "apocalypse_city": "#7f1d1d",
    "human_body_inside": "#be123c",
    "hospital_room": "#0284c7",
    "museum_hall": "#b45309",
    "medieval_village": "#92400e",
    "desert_canyon": "#c2410c",
    "thunder_peaks": "#4338ca",
}


def _pick_non_repeating(candidates: List[str], prev_value: Optional[str], fallback_pool: List[str], idx: int) -> str:
    for c in candidates:
        if c and c != prev_value:
            return c
    filtered = [x for x in fallback_pool if x != prev_value]
    if not filtered:
        return fallback_pool[0]
    return filtered[idx % len(filtered)]


def _build_env_background_prompt(
    background: str,
    lighting_mood: str,
    title: str,
    background_note: str,
    visual_detail: str,
    style_bible: str = "",
    narration: str = "",
) -> str:
    bg_label = background.replace("_", " ")
    mood_label = lighting_mood.replace("_", " ")
    style = (style_bible or DEFAULT_STYLE_BIBLE_25D).strip()
    parts = [
        f"Environment setting: {bg_label} ({mood_label} lighting)",
    ]
    if title or narration:
        context_hint = f"{title}. {narration}".strip(". ")[:150]
        parts.append(f"Visual context matching topic: {context_hint}")
    if background_note:
        parts.append(background_note)
    if visual_detail:
        parts.append(visual_detail)
    parts.append(style)
    parts.append("environment scenery only, strictly no people, no characters, no text, no letters, no watermark")
    return ". ".join(p.strip().rstrip(".") for p in parts if p and p.strip())


def analyze_shot_storyboard_deterministic(project: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    """Deterministic, zero-API-key storyboard analyzer that inspects title, narration,
    overall topic, and neighboring shots to produce renderable visual suggestions."""
    shots = project.get("shots", [])
    topic = (project.get("title") or "").strip()
    style_bible = get_effective_style_bible(project)
    is_portrait = int(project.get("height", 1080)) > int(project.get("width", 1920))
    if not shots:
        return {}

    # Choose a recurring lead character for story continuity
    lead_text = f"{topic} " + " ".join(
        f"{s.get('title', '')} {s.get('narration', '')}" for s in shots[:3]
    )
    lead_char = pick_best_character_for_shot({"title": topic, "narration": lead_text}, 0)

    suggestions: Dict[str, Dict[str, Any]] = {}
    prev_bg: Optional[str] = None
    prev_pose: Optional[str] = None
    prev_prop: Optional[str] = None
    prev_framing: Optional[str] = None
    prev_action: Optional[str] = None

    total = len(shots)
    for idx, shot in enumerate(shots):
        shot_id = shot.get("id") or f"SH{idx + 1:03d}"
        title = (shot.get("title") or "").strip()
        narration = (shot.get("narration") or "").strip()
        text = f"{title} {narration}".lower()
        full_context = f"{topic} {title} {narration}".lower()

        # 1. Background, lighting, atmosphere
        bg_candidates: List[str] = []
        lighting = "neutral"
        atmosphere = "auto"
        for kws, bg_name, mood_name, atm_name in KEYWORD_BACKGROUND_HINTS:
            if _has_any_kw(text, kws):
                bg_candidates.append(bg_name)
                if lighting == "neutral":
                    lighting = mood_name
                if atmosphere == "auto":
                    atmosphere = atm_name
        if not bg_candidates:
            for kws, bg_name, mood_name, atm_name in KEYWORD_BACKGROUND_HINTS:
                if _has_any_kw(full_context, kws):
                    bg_candidates.append(bg_name)
                    if lighting == "neutral":
                        lighting = mood_name
                    if atmosphere == "auto":
                        atmosphere = atm_name
                    break

        if idx == 0:
            is_action_shock = any(
                kw in text
                for kw in ("explosion", "war", "crash", "collapse", "die", "deadly", "chết", "nổ", "chiến tranh", "破滅", "崩壊")
            )
            is_mystery = any(
                kw in text
                for kw in ("secret", "rule", "why", "never", "hidden", "mystery", "bí mật", "đừng", "tại sao", "quy tắc", "謎", "秘密")
            )
            lighting = "dramatic_contrast" if (is_action_shock or is_mystery) else "warm_golden"
            atmosphere = "speed_lines" if is_action_shock else "vignette_focus"
            if not bg_candidates:
                bg_candidates.append("stormy_night" if is_action_shock else "dark_studio")

        if shot.get("background") in BACKGROUNDS and shot.get("background") != prev_bg and not bg_candidates:
            bg_candidates.append(shot["background"])
        chosen_bg = _pick_non_repeating(bg_candidates, prev_bg, BACKGROUNDS, idx)

        # 2. Emotion -> expression, pose, intensity
        expr = "neutral"
        pose = "idle"
        intensity = "medium"
        emotion_note = "Engaged narrative delivery matching the story beat"
        for kws, exp_name, pose_name, int_level, note in KEYWORD_EMOTION_HINTS:
            if _has_any_kw(text, kws):
                expr = exp_name
                pose = pose_name
                intensity = int_level
                emotion_note = note
                break
        if idx == 0:
            if expr in ("neutral", "happy"):
                expr, pose, intensity = ("shocked", "shock", "high") if atmosphere == "speed_lines" else ("thinking", "think", "medium")
                emotion_note = "Curiosity-gap cold-open hook inviting the viewer to uncover the answer"
            else:
                intensity = "high"
        elif idx == total - 1 and expr == "neutral":
            expr, pose, intensity = "smug", "point", "high"
            emotion_note = "Memorable discovery payoff"

        if pose == prev_pose:
            alt_poses = [p for p in ("point", "think", "walk", "wave", "shrug", "celebrate", "reading") if p != prev_pose]
            pose = alt_poses[idx % len(alt_poses)]

        # 3. Character & interaction
        specific_char = pick_best_character_for_shot(shot, idx)
        # Keep lead character consistent unless narration strongly implies another role
        has_specific_kw = any(_has_any_kw(text, kws) for kws, _ in KEYWORD_CHARACTER_HINTS)
        chosen_char = specific_char if has_specific_kw else lead_char

        dialogue_kws = ("people", "they", "group", "team", "friend", "enemy", "vs", "versus", "talk", "ask", "debate", "cãi nhau", "đối thoại", "nhóm", "mọi người")
        second_char = "none"
        second_pose = "idle"
        second_expr = "neutral"
        chosen_interaction = "none"
        speech_b1 = ""
        speech_b2 = ""
        if _has_any_kw(text, dialogue_kws):
            pool = [c for c in SCENE_CHARACTER_MAP.get(chosen_bg, CHARACTERS) if c != chosen_char]
            second_char = pool[idx % len(pool)] if pool else "modern_boy"
            second_pose = "think" if pose != "think" else "point"
            second_expr = "shocked" if intensity == "high" else "thinking"
            if any(kw in text for kw in ("argue", "fight", "conflict", "vs", "versus", "enemy", "tranh cãi", "xung đột")):
                chosen_interaction = "argue"
                speech_b1, speech_b2 = "?!", "!!"
            elif any(kw in text for kw in ("buy", "sell", "pay", "trade", "give", "money", "mua", "bán", "trao", "tiền")):
                chosen_interaction = "handover"
                speech_b1, speech_b2 = "Here!", "Thanks!"
            elif any(kw in text for kw in ("win", "success", "celebrate", "team", "thành công", "ăn mừng")):
                chosen_interaction = "celebrate"
                speech_b1, speech_b2 = "Yes!", "Awesome!"
            elif any(kw in text for kw in ("escape", "chase", "run", "panic", "chạy", "đuổi")):
                chosen_interaction = "chase"
                speech_b1, speech_b2 = "Run!", "Wait!"
            elif any(kw in text for kw in ("explain", "teach", "why", "how", "giải thích", "tại sao")):
                chosen_interaction = "explain"
                speech_b1, speech_b2 = "Look!", "Aha!"
            else:
                chosen_interaction = "dialogue"
                speech_b1, speech_b2 = "...", "?"

        # 4. Action & Prop
        chosen_action = "none"
        for kws, act_name in KEYWORD_ACTION_HINTS:
            if _has_any_kw(text, kws) and act_name != prev_action:
                chosen_action = act_name
                break

        prop_candidates = [p_name for kws, p_name in KEYWORD_PROP_HINTS if _has_any_kw(text, kws)]
        if chosen_action != "none":
            chosen_prop = "none"
        elif prop_candidates:
            chosen_prop = _pick_non_repeating(prop_candidates, prev_prop, [p for p in PROPS if p != "none"], idx)
        else:
            fallback_props = ["lightbulb", "scroll", "clock", "globe", "magnifying_glass", "blackboard", "coffee_cup"]
            chosen_prop = _pick_non_repeating([], prev_prop, fallback_props, idx)

        # 5. Camera framing & visual detail (vary near/far dynamically across adjacent shots)
        chosen_hook = "none"
        if idx == 0:
            if atmosphere == "speed_lines":
                chosen_hook = "crash_zoom_hook"
                framing_candidates = ["crash_zoom", "extreme_close_up"]
            elif lighting == "dramatic_contrast":
                chosen_hook = "curiosity_whisper"
                framing_candidates = ["close_up", "extreme_close_up"]
            else:
                chosen_hook = "story_cold_open"
                framing_candidates = ["close_up", "medium"]
            if not speech_b1:
                speech_b1 = "?" if chosen_hook != "crash_zoom_hook" else "?!"
        elif idx == 1:
            framing_candidates = ["pull_back_reveal", "wide"]
        elif chosen_action != "none":
            framing_candidates = ["wide", "low_angle"]
        elif second_char != "none":
            framing_candidates = ["over_shoulder", "wide", "medium"]
        elif intensity == "high":
            framing_candidates = ["extreme_close_up", "crash_zoom", "close_up", "low_angle"]
        else:
            framing_candidates = ["pull_back_reveal", "close_up", "wide", "medium", "low_angle"]
        chosen_framing = _pick_non_repeating(framing_candidates, prev_framing, CAMERA_FRAMINGS, idx)
        zoom_map = {
            "wide": 1.05,
            "medium": 1.08,
            "close_up": 1.22,
            "extreme_close_up": 1.25,
            "crash_zoom": 1.25,
            "pull_back_reveal": 1.04,
            "over_shoulder": 1.12,
            "low_angle": 1.16,
        }
        chosen_zoom = zoom_map.get(chosen_framing, 1.08)

        if intensity == "high" and atmosphere == "auto":
            atmosphere = "speed_lines" if chosen_framing in ("close_up", "low_angle") else "vignette_focus"

        accent_color = BG_ACCENT_COLORS.get(chosen_bg, shot.get("accentColor") or "#243354")
        chosen_parallax = _sanitize_foreground_parallax(chosen_bg, shot.get("foregroundParallax"))
        overlay_type, overlay_title, overlay_subtitle = _infer_overlay_for_shot(shot, idx)
        if shot.get("overlayType") in MIXED_OVERLAY_TYPES and shot.get("overlayType") != "none":
            overlay_type = shot["overlayType"]
            overlay_title = (shot.get("overlayTitle") or overlay_title).strip()
            overlay_subtitle = (shot.get("overlaySubtitle") or overlay_subtitle).strip()

        # Extract a concise callout number/year if present and not already set
        callout_text = (shot.get("calloutText") or "").strip()
        callout_subtext = (shot.get("calloutSubtext") or "").strip()
        if not callout_text:
            num_match = re.search(r"\b(\d{1,4}(?:[.,]\d+)?%?(?:\s*(?:BC|AD|x|K|M|B))?)\b", narration)
            if num_match:
                callout_text = num_match.group(1)
                callout_subtext = title[:28] if title else "Key Fact"

        bg_note = f"{chosen_bg.replace('_', ' ').title()} with {lighting.replace('_', ' ')} lighting for '{title or shot_id}'."
        action_note = (
            f"Execute '{chosen_action.replace('_', ' ')}' movement tied to narration."
            if chosen_action != "none"
            else (
                f"{chosen_char.replace('_', ' ')} ({pose}) interacting with {second_char.replace('_', ' ')}."
                if second_char != "none"
                else f"{chosen_char.replace('_', ' ')} performs '{pose}' pose alongside {chosen_prop.replace('_', ' ')}."
            )
        )
        visual_detail = (
            f"{chosen_framing.replace('_', ' ')} framing, {atmosphere.replace('_', ' ')} atmosphere, "
            f"foreground prop '{chosen_prop.replace('_', ' ')}', cohesive 2D cel-shaded depth."
        )
        focal_point = (
            f"{chosen_char.replace('_', ' ')} ({expr}) and '{callout_text}' highlight"
            if callout_text
            else f"{chosen_char.replace('_', ' ')} ({expr}) in {chosen_framing.replace('_', ' ')} shot"
        )
        bg_prompt = _build_env_background_prompt(
            chosen_bg,
            lighting,
            title,
            bg_note,
            visual_detail,
            style_bible=style_bible,
            narration=narration,
        )
        shot_kind = _infer_shot_kind(shot, overlay_type, idx)
        auto_svg = (
            shot.get("customSvg")
            if isinstance(shot.get("customSvg"), str) and shot.get("customSvg").strip()
            else _build_contextual_custom_svg(
                {**shot, "overlayType": overlay_type, "hookStyle": chosen_hook, "calloutText": callout_text},
                is_portrait=is_portrait,
            )
        )

        suggestions[shot_id] = {
            "id": shot_id,
            "shotKind": shot_kind,
            "background": chosen_bg,
            "character": chosen_char,
            "pose": pose,
            "expression": expr,
            "secondCharacter": second_char,
            "secondPose": second_pose,
            "secondExpression": second_expr,
            "prop": chosen_prop,
            "action": chosen_action,
            "interaction": chosen_interaction,
            "speechBubble1": speech_b1,
            "speechBubble2": speech_b2,
            "cameraFraming": chosen_framing,
            "hookStyle": chosen_hook,
            "lightingMood": lighting,
            "atmosphere": atmosphere,
            "cameraZoom": chosen_zoom,
            "accentColor": accent_color,
            "foregroundParallax": chosen_parallax,
            "overlayType": overlay_type,
            "overlayTitle": overlay_title,
            "overlaySubtitle": overlay_subtitle,
            "customSvg": auto_svg,
            "calloutText": callout_text,
            "calloutSubtext": callout_subtext,
            "storyboard": {
                "backgroundNote": bg_note,
                "emotionNote": emotion_note,
                "emotionIntensity": intensity,
                "actionNote": action_note,
                "visualDetail": visual_detail,
                "focalPoint": focal_point,
                "backgroundPrompt": bg_prompt,
                "cameraFraming": chosen_framing,
                "lightingMood": lighting,
                "atmosphere": atmosphere,
            },
            "source": "offline_deterministic",
        }

        prev_bg = chosen_bg
        prev_pose = pose
        prev_prop = chosen_prop if chosen_prop != "none" else prev_prop
        prev_framing = chosen_framing
        prev_action = chosen_action if chosen_action != "none" else None

    return suggestions


def build_storyboard_analysis_prompt(
    project: Dict[str, Any],
    language: str = "English",
    shot_indices: Optional[List[int]] = None,
) -> str:
    shots = project.get("shots", [])
    topic = project.get("title") or "Untitled Video"
    indices = shot_indices if shot_indices is not None else list(range(len(shots)))

    script_lines: List[str] = []
    for i in indices:
        s = shots[i]
        prev_s = shots[i - 1] if i > 0 else None
        next_s = shots[i + 1] if i + 1 < len(shots) else None
        neighbor_info = []
        if prev_s:
            neighbor_info.append(f"prev={prev_s.get('id')}:{prev_s.get('title', '')}")
        if next_s:
            neighbor_info.append(f"next={next_s.get('id')}:{next_s.get('title', '')}")
        neighbors_str = f" ({', '.join(neighbor_info)})" if neighbor_info else ""
        script_lines.append(
            f"- {s.get('id')}: title=\"{s.get('title', '')}\" | narration=\"{s.get('narration', '')}\"{neighbors_str}"
        )

    shots_block = "\n".join(script_lines)
    style_bible = get_effective_style_bible(project)
    is_portrait = int(project.get("height", 1080)) > int(project.get("width", 1920))
    svg_viewbox = "0 0 1080 1920" if is_portrait else "0 0 1920 1080"
    return f"""You are a senior 2.5D animation storyboard director for Remotion explainer videos.
Analyze the full script below and return concrete, story-aligned visual direction for EVERY listed shot.
Notes language: {language} (keep enum keys & backgroundPrompt in English).

Unified 2.5D Project Style Bible (MUST be embedded consistently into every backgroundPrompt):
"{style_bible}"

Overall Topic / Title: "{topic}"
Frame Orientation: {"9:16 Vertical Shorts" if is_portrait else "16:9 Horizontal"} (SVG viewBox="{svg_viewbox}")
Shots to analyze:
{shots_block}

Allowed enum values ONLY:
- shotKind: {SHOT_KINDS} ("visual_explainer" when the sentence focuses on numbers, ratios, mechanisms, timelines, comparisons, or diagrams; "character_action" when the sentence focuses on human reaction, storytelling, or physical movement — alternate them smoothly!)
- background: {BACKGROUNDS}
- character: {CHARACTERS}
- secondCharacter: {["none"] + CHARACTERS}
- pose / secondPose: {POSES}
- expression / secondExpression: {EXPRESSIONS}
- prop: {PROPS}
- action: {ACTIONS}
- interaction: {INTERACTIONS} (When 2+ characters interact, pick one: dialogue, argue, handover, explain, celebrate, chase; add short speechBubble1/speechBubble2 like "?" or "6か月?!")
- cameraFraming: {CAMERA_FRAMINGS} (Alternate near & far dynamically! Use "crash_zoom" or "extreme_close_up" on SH001 hook and key twists, "pull_back_reveal" to unveil context, "wide"/"over_shoulder" for interactions)
- hookStyle: {HOOK_STYLES} (Use "crash_zoom_hook", "spotlight_mystery", or "glitch_shock" on SH001 for an unskippable 3-second cold-open hook!)
- lightingMood: {LIGHTING_MOODS}
- atmosphere: {ATMOSPHERE_OVERRIDES}
- foregroundParallax: {FOREGROUND_PARALLAX} (NEVER use "foliage", "dark_branches", "crossroads_posts", or "roof_eaves" for indoor/studio/lab/space/tech backgrounds; use "none" or "wooden_table" instead!)
- overlayType: {MIXED_OVERLAY_TYPES} (For explainer shots with comparisons, ratios, numbers, causes/effects, or historical facts, pick a fitting overlay like "comparison_split", "grid_counter", "logic_flow", "diagram_bad", "diagram_ok", or "newspaper"!)
- emotionIntensity: {EMOTION_INTENSITIES}

Director rules:
1. Every shot must reflect its own narration and its place in the narrative arc.
2. Cover 4 visual pillars per shot:
   - Background: setting, time/weather, lightingMood, palette (accentColor), and an environment-only backgroundPrompt (single scene, NO people, NO characters, NO text).
   - Emotion: dominant emotion, emotionIntensity, and matching expression + pose.
   - Action: visible filmable action (use Actions enum when movement fits, otherwise expressive pose + prop or secondCharacter interaction).
   - Visual detail: cameraFraming, cameraZoom (1.00-1.25), atmosphere, foregroundParallax (matched strictly to indoor vs outdoor!), overlayType + overlayTitle + overlaySubtitle, focalPoint, and foreground/midground/background composition.
3. Optional customSvg (HIGH IMPACT for explainer shorts!): When a shot describes a concrete diagram, map, shrinking/growing object, clock, split comparison, or visual metaphor that the fixed prop enum cannot express (e.g. brain shrinking to 1/3, Japan 50Hz vs 60Hz map, 9-hour chewing clock), generate a clean, minimal inline `<svg viewBox="0 0 1080 1920">...</svg>` (or `1920 1080` matching orientation) positioned cleanly in the upper/mid safe area (no `<script>`, no event handlers, no giant text blocks). Leave `""` if not needed.
4. Preserve visual variety across adjacent shots: do NOT repeat the same background, pose, prop, cameraFraming, or action on consecutive shots unless narratively intentional, while keeping recurring lead character & art style consistent.

Return ONLY valid JSON with this schema:
{{
  "shots": [
    {{
      "id": "SH001",
      "shotKind": "character_action",
      "background": "dark_studio",
      "character": "samurai",
      "pose": "wave",
      "expression": "happy",
      "secondCharacter": "none",
      "secondPose": "idle",
      "secondExpression": "neutral",
      "prop": "scroll",
      "action": "none",
      "cameraFraming": "medium",
      "lightingMood": "warm_golden",
      "atmosphere": "warm_dust",
      "cameraZoom": 1.08,
      "accentColor": "#243354",
      "foregroundParallax": "wooden_table",
      "overlayType": "none",
      "overlayTitle": "",
      "overlaySubtitle": "",
      "customSvg": "",
      "calloutText": "1945",
      "calloutSubtext": "Turning point",
      "storyboard": {{
        "backgroundNote": "Warm candlelit library setting establishing the historical mystery.",
        "emotionNote": "Intrigued and welcoming delivery.",
        "emotionIntensity": "medium",
        "actionNote": "Host gestures toward an ancient scroll.",
        "visualDetail": "Foreground glowing scroll, midground host, soft dusty light shafts.",
        "focalPoint": "Host expression and scroll",
        "backgroundPrompt": "2D flat vector cartoon background of a grand candlelit wooden library, tall bookshelves, warm golden dust motes, clean cel-shaded art, no people, no characters, no text"
      }}
    }}
  ]
}}"""


def _normalize_single_suggestion(
    raw_item: Dict[str, Any],
    fallback: Dict[str, Any],
    source: str,
) -> Dict[str, Any]:
    out = dict(fallback)
    out["id"] = fallback["id"]
    out["source"] = source

    if raw_item.get("shotKind") in SHOT_KINDS:
        out["shotKind"] = raw_item["shotKind"]
    if raw_item.get("background") in BACKGROUNDS:
        out["background"] = raw_item["background"]
    if raw_item.get("character") in CHARACTERS:
        out["character"] = raw_item["character"]
    if raw_item.get("pose") in POSES:
        out["pose"] = raw_item["pose"]
    if raw_item.get("expression") in EXPRESSIONS:
        out["expression"] = raw_item["expression"]
    if raw_item.get("secondCharacter") in (["none"] + CHARACTERS):
        out["secondCharacter"] = raw_item["secondCharacter"]
    if raw_item.get("secondPose") in POSES:
        out["secondPose"] = raw_item["secondPose"]
    if raw_item.get("secondExpression") in EXPRESSIONS:
        out["secondExpression"] = raw_item["secondExpression"]
    if raw_item.get("prop") in PROPS:
        out["prop"] = raw_item["prop"]
    if raw_item.get("action") in ACTIONS:
        out["action"] = raw_item["action"]
    if raw_item.get("interaction") in INTERACTIONS:
        out["interaction"] = raw_item["interaction"]
    if isinstance(raw_item.get("speechBubble1"), str):
        out["speechBubble1"] = raw_item["speechBubble1"].strip()[:40]
    if isinstance(raw_item.get("speechBubble2"), str):
        out["speechBubble2"] = raw_item["speechBubble2"].strip()[:40]
    if isinstance(raw_item.get("extraCharacters"), list):
        out["extraCharacters"] = _sanitize_extra_characters(raw_item.get("extraCharacters"))
    if raw_item.get("cameraFraming") in CAMERA_FRAMINGS:
        out["cameraFraming"] = raw_item["cameraFraming"]
    if raw_item.get("hookStyle") in HOOK_STYLES:
        out["hookStyle"] = raw_item["hookStyle"]
    if raw_item.get("lightingMood") in LIGHTING_MOODS:
        out["lightingMood"] = raw_item["lightingMood"]
    if raw_item.get("atmosphere") in ATMOSPHERE_OVERRIDES:
        out["atmosphere"] = raw_item["atmosphere"]
    if "cameraZoom" in raw_item:
        out["cameraZoom"] = _clamp_zoom(raw_item.get("cameraZoom"), fallback["cameraZoom"])
    if "accentColor" in raw_item:
        out["accentColor"] = _sanitize_hex_color(raw_item.get("accentColor"), fallback["accentColor"])
    if "foregroundParallax" in raw_item:
        out["foregroundParallax"] = _sanitize_foreground_parallax(out["background"], raw_item.get("foregroundParallax"))
    else:
        out["foregroundParallax"] = _sanitize_foreground_parallax(out["background"], out.get("foregroundParallax"))
    if raw_item.get("overlayType") in MIXED_OVERLAY_TYPES:
        out["overlayType"] = raw_item["overlayType"]
    if isinstance(raw_item.get("overlayTitle"), str):
        out["overlayTitle"] = raw_item["overlayTitle"].strip()[:40]
    if isinstance(raw_item.get("overlaySubtitle"), str):
        out["overlaySubtitle"] = raw_item["overlaySubtitle"].strip()[:80]
    if isinstance(raw_item.get("customSvg"), str):
        cleaned_svg = _sanitize_custom_svg(raw_item["customSvg"])
        if cleaned_svg:
            out["customSvg"] = cleaned_svg
    if isinstance(raw_item.get("calloutText"), str):
        out["calloutText"] = raw_item["calloutText"].strip()[:40]
    if isinstance(raw_item.get("calloutSubtext"), str):
        out["calloutSubtext"] = raw_item["calloutSubtext"].strip()[:60]

    merged_sb = dict(fallback.get("storyboard", {}))
    raw_sb = _sanitize_storyboard_dict(raw_item.get("storyboard"))
    merged_sb.update(raw_sb)
    merged_sb["cameraFraming"] = out["cameraFraming"]
    merged_sb["lightingMood"] = out["lightingMood"]
    merged_sb["atmosphere"] = out["atmosphere"]
    # Ensure backgroundPrompt stays environment-only
    bp = merged_sb.get("backgroundPrompt", "")
    if bp and "no text" not in bp.lower():
        merged_sb["backgroundPrompt"] = f"{bp.rstrip('.')}. No people, no characters, no text."
    out["storyboard"] = merged_sb
    return out


def parse_storyboard_suggestions(
    raw_text: str,
    project: Dict[str, Any],
    source: str = "ai_json",
) -> Dict[str, Dict[str, Any]]:
    """Validate and normalize untrusted AI JSON storyboard output with deterministic fallbacks."""
    parsed = _repair_and_parse_json(raw_text)

    if isinstance(parsed, dict) and isinstance(parsed.get("shots"), list):
        raw_items = parsed["shots"]
    elif isinstance(parsed, list):
        raw_items = parsed
    else:
        raise ValueError("JSON gợi ý storyboard phải là object chứa mảng 'shots' hoặc một mảng JSON.")

    fallbacks = analyze_shot_storyboard_deterministic(project)
    shots = project.get("shots", [])
    by_id: Dict[str, Dict[str, Any]] = {}
    for item in raw_items:
        if isinstance(item, dict) and item.get("id"):
            by_id[str(item["id"]).strip()] = item

    results: Dict[str, Dict[str, Any]] = {}
    prev_bg: Optional[str] = None
    prev_pose: Optional[str] = None
    prev_framing: Optional[str] = None

    for idx, shot in enumerate(shots):
        shot_id = shot.get("id") or f"SH{idx + 1:03d}"
        fb = fallbacks[shot_id]
        raw_item = by_id.get(shot_id)
        if raw_item is None and idx < len(raw_items) and isinstance(raw_items[idx], dict):
            raw_item = raw_items[idx]
        if raw_item is not None:
            norm = _normalize_single_suggestion(raw_item, fb, source=source)
        else:
            norm = dict(fb)

        # Preserve adjacent-shot variety even if AI repeated identical framing/bg/pose
        if norm["background"] == prev_bg and norm["pose"] == prev_pose:
            norm["pose"] = _pick_non_repeating([], prev_pose, POSES, idx)
        if norm["cameraFraming"] == prev_framing and len(shots) > 1:
            norm["cameraFraming"] = _pick_non_repeating([], prev_framing, CAMERA_FRAMINGS, idx)
            norm["storyboard"]["cameraFraming"] = norm["cameraFraming"]

        results[shot_id] = norm
        prev_bg = norm["background"]
        prev_pose = norm["pose"]
        prev_framing = norm["cameraFraming"]

    return results


def analyze_project_storyboard_with_gemini(
    api_key: str,
    project: Dict[str, Any],
    language: str = "English",
    model: str = "gemini-3.5-flash-lite",
) -> Dict[str, Dict[str, Any]]:
    import time
    from google import genai
    from google.genai import types

    shots = project.get("shots", [])
    if not shots:
        raise ValueError("Dự án chưa có shot nào để phân tích.")

    client = genai.Client(api_key=api_key.strip())
    candidates = [model]
    for fallback in (
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
    ):
        if fallback not in candidates:
            candidates.append(fallback)

    def _call_batch(prompt_text: str) -> str:
        last_err: Optional[Exception] = None
        for m in candidates:
            for _ in range(2):
                try:
                    resp = client.models.generate_content(
                        model=m,
                        contents=prompt_text,
                        config=types.GenerateContentConfig(
                            response_mime_type="application/json",
                            max_output_tokens=8192,
                        ),
                    )
                    return resp.text or ""
                except Exception as e:
                    last_err = e
                    msg = str(e)
                    if "503" in msg or "UNAVAILABLE" in msg or "high demand" in msg.lower():
                        time.sleep(2)
                        continue
                    if "404" in msg or "NOT_FOUND" in msg:
                        break
                    raise
        raise RuntimeError(f"Không thể phân tích storyboard bằng Gemini: {last_err}")

    batch_size = 12
    if len(shots) <= batch_size:
        prompt = build_storyboard_analysis_prompt(project, language=language)
        raw = _call_batch(prompt)
        return parse_storyboard_suggestions(raw, project, source="gemini_api")

    # Batched analysis for long scripts (13-80 shots)
    merged_raw_items: List[Dict[str, Any]] = []
    for start in range(0, len(shots), batch_size):
        batch_indices = list(range(start, min(len(shots), start + batch_size)))
        prompt = build_storyboard_analysis_prompt(
            project, language=language, shot_indices=batch_indices
        )
        raw = _call_batch(prompt)
        data = _repair_and_parse_json(raw)
        items = data.get("shots", []) if isinstance(data, dict) else data
        if isinstance(items, list):
            merged_raw_items.extend(x for x in items if isinstance(x, dict))

    return parse_storyboard_suggestions(
        json.dumps({"shots": merged_raw_items}, ensure_ascii=False),
        project,
        source="gemini_api",
    )


def attach_storyboard_suggestions(
    project: Dict[str, Any], suggestions: Dict[str, Dict[str, Any]]
) -> Dict[str, Any]:
    """Attach pending storyboard suggestions to shots without overwriting locked render settings."""
    for idx, shot in enumerate(project.get("shots", [])):
        shot_id = shot.get("id") or f"SH{idx + 1:03d}"
        if shot_id in suggestions:
            shot["storyboardSuggestion"] = suggestions[shot_id]
    save_project(project)
    return project


def apply_storyboard_suggestion_to_shot(
    project: Dict[str, Any], shot_index: int
) -> Dict[str, Any]:
    shots = project.get("shots", [])
    if shot_index < 0 or shot_index >= len(shots):
        return project
    shot = shots[shot_index]
    sug = shot.get("storyboardSuggestion")
    if not isinstance(sug, dict):
        return project

    for key in (
        "shotKind",
        "background",
        "character",
        "pose",
        "expression",
        "secondCharacter",
        "secondPose",
        "secondExpression",
        "prop",
        "action",
        "interaction",
        "speechBubble1",
        "speechBubble2",
        "cameraFraming",
        "hookStyle",
        "lightingMood",
        "atmosphere",
        "cameraZoom",
        "accentColor",
        "foregroundParallax",
        "overlayType",
        "overlayTitle",
        "overlaySubtitle",
    ):
        if key in sug and sug[key] is not None:
            shot[key] = sug[key]

    if isinstance(sug.get("customSvg"), str) and sug["customSvg"].strip():
        cleaned_svg = _sanitize_custom_svg(sug["customSvg"])
        if cleaned_svg:
            shot["customSvg"] = cleaned_svg

    # Enforce indoor/outdoor parallax compatibility even after applying suggestion
    shot["foregroundParallax"] = _sanitize_foreground_parallax(
        shot.get("background", "dark_studio"), shot.get("foregroundParallax")
    )

    if isinstance(sug.get("extraCharacters"), list):
        cleaned_ex = _sanitize_extra_characters(sug["extraCharacters"])
        if cleaned_ex:
            shot["extraCharacters"] = cleaned_ex

    if sug.get("calloutText") and not (shot.get("calloutText") or "").strip():
        shot["calloutText"] = sug["calloutText"]
    if sug.get("calloutSubtext") and not (shot.get("calloutSubtext") or "").strip():
        shot["calloutSubtext"] = sug["calloutSubtext"]
    if isinstance(sug.get("storyboard"), dict):
        shot["storyboard"] = _sanitize_storyboard_dict(sug["storyboard"])

    shot.pop("storyboardSuggestion", None)
    save_project(project)
    return project


def apply_all_storyboard_suggestions(project: Dict[str, Any]) -> Tuple[Dict[str, Any], int]:
    applied = 0
    for idx, shot in enumerate(project.get("shots", [])):
        if isinstance(shot.get("storyboardSuggestion"), dict):
            apply_storyboard_suggestion_to_shot(project, idx)
            applied += 1
    save_project(project)
    return project, applied


def infer_hook_style_from_shot(shot: Dict[str, Any], project_title: str = "") -> str:
    text = f"{project_title} {shot.get('title', '')} {shot.get('narration', '')}".lower()
    if any(
        kw in text
        for kw in ("99%", "wrong", "myth", "vs", "versus", "lie", "most people", "sai lầm", "người nghĩ", "sự thật", "実は", "勘違い")
    ):
        return "split_contrast"
    if re.search(r"\b\d+(?:[.,]\d+)?%|\b(?:19|20)\d{2}\b", text):
        return "stat_counter_hook"
    if any(
        kw in text
        for kw in ("case", "clue", "history", "evidence", "investigate", "bằng chứng", "điều tra", "lịch sử", "hồ sơ", "事件", "証拠")
    ):
        return "evidence_board"
    if any(
        kw in text
        for kw in ("rule", "ghost", "curse", "village", "shadow", "dark", "who", "làng", "ma", "lời nguyền", "đừng", "ngã ba", "ai", "闇", "呪い")
    ):
        return "mystery_silhouette"
    if any(
        kw in text
        for kw in ("explosion", "war", "crash", "collapse", "die", "deadly", "chết", "nổ", "chiến tranh", "破滅", "崩壊", "突然")
    ):
        return "crash_zoom_hook"
    if any(
        kw in text
        for kw in ("glitch", "ai", "cyber", "hack", "matrix", "system", "mạng", "ảo", "サイバー")
    ):
        return "glitch_shock"
    if any(
        kw in text
        for kw in ("why", "secret", "truth", "never", "how", "money", "rich", "tại sao", "bí mật", "tiền", "なぜ", "理由", "秘密", "?")
    ):
        return "curiosity_whisper"
    if shot.get("expression") in ("shocked", "angry"):
        return "crash_zoom_hook"
    return "story_cold_open"


def apply_hook_preference_to_project(
    project: Dict[str, Any], hook_preference: str = "auto"
) -> Dict[str, Any]:
    shots = project.get("shots", [])
    if not shots:
        return project
    chosen = (
        infer_hook_style_from_shot(shots[0], project.get("title", ""))
        if hook_preference == "auto" or hook_preference not in HOOK_STYLES
        else hook_preference
    )
    if chosen == "none":
        shots[0]["hookStyle"] = "none"
        save_project(project)
        return project
    if chosen in ("crash_zoom_hook", "glitch_shock"):
        apply_dramatic_hook_to_first_shot(project)
        shots[0]["hookStyle"] = chosen
        save_project(project)
        return project
    apply_curiosity_hook_to_first_shot(project)
    shots[0]["hookStyle"] = chosen
    save_project(project)
    return project


def apply_auto_hook_from_script(project: Dict[str, Any]) -> Dict[str, Any]:
    return apply_hook_preference_to_project(project, hook_preference="auto")


def apply_curiosity_hook_to_first_shot(project: Dict[str, Any]) -> Dict[str, Any]:
    """Upgrade SH001 into a smooth, intriguing curiosity-gap cold open spanning the full opening line."""
    shots = project.get("shots", [])
    if not shots:
        return project
    s0 = shots[0]
    if not s0.get("durationInFrames"):
        s0["durationInFrames"] = 120
    s0["cameraFraming"] = "close_up"
    s0["hookStyle"] = "curiosity_whisper"
    s0["cameraZoom"] = 1.16
    s0["depthBlur"] = True
    if s0.get("lightingMood") in (None, "neutral"):
        s0["lightingMood"] = "dramatic_contrast"
    if s0.get("atmosphere") in (None, "auto", "speed_lines"):
        s0["atmosphere"] = "vignette_focus"
    if s0.get("expression") in (None, "neutral", "happy"):
        s0["expression"] = "thinking"
    if s0.get("pose") in (None, "idle", "wave"):
        s0["pose"] = "think"
    if not (s0.get("speechBubble1") or "").strip():
        s0["speechBubble1"] = "?"
    if not (s0.get("calloutText") or "").strip():
        proj_title = (project.get("title") or "").strip()
        narration = (s0.get("narration") or "").strip()
        bracket_m = re.search(r"[【\[]([^】\]]+)[】\]]", proj_title)
        if bracket_m:
            s0["calloutText"] = bracket_m.group(1)[:24]
        elif narration:
            s0["calloutText"] = re.split(r"[、,。!?！？]", narration)[0][:24]
        else:
            s0["calloutText"] = (s0.get("title") or "WHY?")[:24]
    if not (s0.get("calloutSubtext") or "").strip():
        narration = (s0.get("narration") or "").strip()
        if narration:
            parts = [p.strip() for p in re.split(r"[、,。!?！？]", narration) if p.strip()]
            if len(parts) > 1:
                s0["calloutSubtext"] = parts[-1][:28]
    if len(shots) > 1 and shots[1].get("cameraFraming") in (None, "medium", "crash_zoom"):
        shots[1]["cameraFraming"] = "pull_back_reveal"
    save_project(project)
    return project


def apply_dramatic_hook_to_first_shot(project: Dict[str, Any]) -> Dict[str, Any]:
    """Upgrade SH001 into a punchy cold-open hook spanning the full opening line."""
    shots = project.get("shots", [])
    if not shots:
        return project
    s0 = shots[0]
    if not s0.get("durationInFrames"):
        s0["durationInFrames"] = 120
    if s0.get("background") in (None, "dark_studio", "office_desk"):
        s0["background"] = "stormy_night"
    s0["cameraFraming"] = "crash_zoom"
    s0["hookStyle"] = "crash_zoom_hook"
    s0["cameraZoom"] = 1.24
    s0["lightingMood"] = "dramatic_contrast"
    s0["atmosphere"] = "speed_lines"
    s0["expression"] = "shocked"
    s0["pose"] = "shock"
    if not (s0.get("speechBubble1") or "").strip():
        s0["speechBubble1"] = "?!"
    if not (s0.get("calloutText") or "").strip():
        proj_title = (project.get("title") or "").strip()
        narration = (s0.get("narration") or "").strip()
        # Extract punchy bracketed hook or first clause
        bracket_m = re.search(r"[【\[]([^】\]]+)[】\]]", proj_title)
        if bracket_m:
            s0["calloutText"] = bracket_m.group(1)[:22]
        elif narration:
            s0["calloutText"] = re.split(r"[、,。!?！？]", narration)[0][:22]
        else:
            s0["calloutText"] = (s0.get("title") or "WAIT A SECOND!")[:22]
    if not (s0.get("calloutSubtext") or "").strip():
        narration = (s0.get("narration") or "").strip()
        if narration:
            parts = [p.strip() for p in re.split(r"[、,。!?！？]", narration) if p.strip()]
            s0["calloutSubtext"] = (parts[-1] if len(parts) > 1 else parts[0])[:28]
    if len(shots) > 1 and shots[1].get("cameraFraming") in (None, "medium", "crash_zoom"):
        shots[1]["cameraFraming"] = "pull_back_reveal"
    save_project(project)
    return project


def apply_chibi_25d_preset(project: Dict[str, Any]) -> Dict[str, Any]:
    """Overhaul project into Professional 2.5D Paper-Diorama style (quá Siêu reference):
    5-plane depth, cream die-cut cutouts, 6-shot framing cadence, foreground occluders,
    storybook LUTs, kinetic 1-3 word captions, and selective 2D explainer inserts."""
    project["renderMode"] = "2.5d"
    project["subtitleStyle"] = "word_pop"
    project["showSubtitles"] = True

    shots = project.get("shots", [])
    framing_grammar = [
        "wide",
        "medium",
        "close_up",
        "low_angle",
        "extreme_close_up",
        "over_shoulder",
    ]
    interior_bgs = {
        "office_desk",
        "classroom",
        "cafe_shop",
        "cozy_bedroom",
        "library_hall",
        "science_lab",
        "courtroom_stage",
    }
    eaves_bgs = {"edo_street", "japanese_temple", "samurai_castle", "ancient_ruins"}
    night_bgs = {"stormy_night", "tokyo_night", "apocalypse_city", "prehistoric_cave"}

    overlay_budget = max(1, len(shots) // 4)
    overlays_used = 0

    for idx, s in enumerate(shots):
        s["visualStyle"] = "chibi_cutout"
        has_two = bool(s.get("secondCharacter") and s.get("secondCharacter") != "none")
        bg = s.get("background") or "dark_studio"
        narration = str(s.get("narration") or "")
        nar_low = narration.lower()

        # 1. Enforce 6-shot framing progression (Shot 0 = punchy hook; others cycle cleanly)
        if idx == 0:
            if s.get("cameraFraming") in (None, "", "wide", "medium"):
                s["cameraFraming"] = "crash_zoom" if s.get("expression") in ("shocked", "angry") else "close_up"
        else:
            picked = framing_grammar[(idx - 1) % len(framing_grammar)]
            if picked == "low_angle" and has_two:
                picked = "over_shoulder"
            elif picked == "over_shoulder" and not has_two:
                picked = "low_angle"
            s["cameraFraming"] = picked

        framing = s["cameraFraming"]
        # 2. Progressive Shallow DOF blur (sharp on wide establishing, bokeh on closer framings)
        s["depthBlur"] = framing in ("close_up", "extreme_close_up", "crash_zoom", "over_shoulder")

        # 3. Scene-matched Foreground Occluders for unmistakable 5-plane 2.5D parallax
        if framing == "over_shoulder":
            s["foregroundParallax"] = "ots_silhouette"
        elif bg in interior_bgs:
            s["foregroundParallax"] = "wooden_table"
        elif bg in eaves_bgs:
            s["foregroundParallax"] = "roof_eaves"
        elif bg in night_bgs:
            s["foregroundParallax"] = "mist"
        else:
            s["foregroundParallax"] = "foliage" if idx % 2 == 0 else "dark_branches"

        # 4. Storybook 4-LUT Lighting cohesion
        if not s.get("lightingMood") or s.get("lightingMood") == "neutral":
            if bg in night_bgs:
                s["lightingMood"] = "cool_night"
            elif idx == 0:
                s["lightingMood"] = "misty_dawn"
            elif idx == len(shots) - 1:
                s["lightingMood"] = "warm_golden"
            elif idx % 3 == 1:
                s["lightingMood"] = "warm_golden"
            else:
                s["lightingMood"] = "dramatic_contrast"

        # 5. Selective 2D Infographic / Explainer Inserts (~15-25% of shots, skip SH001 hook)
        if idx > 0 and overlays_used < overlay_budget and (not s.get("overlayType") or s.get("overlayType") == "none"):
            num_match = re.search(r"\b(\d+(?:[.,]\d+)?%?)\b", narration)
            if num_match:
                s["overlayType"] = "grid_counter"
                s["overlayTitle"] = num_match.group(1)
                s["overlaySubtitle"] = (s.get("title") or "CON SỐ ĐÁNG KINH NGẠC")[:24].upper()
                overlays_used += 1
            elif any(k in nar_low for k in ("quy luật", "bí mật", "tại sao", "vì sao", "nguyên nhân", "luật")):
                s["overlayType"] = "logic_flow"
                s["overlayTitle"] = (s.get("title") or "QUY LUẬT ẨN GIẤU")[:24].upper()
                s["overlaySubtitle"] = (s.get("calloutSubtext") or "")[:44]
                overlays_used += 1
            elif any(k in nar_low for k in ("nhưng", "ngược lại", "sai lầm", "đối lập", "khác hẳn")):
                s["overlayType"] = "comparison_split"
                s["overlayTitle"] = (s.get("calloutText") or "SỰ THẬT")[:22].upper()
                s["overlaySubtitle"] = (s.get("calloutSubtext") or "NHẦM TƯỞNG")[:22].upper()
                overlays_used += 1

    save_project(project)
    return project


def discard_storyboard_suggestions(
    project: Dict[str, Any], shot_index: Optional[int] = None
) -> Dict[str, Any]:
    shots = project.get("shots", [])
    if shot_index is not None:
        if 0 <= shot_index < len(shots):
            shots[shot_index].pop("storyboardSuggestion", None)
    else:
        for s in shots:
            s.pop("storyboardSuggestion", None)
    save_project(project)
    return project


def clear_stale_media_cache() -> None:
    """Remove old per-shot TTS audio, rendered shot MP4s, and previews when loading a new script."""
    ensure_dirs()
    for mp3 in PUBLIC_AUDIO_DIR.glob("*.mp3"):
        mp3.unlink(missing_ok=True)
    shots_cache = OUTPUT_DIR / "shots"
    if shots_cache.exists():
        shutil.rmtree(shots_cache, ignore_errors=True)
    for png in OUTPUT_DIR.glob("preview_*.png"):
        png.unlink(missing_ok=True)


def extract_json_from_text(raw: str, hook_preference: str = "auto") -> Dict[str, Any]:
    data = _repair_and_parse_json(raw)
    if not isinstance(data, dict) or "shots" not in data or not isinstance(data["shots"], list):
        raise ValueError("JSON thiếu danh sách 'shots'.")
    data = normalize_and_autofill_shots(data)
    if hook_preference != "auto" and hook_preference in HOOK_STYLES and data.get("shots"):
        data["shots"][0]["hookStyle"] = hook_preference
    clear_stale_media_cache()
    return data


def list_gemini_models(api_key: str) -> List[str]:
    from google import genai

    client = genai.Client(api_key=api_key.strip())
    models: List[str] = []
    for m in client.models.list():
        name = getattr(m, "name", "") or ""
        if name.startswith("models/"):
            name = name[len("models/"):]
        actions = getattr(m, "supported_actions", None) or []
        if "gemini" in name.lower() and (not actions or "generateContent" in actions):
            models.append(name)
    return sorted(set(models))


def _call_gemini_json(
    client: Any,
    prompt: str,
    candidates: List[str],
) -> Dict[str, Any]:
    import time
    from google.genai import types

    last_err: Optional[Exception] = None
    for m in candidates:
        for _ in range(2):
            try:
                response = client.models.generate_content(
                    model=m,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        max_output_tokens=8192,
                    ),
                )
                return extract_json_from_text(response.text or "")
            except Exception as e:
                last_err = e
                msg = str(e)
                if "503" in msg or "UNAVAILABLE" in msg or "high demand" in msg.lower():
                    time.sleep(2)
                    continue
                if "404" in msg or "NOT_FOUND" in msg:
                    break
                raise
    raise RuntimeError(f"Các model Gemini hiện đang quá tải hoặc không khả dụng: {last_err}")


def generate_project_with_gemini(
    api_key: str,
    topic: str,
    num_shots: int = 8,
    language: str = "English",
    model: str = "gemini-3.5-flash-lite",
    story_mode: str = "explainer_discovery",
    hook_preference: str = "auto",
) -> Dict[str, Any]:
    from google import genai

    client = genai.Client(api_key=api_key.strip())
    candidates = [model]
    for fallback in (
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
    ):
        if fallback not in candidates:
            candidates.append(fallback)

    # Batch into chunks of <= 12 shots to prevent truncated JSON on long scripts
    batch_size = 12
    if num_shots <= batch_size:
        prompt = build_llm_prompt(
            topic=topic,
            num_shots=num_shots,
            language=language,
            story_mode=story_mode,
            hook_preference=hook_preference,
        )
        data = _call_gemini_json(client, prompt, candidates)
        for idx, s in enumerate(data.get("shots", []), start=1):
            s["id"] = f"SH{idx:03d}"
            s["badge"] = s.get("badge") or f"SH{idx:03d}"
        if hook_preference != "auto" and hook_preference in HOOK_STYLES and data.get("shots"):
            data["shots"][0]["hookStyle"] = hook_preference
        clear_stale_media_cache()
        return data

    combined: Optional[Dict[str, Any]] = None
    all_shots: List[Dict[str, Any]] = []
    remaining = num_shots
    part_num = 1
    while remaining > 0:
        cur_count = min(batch_size, remaining)
        prev_context = ""
        if all_shots:
            tail = "\n".join(f"- {x.get('title')}: {x.get('narration')}" for x in all_shots[-5:])
            prev_context = (
                f"\nContinue seamlessly from previous shots (part {part_num}). "
                f"Last 5 shots were:\n{tail}\nDo NOT repeat these; advance the story."
            )
        prompt = (
            build_llm_prompt(
                topic=topic,
                num_shots=cur_count,
                language=language,
                story_mode=story_mode,
                hook_preference=hook_preference if part_num == 1 else "auto",
            )
            + prev_context
        )
        chunk = _call_gemini_json(client, prompt, candidates)
        if combined is None:
            combined = chunk
        all_shots.extend(chunk.get("shots", []))
        remaining -= cur_count
        part_num += 1

    assert combined is not None
    for idx, s in enumerate(all_shots, start=1):
        s["id"] = f"SH{idx:03d}"
        s["badge"] = f"SH{idx:03d}"
    if hook_preference != "auto" and hook_preference in HOOK_STYLES and all_shots:
        all_shots[0]["hookStyle"] = hook_preference
    combined["shots"] = all_shots
    clear_stale_media_cache()
    return combined


def format_youtube_timestamp(total_seconds: float) -> str:
    sec = max(0, int(total_seconds))
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    if h > 0:
        return f"{h:02d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def build_youtube_timestamps(project: Dict[str, Any]) -> str:
    fps = int(project.get("fps", 30)) or 30
    cur_frames = 0
    lines: List[str] = []
    for idx, shot in enumerate(project.get("shots", []), start=1):
        ts = format_youtube_timestamp(cur_frames / fps)
        label = (shot.get("title") or f"Part {idx}").strip()
        lines.append(f"{ts} {label}")
        cur_frames += int(shot.get("durationInFrames", 90))
    return "\n".join(lines)


def generate_youtube_seo_with_gemini(
    api_key: str,
    project: Dict[str, Any],
    language: str = "English",
    model: str = "gemini-3.5-flash-lite",
) -> Dict[str, Any]:
    import time
    from google import genai
    from google.genai import types

    timestamps_block = build_youtube_timestamps(project)
    script_summary = "\n".join(
        f"- {s.get('id')}: {s.get('title')} | {s.get('narration')}"
        for s in project.get("shots", [])
    )

    prompt = f"""You are a YouTube Growth & SEO specialist.
Based on the video project below, generate high-CTR YouTube publishing metadata in {language}.

Video Title Idea: {project.get('title', '')}
Chapters / Timestamps:
{timestamps_block}

Script Summary:
{script_summary}

Return ONLY valid JSON:
{{
  "titles": ["Viral Title Option 1", "Viral Title Option 2", "Viral Title Option 3"],
  "description": "Engaging 2-3 paragraph YouTube description with a call to action.",
  "hashtags": ["#tag1", "#tag2", "#tag3"],
  "tags": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}}"""

    client = genai.Client(api_key=api_key.strip())
    candidates = [model]
    for fallback in (
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
    ):
        if fallback not in candidates:
            candidates.append(fallback)

    last_err: Optional[Exception] = None
    for m in candidates:
        for _ in range(2):
            try:
                response = client.models.generate_content(
                    model=m,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json"
                    ),
                )
                cleaned = re.sub(
                    r",\s*([}\]])",
                    r"\1",
                    (response.text or "").strip(),
                )
                brace = re.search(r"(\{.*\})", cleaned, re.DOTALL)
                if brace:
                    cleaned = brace.group(1)
                return json.loads(cleaned)
            except Exception as e:
                last_err = e
                msg = str(e)
                if "503" in msg or "UNAVAILABLE" in msg or "high demand" in msg.lower():
                    time.sleep(2)
                    continue
                if "404" in msg or "NOT_FOUND" in msg:
                    break
                raise
    raise RuntimeError(f"Không thể tạo SEO YouTube: {last_err}")


def sanitize_folder_name(name: str, max_len: int = 50) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|\r\n\t]+', "_", (name or "video").strip())
    cleaned = re.sub(r"\s+", "_", cleaned).strip("._ ")
    return (cleaned[:max_len] or "video")


def build_youtube_txt_content(
    project: Dict[str, Any], seo_data: Optional[Dict[str, Any]] = None
) -> str:
    seo = seo_data or {}
    titles = seo.get("titles") or [project.get("title", "My Video")]
    desc = (seo.get("description") or project.get("seo_description") or "").strip()
    hashtags = " ".join(seo.get("hashtags") or [])
    tags_list = seo.get("tags") or project.get("seo_tags") or []
    timestamps_text = build_youtube_timestamps(project)

    parts = [
        "=== TIÊU ĐỀ VIDEO (CHỌN 1 DÒNG) ===",
        "\n".join(titles),
        "",
        "=== MÔ TẢ & MỐC THỜI GIAN (TIMESTAMPS) ===",
    ]
    if desc:
        parts.append(desc)
        parts.append("")
    parts.append("⏱️ Timestamps / Chapters:")
    parts.append(timestamps_text)
    if hashtags:
        parts.append("")
        parts.append(hashtags)
    parts.append("")
    parts.append("=== TAGS YOUTUBE ===")
    parts.append(", ".join(tags_list))
    return "\n".join(parts).strip() + "\n"


def package_video_output(
    project: Dict[str, Any],
    video_path: Path,
    seo_data: Optional[Dict[str, Any]] = None,
    existing_folder: Optional[Path] = None,
    thumbnail_path: Optional[Path] = None,
) -> Tuple[Path, Path, Path]:
    ensure_dirs()
    if existing_folder is not None:
        folder = Path(existing_folder)
    else:
        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        slug = sanitize_folder_name(project.get("title") or video_path.stem)
        folder = OUTPUT_DIR / f"{stamp}_{slug}"
    folder.mkdir(parents=True, exist_ok=True)

    target_video = folder / video_path.name
    if video_path.resolve() != target_video.resolve() and video_path.exists():
        shutil.copy2(video_path, target_video)

    if thumbnail_path is not None and Path(thumbnail_path).exists():
        target_thumb = folder / "thumbnail.png"
        if Path(thumbnail_path).resolve() != target_thumb.resolve():
            shutil.copy2(thumbnail_path, target_thumb)

    txt_path = folder / "tieude_mota.txt"
    txt_content = build_youtube_txt_content(project, seo_data=seo_data)
    txt_path.write_text(txt_content, encoding="utf-8")
    return folder, target_video, txt_path


def render_thumbnail_png(
    headline: str,
    subheadline: str = "",
    badge_text: str = "NEW VIDEO",
    background: str = "dark_studio",
    pose: str = "shock",
    expression: str = "shocked",
    prop: str = "lightbulb",
    is_portrait: bool = False,
    out_path: Optional[Path] = None,
) -> Path:
    ensure_dirs()
    target = out_path or (OUTPUT_DIR / "thumbnail.png")
    props_file = OUTPUT_DIR / "thumb_props.json"
    payload = {
        "headline": headline,
        "subheadline": subheadline,
        "badgeText": badge_text,
        "background": background,
        "pose": pose,
        "expression": expression,
        "prop": prop,
        "width": 1080 if is_portrait else 1280,
        "height": 1920 if is_portrait else 720,
    }
    props_file.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")

    cmd = [
        _npx_cmd(),
        "remotion",
        "still",
        "src/index.ts",
        "Thumbnail",
        str(target),
        f"--props={props_file}",
    ]
    if os.name == "nt":
        cmd.append("--gl=angle")
    proc = subprocess.run(
        cmd,
        cwd=str(REMOTION_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Remotion thumbnail failed:\n{proc.stdout[-1500:]}\n{proc.stderr[-1500:]}")
    return target


def remove_white_background(image: Image.Image, threshold: int = 236) -> Image.Image:
    """Flood-fill from outer edges so only outer white background becomes transparent."""
    rgba = image.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()
    visited = set()
    queue = deque()

    def is_bg(r: int, g: int, b: int) -> bool:
        return r >= threshold and g >= threshold and b >= threshold

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = pixels[x, y]
            if is_bg(r, g, b):
                queue.append((x, y))
                visited.add((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if (x, y) not in visited:
                r, g, b, _ = pixels[x, y]
                if is_bg(r, g, b):
                    queue.append((x, y))
                    visited.add((x, y))

    while queue:
        cx, cy = queue.popleft()
        pixels[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visited:
                r, g, b, _ = pixels[nx, ny]
                if is_bg(r, g, b):
                    visited.add((nx, ny))
                    queue.append((nx, ny))
    return rgba


def generate_image_with_gemini(
    api_key: str,
    prompt: str,
    out_path: Path,
    model: str = "gemini-2.5-flash-image",
    aspect_ratio: str = "16:9",
    remove_bg: bool = False,
) -> Path:
    from google import genai
    from google.genai import types

    ensure_dirs()
    client = genai.Client(api_key=api_key.strip())
    img_bytes: Optional[bytes] = None

    if model.startswith("imagen"):
        result = client.models.generate_images(
            model=model,
            prompt=prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                aspect_ratio=aspect_ratio,
                output_mime_type="image/png",
            ),
        )
        if result.generated_images:
            img_bytes = result.generated_images[0].image.image_bytes
    else:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
                image_config=types.ImageConfig(aspect_ratio=aspect_ratio),
            ),
        )
        for cand in response.candidates or []:
            for part in cand.content.parts or []:
                if getattr(part, "inline_data", None) and part.inline_data.data:
                    img_bytes = part.inline_data.data
                    break
            if img_bytes:
                break

    if not img_bytes:
        raise RuntimeError("Gemini không trả về dữ liệu ảnh. Hãy thử đổi model hoặc prompt.")

    img = Image.open(BytesIO(img_bytes))
    if remove_bg:
        img = remove_white_background(img)
    img.save(out_path, format="PNG")
    return out_path


def generate_image_with_pollinations(
    prompt: str,
    out_path: Path,
    width: int = 1280,
    height: int = 720,
    seed: Optional[int] = None,
    remove_bg: bool = False,
) -> Path:
    import time

    ensure_dirs()
    used_seed = seed if seed is not None else random.randint(1, 999999)
    url = (
        f"https://image.pollinations.ai/prompt/{quote(prompt)}"
        f"?width={width}&height={height}&seed={used_seed}"
    )
    last_err: Optional[Exception] = None
    for attempt in range(3):
        try:
            resp = requests.get(
                url,
                timeout=90,
                headers={"User-Agent": "Mozilla/5.0"},
            )
            if resp.status_code in (402, 429, 502, 503):
                time.sleep(2.5 * (attempt + 1))
                continue
            resp.raise_for_status()
            img = Image.open(BytesIO(resp.content))
            if remove_bg:
                img = remove_white_background(img)
            img.save(out_path, format="PNG")
            return out_path
        except Exception as e:
            last_err = e
            time.sleep(2)
    raise RuntimeError(
        f"Pollinations.ai tạm giới hạn hoặc trả lỗi ({last_err}). "
        "Gợi ý: Bạn có thể dùng luôn 35 bối cảnh SVG động có sẵn (không cần tạo ảnh ở Tab 2)."
    )


def generate_character_asset(
    description: str,
    provider: str = "pollinations",
    api_key: str = "",
    model: str = "gemini-2.5-flash-image",
    remove_bg: bool = True,
) -> str:
    prompt = (
        f"2D cartoon stickman mascot character, round pure white head with thick bold black outlines, "
        f"simple expressive cartoon eyes and mouth, slim black stick legs with black shoes, "
        f"wearing {description}. "
        "Flat 2D cel-shaded vector illustration style like YouTube history explainer mascot, "
        "full body standing, isolated on solid pure white background #FFFFFF, "
        "no background scenery, no floor shadow, no text."
    )
    out_path = PUBLIC_ASSETS_DIR / "character_main.png"
    if provider == "gemini":
        generate_image_with_gemini(
            api_key=api_key,
            prompt=prompt,
            out_path=out_path,
            model=model,
            aspect_ratio="3:4",
            remove_bg=remove_bg,
        )
    else:
        generate_image_with_pollinations(
            prompt=prompt,
            out_path=out_path,
            width=768,
            height=1024,
            remove_bg=remove_bg,
        )
    return "assets/character_main.png"


def generate_shot_background_asset(
    project: Dict[str, Any],
    shot_index: int,
    style_prompt: str = "",
    provider: str = "pollinations",
    api_key: str = "",
    model: str = "gemini-2.5-flash-image",
    skip_existing: bool = False,
) -> str:
    shot = project["shots"][shot_index]
    shot_id = shot.get("id") or f"SH{shot_index + 1:03d}"
    out_path = PUBLIC_ASSETS_DIR / f"bg_{shot_id}.png"
    rel_path = f"assets/bg_{shot_id}.png"
    if skip_existing and out_path.exists() and out_path.stat().st_size > 1024:
        shot["customBackgroundImage"] = rel_path
        save_project(project)
        return rel_path

    effective_style = (style_prompt or "").strip() or get_effective_style_bible(project)
    is_portrait = int(project.get("height", 1080)) > int(project.get("width", 1920))
    aspect_ratio = "9:16" if is_portrait else "16:9"
    pol_w, pol_h = (720, 1280) if is_portrait else (1280, 720)

    sb = shot.get("storyboard") if isinstance(shot.get("storyboard"), dict) else {}
    sb_prompt = (sb.get("backgroundPrompt") or "").strip()
    scene_desc = f"{shot.get('title', '')}. {shot.get('narration', '')}".strip(". ")
    if sb_prompt:
        prompt = (
            f"{sb_prompt.rstrip('.')}. Story context: {scene_desc[:140]}. "
            f"Unified art style: {effective_style}. "
            "Single coherent environment scene only, no people, no characters, no text, no letters, no watermark."
        )
    else:
        prompt = (
            f"{effective_style}. Environment-only scene illustrating: {scene_desc}. "
            "No people, no characters, no text, no letters, no watermark."
        )
    if provider == "gemini":
        generate_image_with_gemini(
            api_key=api_key,
            prompt=prompt,
            out_path=out_path,
            model=model,
            aspect_ratio=aspect_ratio,
            remove_bg=False,
        )
    else:
        generate_image_with_pollinations(
            prompt=prompt,
            out_path=out_path,
            width=pol_w,
            height=pol_h,
            remove_bg=False,
        )
    shot["customBackgroundImage"] = rel_path
    save_project(project)
    return rel_path


def generate_all_shot_backgrounds(
    project: Dict[str, Any],
    style_prompt: str = "",
    provider: str = "pollinations",
    api_key: str = "",
    model: str = "gemini-2.5-flash-image",
    skip_existing: bool = True,
    progress_cb: Optional[Any] = None,
) -> int:
    """Batch-generate narration-matched AI backgrounds for all shots using unified Style Bible."""
    shots = project.get("shots", [])
    generated = 0
    total = len(shots)
    for idx in range(total):
        sid = shots[idx].get("id") or f"SH{idx + 1:03d}"
        if progress_cb:
            progress_cb(idx, total, f"Đang tạo nền AI ({idx + 1}/{total}): {sid}...")
        generate_shot_background_asset(
            project=project,
            shot_index=idx,
            style_prompt=style_prompt,
            provider=provider,
            api_key=api_key,
            model=model,
            skip_existing=skip_existing,
        )
        generated += 1
        if progress_cb:
            progress_cb(idx + 1, total, f"Đã xong nền {sid} ({idx + 1}/{total})")
    save_project(project)
    return generated


def auto_match_25d_project(
    project: Dict[str, Any],
    api_key: str = "",
    language: str = "Vietnamese",
    model: str = "gemini-2.5-flash-lite",
    use_gemini: bool = True,
    style_bible: str = "",
) -> Tuple[Dict[str, Any], str]:
    """One-click 2.5D narration-to-visual synchronization:
    1. Locks renderMode='2.5d', word_pop subtitles, and unified Style Bible.
    2. Analyzes every shot (via Gemini if available, else upgraded 2.5D deterministic matcher).
    3. Applies matched background, character, pose, expression, prop, action, shotKind, overlay, and customSvg."""
    project["renderMode"] = "2.5d"
    project["showSubtitles"] = True
    if not project.get("subtitleStyle") or project.get("subtitleStyle") == "classic_box":
        project["subtitleStyle"] = "word_pop"
    effective_sb = (style_bible or "").strip() or get_effective_style_bible(project)
    project["styleBible"] = effective_sb
    save_local_settings({"style_bible": effective_sb})

    used_source = "offline_25d"
    if use_gemini and (api_key or "").strip():
        try:
            sugs = analyze_project_storyboard_with_gemini(
                api_key=api_key.strip(),
                project=project,
                language=language,
                model=model,
            )
            used_source = "gemini_api"
        except Exception:
            sugs = analyze_shot_storyboard_deterministic(project)
            used_source = "offline_25d_fallback"
    else:
        sugs = analyze_shot_storyboard_deterministic(project)

    attach_storyboard_suggestions(project, sugs)
    project, _ = apply_all_storyboard_suggestions(project)
    # Ensure SH001 keeps a strong 2.5D opening hook without colliding full-card overlay
    shots = project.get("shots", [])
    if shots:
        s0 = shots[0]
        if not s0.get("hookStyle") or s0.get("hookStyle") in ("none", "spotlight_mystery", "curiosity_whisper"):
            s0["hookStyle"] = "crash_zoom_hook"
            s0["cameraFraming"] = "crash_zoom"
            s0["cameraZoom"] = 1.24
            s0["atmosphere"] = "speed_lines"
        if s0.get("hookStyle") != "none" and s0.get("overlayType") in FULL_CARD_OVERLAYS:
            s0["overlayType"] = "none"
    save_project(project)
    return project, used_source


def save_uploaded_character(
    project: Dict[str, Any], raw_bytes: bytes, remove_bg: bool = False
) -> str:
    ensure_dirs()
    out_path = PUBLIC_ASSETS_DIR / "character_main.png"
    img = Image.open(BytesIO(raw_bytes))
    if remove_bg:
        img = remove_white_background(img)
    img.save(out_path, format="PNG")
    rel = "assets/character_main.png"
    for s in project.get("shots", []):
        s["customCharacterImage"] = rel
    save_project(project)
    return rel


def save_uploaded_shot_background(
    project: Dict[str, Any], shot_index: int, raw_bytes: bytes
) -> str:
    ensure_dirs()
    shot = project["shots"][shot_index]
    shot_id = shot.get("id") or f"SH{shot_index + 1:03d}"
    out_path = PUBLIC_ASSETS_DIR / f"bg_{shot_id}.png"
    img = Image.open(BytesIO(raw_bytes))
    img.save(out_path, format="PNG")
    rel = f"assets/bg_{shot_id}.png"
    shot["customBackgroundImage"] = rel
    save_project(project)
    return rel


def _split_tts_chunks(text: str, max_chars: int = 240) -> List[str]:
    clean = re.sub(r"\s+", " ", (text or "").strip())
    if not clean:
        return []
    if len(clean) <= max_chars:
        return [clean]
    sentences = re.split(r"(?<=[.!?,;。！？])\s+", clean)
    chunks: List[str] = []
    buf = ""
    for sent in sentences:
        if not sent:
            continue
        if len(buf) + len(sent) + (1 if buf else 0) <= max_chars:
            buf = f"{buf} {sent}".strip()
        else:
            if buf:
                chunks.append(buf)
                buf = ""
            if len(sent) <= max_chars:
                buf = sent
            else:
                words = sent.split(" ")
                wbuf = ""
                for w in words:
                    if len(wbuf) + len(w) + (1 if wbuf else 0) <= max_chars:
                        wbuf = f"{wbuf} {w}".strip()
                    else:
                        if wbuf:
                            chunks.append(wbuf)
                        wbuf = w[:max_chars]
                if wbuf:
                    buf = wbuf
    if buf:
        chunks.append(buf)
    return chunks


def _rate_to_atempo(rate: str) -> float:
    m = re.match(r"^([+-]?\d+)%$", (rate or "+0%").strip())
    if not m:
        return 1.0
    pct = int(m.group(1))
    return max(0.5, min(2.0, 1.0 + pct / 100.0))


def _rate_to_sapi(rate: str) -> int:
    m = re.match(r"^([+-]?\d+)%$", (rate or "+0%").strip())
    if not m:
        return 0
    pct = int(m.group(1))
    return max(-5, min(5, round(pct / 10)))


def _fetch_tiktok_chunk_mp3(
    chunk: str,
    voice: str,
    session_id: str = "",
    custom_endpoint: str = "",
) -> bytes:
    import time

    sid = (session_id or "").strip()
    if sid:
        url = (
            "https://api16-normal-c-useast1a.tiktokv.com/media/api/text/speech/invoke/"
            f"?text_speaker={quote(voice)}&req_text={quote(chunk)}"
            "&speaker_map_type=0&aid=1233"
        )
        headers = {
            "User-Agent": "com.zhiliaoapp.musically/2022600030 (Linux; U; Android 7.1.2; es_ES; SM-G988N; Build/NRD90M;tt-ok/3.12.13.1)",
            "Cookie": f"sessionid={sid}",
        }
        last_err: Optional[Exception] = None
        for _ in range(2):
            try:
                resp = requests.post(url, headers=headers, timeout=30)
                resp.raise_for_status()
                payload = resp.json()
                v_str = (payload.get("data") or {}).get("v_str")
                if v_str:
                    return base64.b64decode(v_str)
                msg = payload.get("message") or f"status_code={payload.get('status_code')}"
                raise RuntimeError(f"TikTok API từ chối (kiểm tra lại sessionid hoặc giọng '{voice}'): {msg}")
            except Exception as e:
                last_err = e
                time.sleep(1.2)
        raise RuntimeError(f"TikTok Direct TTS lỗi: {last_err}")

    endpoints: List[str] = []
    if custom_endpoint and custom_endpoint.strip():
        endpoints.append(custom_endpoint.strip())
    for ep in DEFAULT_TIKTOK_TTS_ENDPOINTS:
        if ep not in endpoints:
            endpoints.append(ep)

    last_err = None
    for ep in endpoints:
        for _ in range(2):
            try:
                resp = requests.post(
                    ep,
                    json={"text": chunk, "voice": voice},
                    headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
                    timeout=30,
                )
                if resp.status_code in (429, 502, 503):
                    time.sleep(2)
                    continue
                resp.raise_for_status()
                payload = resp.json()
                b64_data = payload.get("data")
                if isinstance(b64_data, str) and b64_data.strip():
                    return base64.b64decode(b64_data)
                err_msg = payload.get("error") or payload.get("message") or str(payload)[:200]
                raise RuntimeError(f"Endpoint trả lỗi: {err_msg}")
            except Exception as e:
                last_err = e
                time.sleep(1.2)
    raise RuntimeError(
        f"TikTok TTS (proxy miễn phí) không phản hồi hoặc giới hạn giọng '{voice}': {last_err}. "
        "Gợi ý: thử nhập TikTok sessionid, đổi giọng khác, hoặc chuyển sang Edge-TTS / Windows Local."
    )


def _synthesize_tiktok_one(
    text: str,
    voice: str,
    rate: str,
    out_path: Path,
    session_id: str = "",
    custom_endpoint: str = "",
) -> float:
    chunks = _split_tts_chunks(text, max_chars=240)
    if not chunks:
        raise ValueError("Lời thoại trống.")

    atempo = _rate_to_atempo(rate)
    if len(chunks) == 1 and abs(atempo - 1.0) < 0.01:
        raw_mp3 = _fetch_tiktok_chunk_mp3(
            chunks[0], voice=voice, session_id=session_id, custom_endpoint=custom_endpoint
        )
        out_path.write_bytes(raw_mp3)
        return float(MP3(str(out_path)).info.length)

    ffmpeg_bin = find_ffmpeg()
    with tempfile.TemporaryDirectory(prefix="tiktok_tts_") as tmpdir:
        tmp_path = Path(tmpdir)
        part_files: List[Path] = []
        for idx, ch in enumerate(chunks):
            raw_mp3 = _fetch_tiktok_chunk_mp3(
                ch, voice=voice, session_id=session_id, custom_endpoint=custom_endpoint
            )
            pf = tmp_path / f"part_{idx:03d}.mp3"
            pf.write_bytes(raw_mp3)
            part_files.append(pf)

        if len(part_files) == 1:
            cmd = [
                ffmpeg_bin,
                "-y",
                "-i",
                str(part_files[0]),
                "-filter:a",
                f"atempo={atempo:.2f}",
                "-codec:a",
                "libmp3lame",
                "-qscale:a",
                "4",
                str(out_path),
            ]
        else:
            list_file = tmp_path / "concat.txt"
            with open(list_file, "w", encoding="utf-8") as f:
                for pf in part_files:
                    safe = str(pf.resolve()).replace("'", "'\\''")
                    f.write(f"file '{safe}'\n")
            cmd = [
                ffmpeg_bin,
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
            ]
            if abs(atempo - 1.0) >= 0.01:
                cmd += ["-filter:a", f"atempo={atempo:.2f}", "-codec:a", "libmp3lame", "-qscale:a", "4"]
            else:
                cmd += ["-c", "copy"]
            cmd.append(str(out_path))

        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg ghép audio TikTok thất bại: {proc.stderr[-800:]}")
    return float(MP3(str(out_path)).info.length)


def list_windows_local_voices() -> List[str]:
    if os.name != "nt":
        return []
    ps_script = (
        "Add-Type -AssemblyName System.Speech; "
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
        "$s.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }"
    )
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=15,
        )
        if proc.returncode != 0:
            return []
        return [line.strip() for line in proc.stdout.splitlines() if line.strip()]
    except Exception:
        return []


def _synthesize_local_windows_one(
    text: str, voice: str, rate: str, out_path: Path
) -> float:
    if os.name != "nt":
        raise RuntimeError("Windows Local Offline TTS chỉ hỗ trợ trên hệ điều hành Windows.")

    sapi_rate = _rate_to_sapi(rate)
    ffmpeg_bin = find_ffmpeg()
    with tempfile.TemporaryDirectory(prefix="win_tts_") as tmpdir:
        tmp_path = Path(tmpdir)
        txt_file = tmp_path / "input.txt"
        wav_file = tmp_path / "output.wav"
        txt_file.write_text(text, encoding="utf-8")

        safe_voice = (voice or "").replace("'", "''")
        safe_txt = str(txt_file.resolve()).replace("'", "''")
        safe_wav = str(wav_file.resolve()).replace("'", "''")

        ps_lines = [
            "Add-Type -AssemblyName System.Speech",
            "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer",
            f"$synth.Rate = {sapi_rate}",
        ]
        if safe_voice:
            ps_lines.append(f"try {{ $synth.SelectVoice('{safe_voice}') }} catch {{ }}")
        ps_lines += [
            f"$synth.SetOutputToWaveFile('{safe_wav}')",
            f"$text = Get-Content -Raw -Encoding UTF8 -Path '{safe_txt}'",
            "$synth.Speak($text)",
            "$synth.Dispose()",
        ]
        ps_script = "; ".join(ps_lines)
        encoded = base64.b64encode(ps_script.encode("utf-16le")).decode("ascii")

        proc = subprocess.run(
            ["powershell", "-NoProfile", "-EncodedCommand", encoded],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=60,
        )
        if proc.returncode != 0 or not wav_file.exists() or wav_file.stat().st_size < 128:
            raise RuntimeError(
                f"Windows Local TTS không tạo được WAV: {proc.stderr[-800:] or proc.stdout[-800:]}"
            )

        conv = subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-i",
                str(wav_file),
                "-codec:a",
                "libmp3lame",
                "-qscale:a",
                "4",
                str(out_path),
            ],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=60,
        )
        if conv.returncode != 0:
            raise RuntimeError(f"FFmpeg chuyển WAV->MP3 thất bại: {conv.stderr[-800:]}")

    return float(MP3(str(out_path)).info.length)


VIENEU_DIR = Path("D:/AI/VieNeu-TTS")
VIENEU_VOICES: List[Tuple[str, str]] = [
    ("auto", "🎭 Tự động theo cảm xúc Shot (Mặc định VieNeu)"),
    ("dramatic", "🎙️ Trầm ấm / Bí ẩn (Dẫn truyện)"),
    ("intense", "🔥 Dồn dập / Kịch tính (Cao trào)"),
    ("sad", "💧 Trầm lắng / Sâu lắng"),
    ("witty", "😄 Hoạt bát / Cà khịa"),
]


def is_vieneu_available() -> bool:
    venv_py = VIENEU_DIR / ".venv" / "Scripts" / "python.exe"
    return venv_py.exists()


def _emotion_to_edge_prosody(expression: str, base_rate: str) -> Tuple[str, str]:
    m = re.match(r"^([+-]?\d+)%$", (base_rate or "+0%").strip())
    base_pct = int(m.group(1)) if m else 0
    prosody_map: Dict[str, Tuple[int, int]] = {
        "shocked": (10, 8),
        "angry": (12, 5),
        "sweat": (8, 4),
        "happy": (5, 4),
        "laugh": (8, 6),
        "smug": (2, -2),
        "thinking": (-5, -3),
        "sad": (-10, -6),
        "cry": (-12, -8),
        "neutral": (0, 0),
    }
    d_rate, d_pitch = prosody_map.get(expression or "neutral", (0, 0))
    final_rate = max(-35, min(40, base_pct + d_rate))
    rate_str = f"{final_rate:+d}%"
    pitch_str = f"{d_pitch:+d}Hz"
    return rate_str, pitch_str


def _trim_wav_silence_py(
    src_wav: Path,
    dst_wav: Path,
    threshold: int = 260,
    pad_ms_start: int = 40,
    pad_ms_end: int = 60,
) -> Path:
    """Trim leading/trailing silence from a 16-bit PCM WAV using stdlib only."""
    import struct
    import wave

    try:
        with wave.open(str(src_wav), "rb") as wf:
            params = wf.getparams()
            if params.sampwidth != 2 or params.nframes == 0:
                return src_wav
            raw = wf.readframes(params.nframes)
        total_samples = len(raw) // 2
        if total_samples == 0:
            return src_wav
        nch = params.nchannels
        samples = struct.unpack(f"<{total_samples}h", raw)
        total_frames = total_samples // nch

        first_frame = 0
        for fi in range(total_frames):
            base = fi * nch
            if any(abs(samples[base + c]) > threshold for c in range(nch)):
                first_frame = fi
                break
        last_frame = total_frames - 1
        for fi in range(total_frames - 1, -1, -1):
            base = fi * nch
            if any(abs(samples[base + c]) > threshold for c in range(nch)):
                last_frame = fi
                break
        if last_frame <= first_frame:
            return src_wav
        pad_start = int(params.framerate * pad_ms_start / 1000)
        pad_end = int(params.framerate * pad_ms_end / 1000)
        start = max(0, first_frame - pad_start)
        end = min(total_frames, last_frame + pad_end + 1)
        if start == 0 and end == total_frames:
            return src_wav
        sliced = raw[start * nch * 2 : end * nch * 2]
        with wave.open(str(dst_wav), "wb") as out_wf:
            out_wf.setparams(params)
            out_wf.writeframes(sliced)
        return dst_wav
    except Exception:
        return src_wav


def _synthesize_vieneu_one(
    text: str,
    voice_mood: str,
    expression: str,
    out_path: Path,
) -> float:
    venv_py = VIENEU_DIR / ".venv" / "Scripts" / "python.exe"
    if not venv_py.exists():
        raise RuntimeError(
            "Chưa tìm thấy D:\\AI\\VieNeu-TTS\\.venv. Vui lòng cài VieNeu-TTS trước."
        )
    ffmpeg_bin = find_ffmpeg()
    # Map shot expression to VieNeu inline tags & sampling temperature if mood == auto
    mood = voice_mood
    if mood == "auto":
        if expression in ("shocked", "angry", "sweat"):
            mood = "intense"
        elif expression in ("sad", "cry"):
            mood = "sad"
        elif expression in ("happy", "laugh", "smug"):
            mood = "witty"
        else:
            mood = "dramatic"

    tagged_text = text.strip()
    if mood == "witty" and "[cười]" not in tagged_text and expression == "laugh":
        tagged_text = f"[cười] {tagged_text}"
    elif mood == "sad" and "[thở dài]" not in tagged_text and expression in ("sad", "cry"):
        tagged_text = f"[thở dài] {tagged_text}"

    # Map mood -> sampling temperature & pause tightness (VieNeu v3 Turbo)
    mood_params = {
        "intense": (0.95, 0.08, 1.06),
        "dramatic": (0.88, 0.11, 1.03),
        "witty": (0.92, 0.10, 1.04),
        "sad": (0.78, 0.18, 0.98),
    }
    temperature, silence_p, tempo = mood_params.get(mood, (0.85, 0.12, 1.02))

    # Optional reference audio for zero-shot style/voice cloning (no training needed)
    ref_audio_path = os.environ.get("VIENEU_REF_AUDIO", "").strip()
    if not ref_audio_path:
        saved_ref = str(load_local_settings().get("vieneu_ref_audio") or "").strip()
        if saved_ref and Path(saved_ref).exists():
            ref_audio_path = saved_ref
    if not ref_audio_path:
        for candidate in (
            PUBLIC_ASSETS_DIR / "vieneu_ref.wav",
            PUBLIC_ASSETS_DIR / "vieneu_ref.mp3",
        ):
            if candidate.exists():
                ref_audio_path = str(candidate)
                break

    with tempfile.TemporaryDirectory(prefix="vieneu_tts_") as tmpdir:
        tmp_path = Path(tmpdir)
        txt_file = tmp_path / "input.txt"
        wav_file = tmp_path / "out.wav"
        txt_file.write_text(tagged_text, encoding="utf-8")

        runner = (
            "from pathlib import Path; import inspect, sys; "
            "from vieneu import Vieneu; "
            "txt = Path(sys.argv[1]).read_text(encoding='utf-8'); "
            "out_wav = sys.argv[2]; "
            "ref_audio = sys.argv[3] or None; "
            "temp = float(sys.argv[4]); "
            "sil_p = float(sys.argv[5]); "
            "tts = Vieneu(); "
            "params = set(inspect.signature(tts.infer).parameters.keys()); "
            "kw = {'text': txt}; "
            "ref_audio and 'ref_audio' in params and kw.__setitem__('ref_audio', ref_audio); "
            "'temperature' in params and kw.__setitem__('temperature', temp); "
            "'silence_p' in params and kw.__setitem__('silence_p', sil_p); "
            "audio = tts.infer(**kw); "
            "tts.save(audio, out_wav)"
        )
        env = os.environ.copy()
        for espeak_dir in (
            Path("D:/AI/eSpeakNG/eSpeak NG"),
            Path("C:/Program Files/eSpeak NG"),
        ):
            if espeak_dir.exists():
                env["PATH"] = f"{espeak_dir};{env.get('PATH', '')}"
                env.setdefault("PHONEMIZER_ESPEAK_PATH", str(espeak_dir / "espeak-ng.exe"))
                env.setdefault("PHONEMIZER_ESPEAK_LIBRARY", str(espeak_dir / "libespeak-ng.dll"))
                break
        proc = subprocess.run(
            [
                str(venv_py),
                "-c",
                runner,
                str(txt_file),
                str(wav_file),
                ref_audio_path,
                f"{temperature:.2f}",
                f"{silence_p:.2f}",
            ],
            cwd=str(VIENEU_DIR),
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=240,
        )
        if proc.returncode != 0 or not wav_file.exists() or wav_file.stat().st_size < 256:
            raise RuntimeError(
                f"VieNeu-TTS lỗi: {proc.stderr[-900:] or proc.stdout[-900:]}"
            )
        # Trim leading/trailing silence in pure Python (minimal Remotion FFmpeg lacks silenceremove)
        trimmed_wav = _trim_wav_silence_py(wav_file, tmp_path / "trimmed.wav")
        base_cmd = [
            ffmpeg_bin,
            "-y",
            "-i",
            str(trimmed_wav),
        ]
        tail_cmd = [
            "-ar",
            "48000",
            "-ac",
            "2",
            "-codec:a",
            "libmp3lame",
            "-qscale:a",
            "3",
            str(out_path),
        ]
        conv = None
        if abs(tempo - 1.0) > 0.01:
            conv = subprocess.run(
                base_cmd + ["-af", f"atempo={tempo:.2f}"] + tail_cmd,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=60,
            )
            if conv.returncode != 0:
                conv = None
        if conv is None:
            conv = subprocess.run(
                base_cmd + tail_cmd,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=60,
            )
        if conv.returncode != 0:
            raise RuntimeError(f"FFmpeg chuyển VieNeu WAV->MP3 thất bại: {conv.stderr[-800:]}")
    return float(MP3(str(out_path)).info.length)


async def _synthesize_one(
    text: str, voice: str, rate: str, out_path: Path, pitch: str = "+0Hz"
) -> float:
    last_err: Optional[Exception] = None
    for attempt in range(3):
        try:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
            await communicate.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 256:
                audio_info = MP3(str(out_path))
                return float(audio_info.info.length)
        except Exception as e:
            last_err = e
        await asyncio.sleep(1.5)
    raise RuntimeError(f"Edge-TTS không tạo được audio cho '{text[:40]}...': {last_err}")


def _prepare_tts_text(text: str) -> str:
    # Pronunciation rule: keep "Boong" in visuals, pass "Bong" to TTS
    return re.sub(r"\bBoong\b", "Bong", (text or "").strip())


async def _synthesize_all_async(
    project: Dict[str, Any],
    voice: str,
    rate: str,
    provider: str = "edge",
    tiktok_session_id: str = "",
    tiktok_endpoint: str = "",
    secondary_voice: str = "",
    auto_emotion_voice: bool = True,
) -> Dict[str, Any]:
    ensure_dirs()
    fps = int(project.get("fps", 30))
    for idx, shot in enumerate(project["shots"], start=1):
        shot_id = shot.get("id") or f"SH{idx:03d}"
        shot["id"] = shot_id
        raw_narration = (shot.get("narration") or "").strip()
        if not raw_narration:
            continue
        tts_text = _prepare_tts_text(raw_narration)
        expr = shot.get("expression") or "neutral"
        # Multi-Voice Cast: switch to secondary_voice on dialogue/2-character shots
        has_second = bool(shot.get("secondCharacter") and shot.get("secondCharacter") != "none")
        use_voice = (
            secondary_voice.strip()
            if (secondary_voice and secondary_voice.strip() and has_second and idx % 2 == 0)
            else voice
        )
        filename = f"{shot_id}.mp3"
        out_path = PUBLIC_AUDIO_DIR / filename
        if provider == "vieneu":
            duration_sec = _synthesize_vieneu_one(
                tts_text, voice_mood=use_voice or "auto", expression=expr, out_path=out_path
            )
        elif provider == "tiktok":
            duration_sec = _synthesize_tiktok_one(
                tts_text,
                voice=use_voice,
                rate=rate,
                out_path=out_path,
                session_id=tiktok_session_id,
                custom_endpoint=tiktok_endpoint,
            )
        elif provider == "local_windows":
            duration_sec = _synthesize_local_windows_one(
                tts_text, voice=use_voice, rate=rate, out_path=out_path
            )
        else:
            eff_rate, eff_pitch = (
                _emotion_to_edge_prosody(expr, rate) if auto_emotion_voice else (rate, "+0Hz")
            )
            duration_sec = await _synthesize_one(
                tts_text, use_voice, eff_rate, out_path, pitch=eff_pitch
            )
        shot["audioFile"] = f"audio/{filename}"
        shot["durationInFrames"] = max(45, math.ceil((duration_sec + 0.35) * fps))
    save_project(project)
    return project


def generate_all_tts(
    project: Dict[str, Any],
    voice: str = "en-US-AndrewMultilingualNeural",
    rate: str = "+0%",
    provider: str = "edge",
    tiktok_session_id: str = "",
    tiktok_endpoint: str = "",
    secondary_voice: str = "",
    auto_emotion_voice: bool = True,
) -> Dict[str, Any]:
    return asyncio.run(
        _synthesize_all_async(
            project,
            voice=voice,
            rate=rate,
            provider=provider,
            tiktok_session_id=tiktok_session_id,
            tiktok_endpoint=tiktok_endpoint,
            secondary_voice=secondary_voice,
            auto_emotion_voice=auto_emotion_voice,
        )
    )


def _npx_cmd() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def get_shot_frame_range(project: Dict[str, Any], shot_index: int) -> Tuple[int, int]:
    start = 0
    for i, shot in enumerate(project["shots"]):
        dur = int(shot.get("durationInFrames", 90))
        if i == shot_index:
            return start, start + dur - 1
        start += dur
    raise IndexError("shot_index out of range")


def render_preview_png(project: Dict[str, Any], shot_index: int) -> Path:
    ensure_dirs()
    sync_shot_durations_from_audio(project)
    save_project(project)
    start, end = get_shot_frame_range(project, shot_index)
    mid_frame = start + max(0, (end - start) // 3)
    shot_id = project["shots"][shot_index].get("id", f"SH{shot_index + 1:03d}")
    out_png = OUTPUT_DIR / f"preview_{shot_id}.png"

    cmd = [
        _npx_cmd(),
        "remotion",
        "still",
        "src/index.ts",
        "MainVideo",
        str(out_png),
        f"--frame={mid_frame}",
    ]
    if os.name == "nt":
        cmd.append("--gl=angle")
    proc = subprocess.run(
        cmd,
        cwd=str(REMOTION_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Remotion still failed:\n{proc.stdout}\n{proc.stderr}")
    return out_png


def sync_shot_durations_from_audio(project: Dict[str, Any]) -> bool:
    """Ensure every shot's durationInFrames covers its full MP3 audio + 0.35s tail so speech is never cut off."""
    fps = int(project.get("fps", 30)) or 30
    changed = False
    shots_cache_dir = OUTPUT_DIR / "shots"
    for idx, shot in enumerate(project.get("shots", [])):
        af = shot.get("audioFile")
        if not af:
            continue
        ap = REMOTION_DIR / "public" / str(af)
        if not ap.exists():
            continue
        try:
            dur_sec = float(MP3(str(ap)).info.length)
        except Exception:
            continue
        if dur_sec <= 0:
            continue
        needed_frames = max(45, math.ceil((dur_sec + 0.35) * fps))
        cur_frames = int(shot.get("durationInFrames") or 0)
        if cur_frames < needed_frames:
            shot["durationInFrames"] = needed_frames
            changed = True
            shot_id = shot.get("id") or f"SH{idx + 1:03d}"
            stale_mp4 = shots_cache_dir / f"{shot_id}.mp4"
            if stale_mp4.exists():
                stale_mp4.unlink(missing_ok=True)
    if changed:
        save_project(project)
    return changed


def render_shot_mp4(
    project: Dict[str, Any],
    shot_index: int,
    entry_or_bundle: str = "src/index.ts",
    out_path: Optional[Path] = None,
) -> Path:
    ensure_dirs()
    sync_shot_durations_from_audio(project)
    save_project(project)
    start, end = get_shot_frame_range(project, shot_index)
    shot_id = project["shots"][shot_index].get("id", f"SH{shot_index + 1:03d}")
    out_mp4 = out_path or (OUTPUT_DIR / f"{shot_id}.mp4")
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    def _run_render(conc: int) -> subprocess.CompletedProcess[str]:
        cmd = [
            _npx_cmd(),
            "remotion",
            "render",
            entry_or_bundle,
            "MainVideo",
            str(out_mp4),
            f"--frames={start}-{end}",
            f"--concurrency={conc}",
        ]
        if os.name == "nt":
            cmd.append("--gl=angle")
        return subprocess.run(
            cmd,
            cwd=str(REMOTION_DIR),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )

    proc = _run_render(2)
    if proc.returncode != 0:
        err_text = f"{proc.stdout}\n{proc.stderr}"
        if "out of memory" in err_text.lower() or "decrease the concurrency" in err_text.lower():
            proc = _run_render(1)
    if proc.returncode != 0:
        raise RuntimeError(f"Remotion render shot {shot_id} failed:\n{proc.stdout[-1500:]}\n{proc.stderr[-1500:]}")
    return out_mp4


def find_ffmpeg() -> str:
    found = list((REMOTION_DIR / "node_modules" / "@remotion").rglob("ffmpeg.exe"))
    if found:
        return str(found[0])
    sys_ffmpeg = shutil.which("ffmpeg")
    if sys_ffmpeg:
        return sys_ffmpeg
    raise RuntimeError("Không tìm thấy ffmpeg.exe trong remotion/node_modules hoặc PATH.")


def bundle_remotion() -> Path:
    build_dir = REMOTION_DIR / "build"
    cmd = [
        _npx_cmd(),
        "remotion",
        "bundle",
        "src/index.ts",
        "--out-dir",
        str(build_dir),
    ]
    proc = subprocess.run(
        cmd,
        cwd=str(REMOTION_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Remotion bundle failed:\n{proc.stdout[-1500:]}\n{proc.stderr[-1500:]}")
    return build_dir


def get_next_output_filename(project: Dict[str, Any]) -> str:
    """Return Shot_01.mp4... (< 3 min) or Long_01.mp4... (>= 3 min) without overwriting existing renders."""
    ensure_dirs()
    fps = int(project.get("fps", 30)) or 30
    total_frames = sum(int(s.get("durationInFrames", 90)) for s in project.get("shots", []))
    total_sec = total_frames / fps
    prefix = "Shot" if total_sec < 180.0 else "Long"

    pattern = re.compile(rf"^{prefix}_(\d+)\.mp4$", re.IGNORECASE)
    max_num = 0
    for p in OUTPUT_DIR.rglob("*.mp4"):
        # Skip per-shot cache files in output/shots/
        if p.parent.name == "shots":
            continue
        m = pattern.match(p.name)
        if m:
            max_num = max(max_num, int(m.group(1)))
    return f"{prefix}_{max_num + 1:02d}.mp4"


def render_shots_and_concat(
    project: Dict[str, Any],
    filename: str = "final_video.mp4",
    skip_existing: bool = True,
    progress_cb: Optional[Any] = None,
) -> Path:
    ensure_dirs()
    sync_shot_durations_from_audio(project)
    save_project(project)
    shots = project.get("shots", [])
    if not shots:
        raise ValueError("Dự án chưa có shot nào.")

    shots_dir = OUTPUT_DIR / "shots"
    shots_dir.mkdir(parents=True, exist_ok=True)

    if progress_cb:
        progress_cb(0, len(shots), "Đang đóng gói Remotion bundle (1 lần)...")
    bundle_dir = bundle_remotion()

    # Detect latest source modification time so updated TSX components force re-render
    src_mtimes = [p.stat().st_mtime for p in (REMOTION_DIR / "src").rglob("*") if p.is_file()]
    latest_src_mtime = max(src_mtimes) if src_mtimes else 0.0

    shot_files: List[Path] = []
    for idx, shot in enumerate(shots):
        shot_id = shot.get("id") or f"SH{idx + 1:03d}"
        shot_mp4 = shots_dir / f"{shot_id}.mp4"
        is_fresh = (
            shot_mp4.exists()
            and shot_mp4.stat().st_size > 1024
            and shot_mp4.stat().st_mtime >= latest_src_mtime
        )
        if not (skip_existing and is_fresh):
            if progress_cb:
                progress_cb(idx, len(shots), f"Đang render {shot_id} ({idx + 1}/{len(shots)})...")
            render_shot_mp4(
                project,
                idx,
                entry_or_bundle=str(bundle_dir),
                out_path=shot_mp4,
            )
        shot_files.append(shot_mp4)
        if progress_cb:
            progress_cb(idx + 1, len(shots), f"Xong {shot_id} ({idx + 1}/{len(shots)})")

    concat_txt = OUTPUT_DIR / "concat_list.txt"
    with open(concat_txt, "w", encoding="utf-8") as f:
        for sf in shot_files:
            safe_path = str(sf.resolve()).replace("'", "'\\''")
            f.write(f"file '{safe_path}'\n")

    safe_filename = re.sub(r'[\\/:*?"<>|\r\n\t]+', "_", (filename or "final_video.mp4").strip())
    if not safe_filename:
        safe_filename = "final_video.mp4"
    if not safe_filename.lower().endswith(".mp4"):
        safe_filename = f"{safe_filename}.mp4"
    out_mp4 = OUTPUT_DIR / safe_filename
    ffmpeg_bin = find_ffmpeg()
    proc = subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_txt),
            "-c",
            "copy",
            "-f",
            "mp4",
            str(out_mp4),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg concat failed:\n{proc.stderr[-1500:]}")
    return out_mp4


def render_full_mp4(project: Dict[str, Any], filename: str = "final_video.mp4") -> Path:
    return render_shots_and_concat(project, filename=filename, skip_existing=False)


def create_highlight_shorts_project(project: Dict[str, Any], max_seconds: float = 50.0) -> Dict[str, Any]:
    """Extract punchiest shots into a 9:16 Highlight Short (35-55s) with WordPopCaptions."""
    import copy

    shots = project.get("shots", [])
    if not shots:
        return project
    fps = int(project.get("fps", 30)) or 30
    max_frames = int(max_seconds * fps)

    selected: List[Dict[str, Any]] = [copy.deepcopy(shots[0])]
    total_frames = int(selected[0].get("durationInFrames", 90))

    # Pick high-energy / interaction / climax shots up to ~50s, always including the final twist shot
    middle = shots[1:-1] if len(shots) > 2 else []
    scored = sorted(
        enumerate(middle, start=1),
        key=lambda pair: (
            (1 if pair[1].get("interaction") not in (None, "none") else 0)
            + (1 if pair[1].get("calloutText") else 0)
            + (1 if pair[1].get("expression") in ("shocked", "angry", "laugh") else 0)
        ),
        reverse=True,
    )
    chosen_indices = []
    tail_frames = int(shots[-1].get("durationInFrames", 90)) if len(shots) > 1 else 0
    for idx, s in scored:
        dur = int(s.get("durationInFrames", 90))
        if total_frames + dur + tail_frames <= max_frames:
            chosen_indices.append(idx)
            total_frames += dur

    for idx in sorted(chosen_indices):
        selected.append(copy.deepcopy(shots[idx]))
    if len(shots) > 1:
        selected.append(copy.deepcopy(shots[-1]))

    short_proj = copy.deepcopy(project)
    short_proj["width"] = 1080
    short_proj["height"] = 1920
    short_proj["showSubtitles"] = True
    short_proj["subtitleStyle"] = "word_pop"
    short_proj["renderMode"] = project.get("renderMode", "3d")
    short_proj["shots"] = selected
    save_project(short_proj)
    return short_proj
