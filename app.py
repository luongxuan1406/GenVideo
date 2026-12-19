import json
from pathlib import Path
import streamlit as st

from pipeline import (
    ACTIONS,
    ATMOSPHERE_OVERRIDES,
    BACKGROUNDS,
    BACKGROUNDS_ASSET_DIR,
    BGM_MOODS,
    CAMERA_FRAMINGS,
    CHARACTERS,
    CHARACTERS_ASSET_DIR,
    DEFAULT_PARALLAX_BY_BG,
    DEFAULT_STYLE_BIBLE_25D,
    EXPRESSIONS,
    FOREGROUND_PARALLAX,
    HOOK_MODE_OPTIONS,
    HOOK_STYLES,
    INDOOR_BACKGROUNDS,
    INTERACTIONS,
    LIGHTING_MOODS,
    MIXED_OVERLAY_TYPES,
    OUTPUT_DIR,
    POPULAR_VOICES,
    POSES,
    PROPS,
    PUBLIC_ASSETS_DIR,
    REMOTION_DIR,
    RENDER_MODES,
    SHOT_KINDS,
    STORY_MODES,
    SUBTITLE_STYLES,
    TIKTOK_VOICES,
    VIENEU_VOICES,
    VISUAL_STYLES,
    analyze_project_storyboard_with_gemini,
    analyze_shot_storyboard_deterministic,
    apply_all_storyboard_suggestions,
    apply_auto_hook_from_script,
    apply_character_png_library,
    apply_chibi_25d_preset,
    apply_curiosity_hook_to_first_shot,
    apply_dramatic_hook_to_first_shot,
    apply_storyboard_suggestion_to_shot,
    attach_storyboard_suggestions,
    auto_diversify_shots,
    auto_match_25d_project,
    build_llm_prompt,
    build_storyboard_analysis_prompt,
    build_youtube_timestamps,
    clear_character_png_library,
    create_highlight_shorts_project,
    discard_storyboard_suggestions,
    extract_json_from_text,
    generate_all_shot_backgrounds,
    generate_all_tts,
    generate_character_asset,
    generate_project_with_gemini,
    generate_shot_background_asset,
    generate_youtube_seo_with_gemini,
    get_effective_style_bible,
    get_next_output_filename,
    is_vieneu_available,
    list_character_pngs,
    list_gemini_models,
    list_glb_models,
    list_library_backgrounds,
    list_windows_local_voices,
    load_local_settings,
    load_project,
    package_video_output,
    parse_storyboard_suggestions,
    randomize_backgrounds,
    render_preview_png,
    render_shot_mp4,
    render_shots_and_concat,
    save_library_background_image,
    save_library_character_image,
    save_local_settings,
    save_project,
    save_uploaded_character,
    save_uploaded_shot_background,
)

st.set_page_config(
    page_title="Local Code-to-Video Studio (Remotion + Edge-TTS)",
    page_icon="🎬",
    layout="wide",
)

if "project" not in st.session_state:
    st.session_state.project = load_project()
if "project_version" not in st.session_state:
    st.session_state.project_version = 0
if "local_settings" not in st.session_state:
    st.session_state.local_settings = load_local_settings()
if "gemini_key" not in st.session_state:
    st.session_state.gemini_key = st.session_state.local_settings.get("gemini_api_key", "")
if "gemini_models" not in st.session_state:
    st.session_state.gemini_models = [
        "gemini-3.5-flash-lite",
        "gemini-3.8-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
    ]

project = st.session_state.project
pv = st.session_state.project_version
cur_theme = st.session_state.local_settings.get("ui_theme", "dark")


def _inject_ui_theme(mode: str) -> None:
    if mode == "light":
        css = """
        <style>
        :root { color-scheme: light; }
        .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
            background-color: #f8fafc !important;
            color: #0f172a !important;
        }
        [data-testid="stSidebar"], [data-testid="stSidebar"] > div {
            background-color: #ffffff !important;
            border-right: 1px solid #e2e8f0 !important;
            color: #0f172a !important;
        }
        [data-testid="stHeader"] {
            background-color: rgba(248, 250, 252, 0.94) !important;
            color: #0f172a !important;
        }
        h1, h2, h3, h4, h5, h6,
        [data-testid="stMarkdownContainer"] p,
        [data-testid="stMarkdownContainer"] li,
        [data-testid="stWidgetLabel"] p,
        [data-testid="stMetricValue"],
        [data-testid="stMetricLabel"] p,
        [data-testid="stCheckbox"] label span,
        [data-testid="stRadio"] label span {
            color: #0f172a !important;
        }
        [data-testid="stCaptionContainer"] p,
        [data-testid="stCaptionContainer"] {
            color: #475569 !important;
        }
        /* Inputs, textareas, selectboxes */
        input, textarea,
        div[data-baseweb="input"] > div,
        div[data-baseweb="textarea"] > div,
        div[data-baseweb="select"] > div {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
        }
        div[data-baseweb="select"] span,
        div[data-baseweb="select"] input,
        div[data-baseweb="select"] svg {
            color: #0f172a !important;
            fill: #0f172a !important;
        }
        /* Popover / dropdown menu */
        div[data-baseweb="popover"], ul[role="listbox"] {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border: 1px solid #cbd5e1 !important;
        }
        li[role="option"] {
            background-color: #ffffff !important;
            color: #0f172a !important;
        }
        li[role="option"]:hover, li[role="option"][aria-selected="true"] {
            background-color: #e2e8f0 !important;
            color: #0f172a !important;
        }
        /* Secondary buttons */
        [data-testid="baseButton-secondary"],
        button[kind="secondary"] {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border: 1px solid #cbd5e1 !important;
        }
        [data-testid="baseButton-secondary"]:hover,
        button[kind="secondary"]:hover {
            background-color: #f1f5f9 !important;
            border-color: #94a3b8 !important;
            color: #0f172a !important;
        }
        /* Primary buttons */
        [data-testid="baseButton-primary"],
        button[kind="primary"] {
            background-color: #e11d48 !important;
            border-color: #e11d48 !important;
            color: #ffffff !important;
        }
        [data-testid="baseButton-primary"] *,
        button[kind="primary"] * {
            color: #ffffff !important;
        }
        /* Segmented control */
        [data-testid="stButtonGroup"] button {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            border: 1px solid #cbd5e1 !important;
        }
        [data-testid="stButtonGroup"] button[aria-pressed="true"],
        [data-testid="stButtonGroup"] button[data-active="true"] {
            background-color: #0f172a !important;
            color: #ffffff !important;
            border-color: #0f172a !important;
        }
        [data-testid="stButtonGroup"] button[aria-pressed="true"] *,
        [data-testid="stButtonGroup"] button[data-active="true"] * {
            color: #ffffff !important;
        }
        /* Alerts (info / success / warning / error) */
        [data-testid="stAlert"] {
            background-color: #eff6ff !important;
            border: 1px solid #bfdbfe !important;
            color: #1e3a8a !important;
        }
        [data-testid="stAlert"] p,
        [data-testid="stAlert"] code,
        [data-testid="stAlert"] div {
            color: #1e3a8a !important;
        }
        /* Inline code chips */
        code {
            background-color: #e2e8f0 !important;
            color: #0f172a !important;
            padding: 2px 6px !important;
            border-radius: 6px !important;
        }
        /* Tabs & Expanders */
        button[data-baseweb="tab"] p {
            color: #334155 !important;
        }
        button[data-baseweb="tab"][aria-selected="true"] p {
            color: #e11d48 !important;
            font-weight: 700 !important;
        }
        [data-testid="stExpander"] {
            background-color: #ffffff !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 10px !important;
        }
        [data-testid="stVerticalBlockBorderWrapper"] {
            background-color: #ffffff !important;
            border-color: #e2e8f0 !important;
        }
        </style>
        """
    else:
        css = """
        <style>
        :root { color-scheme: dark; }
        .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
            background-color: #0b1120 !important;
            color: #f8fafc !important;
        }
        [data-testid="stSidebar"], [data-testid="stSidebar"] > div {
            background-color: #0f172a !important;
            border-right: 1px solid #1e293b !important;
            color: #f8fafc !important;
        }
        [data-testid="stHeader"] {
            background-color: rgba(11, 17, 32, 0.94) !important;
            color: #f8fafc !important;
        }
        h1, h2, h3, h4, h5, h6,
        [data-testid="stMarkdownContainer"] p,
        [data-testid="stMarkdownContainer"] li,
        [data-testid="stWidgetLabel"] p,
        [data-testid="stMetricValue"],
        [data-testid="stMetricLabel"] p,
        [data-testid="stCheckbox"] label span,
        [data-testid="stRadio"] label span {
            color: #f1f5f9 !important;
        }
        [data-testid="stCaptionContainer"] p,
        [data-testid="stCaptionContainer"] {
            color: #94a3b8 !important;
        }
        input, textarea,
        div[data-baseweb="input"] > div,
        div[data-baseweb="textarea"] > div,
        div[data-baseweb="select"] > div {
            background-color: #1e293b !important;
            color: #f8fafc !important;
            border-color: #334155 !important;
        }
        [data-testid="baseButton-secondary"],
        button[kind="secondary"] {
            background-color: #1e293b !important;
            color: #f8fafc !important;
            border: 1px solid #334155 !important;
        }
        [data-testid="baseButton-secondary"] *,
        button[kind="secondary"] * {
            color: #f8fafc !important;
        }
        [data-testid="baseButton-primary"],
        button[kind="primary"] {
            background-color: #e11d48 !important;
            border-color: #e11d48 !important;
            color: #ffffff !important;
        }
        [data-testid="baseButton-primary"] *,
        button[kind="primary"] * {
            color: #ffffff !important;
        }
        code {
            background-color: #1e293b !important;
            color: #e2e8f0 !important;
            padding: 2px 6px !important;
            border-radius: 6px !important;
        }
        [data-testid="stExpander"] {
            background-color: #0f172a !important;
            border: 1px solid #1e293b !important;
            border-radius: 10px !important;
        }
        [data-testid="stVerticalBlockBorderWrapper"] {
            background-color: #0f172a !important;
            border-color: #1e293b !important;
        }
        </style>
        """
    st.markdown(css, unsafe_allow_html=True)
    # Compact, aligned spacing for both themes
    st.markdown(
        """
        <style>
        .block-container {
            padding-top: 4.2rem !important;
            padding-bottom: 2rem !important;
            padding-left: 2rem !important;
            padding-right: 2rem !important;
            max-width: 1480px !important;
        }
        [data-testid="stHeader"] {
            height: 3.1rem !important;
            background-color: transparent !important;
        }
        [data-testid="stSidebarContent"] {
            padding-top: 1.25rem !important;
            padding-left: 1.1rem !important;
            padding-right: 1.1rem !important;
        }
        [data-testid="stVerticalBlock"] {
            gap: 0.72rem !important;
        }
        hr {
            margin: 0.75rem 0 !important;
        }
        button {
            border-radius: 8px !important;
        }
        [data-testid="stTabs"] [role="tablist"] {
            gap: 0.5rem !important;
            margin-bottom: 0.5rem !important;
        }
        [data-testid="stMetric"] {
            padding: 0.45rem 0.6rem !important;
            border-radius: 8px !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


# Top header bar: Title on the left, Dark/Light toggle on the top-right
hdr_left, hdr_right = st.columns([5.2, 1.35], vertical_alignment="center")
with hdr_right:
    theme_choice = st.segmented_control(
        "Giao diện",
        options=["dark", "light"],
        default=cur_theme if cur_theme in ("dark", "light") else "dark",
        format_func=lambda m: "🌙 Dark" if m == "dark" else "☀️ Light",
        label_visibility="collapsed",
        key="top_ui_theme",
    )
    if theme_choice and theme_choice != cur_theme:
        st.session_state.local_settings = save_local_settings({"ui_theme": theme_choice})
        cur_theme = theme_choice
_inject_ui_theme(cur_theme)
with hdr_left:
    st.markdown("## 🎬 Local Code-to-Video Studio")
    st.caption("Tạo video hoạt hình 2D/3D bằng Remotion + TTS + tùy chọn Gemini API.")


with st.sidebar:
    st.markdown("### 🎬 GenVideo Studio")
    st.divider()
    st.markdown("#### 📁 Dự án")
    project["title"] = st.text_input(
        "Tên dự án",
        value=project.get("title", "My Video"),
        key=f"proj_title_{pv}",
    )
    total_frames = sum(int(s.get("durationInFrames", 90)) for s in project.get("shots", []))
    fps = int(project.get("fps", 30))
    sc1, sc2 = st.columns(2)
    sc1.metric("Số Shot", len(project.get("shots", [])))
    sc2.metric("Thời lượng", f"{total_frames / fps:.1f}s")
    st.caption(
        f"Khung: `{project.get('width', 1920)}x{project.get('height', 1080)}` · "
        f"Engine: `{(project.get('renderMode') or '3d').upper()}`"
    )

    api_ok = bool((st.session_state.get("gemini_key") or "").strip())
    st.caption(
        "🔑 Gemini API: **Đã kết nối**"
        if api_ok
        else "🔑 Gemini API: Chưa nhập *(vào tab ⚙️ Cài đặt)*"
    )

    st.divider()
    if st.button("💾 Lưu project.json", type="primary", use_container_width=True):
        save_project(project)
        st.success("Đã lưu project.json!")
    if st.button("🔄 Tải lại project.json", use_container_width=True):
        st.session_state.project = load_project()
        st.session_state.project_version += 1
        st.rerun()

tab1, tab2, tab3, tab4, tab5, tab6 = st.tabs(
    [
        "1️⃣ Ý tưởng & Kịch bản",
        "2️⃣ Nhân vật & Cảnh (Free / Gemini)",
        "3️⃣ Giọng đọc (Edge / TikTok / Local)",
        "4️⃣ Chỉnh Shot & Preview",
        "5️⃣ Render MP4 Local",
        "⚙️ Cài đặt & Thư viện",
    ]
)

with tab1:
    col_a, col_b = st.columns(2)
    with col_a:
        st.subheader("Tạo kịch bản tự động (Gemini API)")
        topic = st.text_input(
            "Chủ đề video",
            value="How Ancient Humans Actually Survived Without Modern Tech",
        )
        num_shots = st.slider("Số lượng shot", min_value=3, max_value=80, value=6)
        language = st.selectbox("Ngôn ngữ lời thoại", ["English", "Japanese", "Vietnamese"])
        story_mode = st.selectbox(
            "Phong cách kể chuyện",
            STORY_MODES,
            format_func=lambda m: (
                "🎬 Khám phá / Discovery (Hook mở đầu)"
                if m == "explainer_discovery"
                else "👁️ Rule-Horror / Truyền thuyết làng quê (2.5D Chibi)"
            ),
        )
        hook_preference = st.selectbox(
            "Kiểu Hook mở đầu (SH001)",
            HOOK_MODE_OPTIONS,
            index=0,
            format_func=lambda h: {
                "auto": "🤖 Tự động lấy theo kịch bản được gen",
                "split_contrast": "⚖️ split_contrast (Đối lập 2 nửa: Sai lầm vs Sự thật)",
                "mystery_silhouette": "👤 mystery_silhouette (Bóng đen bí ẩn + dấu ?)",
                "evidence_board": "📌 evidence_board (Bảng hồ sơ điều tra)",
                "stat_counter_hook": "📊 stat_counter_hook (Thanh số liệu / đếm tăng)",
                "curiosity_whisper": "🧲 curiosity_whisper (Tò mò mượt, không rung)",
                "story_cold_open": "📖 story_cold_open (Vào thẳng truyện, dịu nhẹ)",
                "spotlight_mystery": "🔦 spotlight_mystery (Đèn rọi bí ẩn)",
                "crash_zoom_hook": "🔥 crash_zoom_hook (Zoom sốc + speed lines)",
                "glitch_shock": "⚡ glitch_shock (Glitch điện tử)",
                "none": "⬜ none (Không overlay hook)",
            }.get(h, h),
        )
        m_col1, m_col2 = st.columns([2, 1])
        with m_col1:
            gemini_model = st.selectbox(
                "Model Gemini (Text)",
                options=st.session_state.gemini_models,
                index=0,
            )
        with m_col2:
            st.write("")
            st.write("")
            if st.button("🔄 Load list model", use_container_width=True):
                if not st.session_state.gemini_key.strip():
                    st.error("Nhập Gemini API Key ở Sidebar trước.")
                else:
                    try:
                        loaded = list_gemini_models(st.session_state.gemini_key)
                        if loaded:
                            st.session_state.gemini_models = loaded
                            st.success(f"Đã tải {len(loaded)} model!")
                            st.rerun()
                        else:
                            st.warning("Không tìm thấy model nào.")
                    except Exception as e:
                        st.error(f"Lỗi load model: {e}")

        if st.button("✨ Tạo kịch bản bằng Gemini", type="primary", use_container_width=True):
            if not st.session_state.gemini_key.strip():
                st.error("Vui lòng nhập Gemini API Key ở thanh bên trái (Sidebar).")
            else:
                with st.spinner("Đang gọi Gemini tạo kịch bản & cảnh..."):
                    try:
                        new_proj = generate_project_with_gemini(
                            api_key=st.session_state.gemini_key,
                            topic=topic,
                            num_shots=num_shots,
                            language=language,
                            model=gemini_model.strip() or "gemini-3.5-flash-lite",
                            story_mode=story_mode,
                            hook_preference=hook_preference,
                        )
                        st.session_state.project = new_proj
                        st.session_state["last_gemini_raw_json"] = json.dumps(
                            new_proj, ensure_ascii=False, indent=2
                        )
                        st.session_state.project_version += 1
                        save_project(new_proj)
                        st.success(f"Đã tạo {len(new_proj['shots'])} shot!")
                        st.rerun()
                    except Exception as e:
                        st.error(f"Lỗi: {e}")

    with col_b:
        st.subheader("Hoặc Copy Prompt (Không cần API Key)")
        prompt_text = build_llm_prompt(
            topic=topic,
            num_shots=num_shots,
            language=language,
            story_mode=story_mode,
            hook_preference=hook_preference,
        )
        st.code(prompt_text, language="text")
        raw_json = st.text_area(
            "Dán JSON kết quả từ Claude / ChatGPT / Gemini web vào đây:",
            height=180,
        )
        if st.button("📥 Nạp JSON vào dự án", use_container_width=True):
            try:
                imported = extract_json_from_text(raw_json, hook_preference=hook_preference)
                st.session_state.project = imported
                st.session_state.project_version += 1
                save_project(imported)
                st.success(f"Đã nạp {len(imported['shots'])} shot!")
                st.rerun()
            except Exception as e:
                st.error(f"JSON không hợp lệ: {e}")

    st.divider()
    st.subheader("📝 Xem & Chỉnh sửa kịch bản hiện tại")
    cur_shots = project.get("shots", [])
    if cur_shots:
        ed_tab1, ed_tab2 = st.tabs(["✏️ Bảng kịch bản (Sửa nhanh)", "{ } JSON đầy đủ (Gemini)"])
        with ed_tab1:
            st.caption(
                "Xem toàn bộ lời đọc, tiêu đề, hook và hiệu ứng từng shot. Có thể sửa trực tiếp, thêm/xóa dòng (đặc biệt để bỏ shot lặp), rồi bấm **Lưu kịch bản đã sửa**."
            )
            script_rows = [
                {
                    "id": s.get("id", f"SH{i+1:03d}"),
                    "title": s.get("title", ""),
                    "narration": s.get("narration", ""),
                    "hookStyle": s.get("hookStyle", "none"),
                    "overlayType": s.get("overlayType") or "none",
                    "overlayTitle": s.get("overlayTitle", ""),
                    "background": s.get("background", "dark_studio"),
                    "character": s.get("character", "modern_boy"),
                    "pose": s.get("pose", "idle"),
                    "expression": s.get("expression", "neutral"),
                    "action": s.get("action", "none"),
                    "prop": s.get("prop", "none"),
                }
                for i, s in enumerate(cur_shots)
            ]
            edited_rows = st.data_editor(
                script_rows,
                num_rows="dynamic",
                use_container_width=True,
                height=380,
                key=f"script_editor_{pv}",
                column_config={
                    "id": st.column_config.TextColumn("ID", width="small"),
                    "title": st.column_config.TextColumn("Tiêu đề shot", width="medium"),
                    "narration": st.column_config.TextColumn("Lời đọc (Narration)", width="large"),
                    "hookStyle": st.column_config.SelectboxColumn("Hook", options=HOOK_STYLES, width="small"),
                    "overlayType": st.column_config.SelectboxColumn("Overlay", options=MIXED_OVERLAY_TYPES, width="small"),
                    "overlayTitle": st.column_config.TextColumn("Chữ Overlay", width="small"),
                    "background": st.column_config.SelectboxColumn("Background", options=BACKGROUNDS, width="small"),
                    "character": st.column_config.SelectboxColumn("Nhân vật", options=CHARACTERS, width="small"),
                    "pose": st.column_config.SelectboxColumn("Dáng", options=POSES, width="small"),
                    "expression": st.column_config.SelectboxColumn("Biểu cảm", options=EXPRESSIONS, width="small"),
                    "action": st.column_config.SelectboxColumn("Hành động", options=ACTIONS, width="small"),
                    "prop": st.column_config.SelectboxColumn("Prop", options=PROPS, width="small"),
                },
            )
            if st.button("💾 Lưu kịch bản đã sửa", type="primary", key="save_script_table"):
                old_by_id = {s.get("id"): s for s in cur_shots}
                new_shots = []
                for idx, row in enumerate(edited_rows):
                    if not isinstance(row, dict):
                        continue
                    sid = str(row.get("id") or f"SH{idx+1:03d}").strip()
                    base_shot = dict(old_by_id.get(sid) or {})
                    base_shot["id"] = sid
                    base_shot["badge"] = base_shot.get("badge") or sid
                    base_shot["title"] = str(row.get("title") or "")
                    base_shot["narration"] = str(row.get("narration") or "")
                    base_shot["hookStyle"] = row.get("hookStyle") if row.get("hookStyle") in HOOK_STYLES else "none"
                    base_shot["overlayType"] = row.get("overlayType") if row.get("overlayType") in MIXED_OVERLAY_TYPES else "none"
                    base_shot["overlayTitle"] = str(row.get("overlayTitle") or "")
                    base_shot["background"] = row.get("background") if row.get("background") in BACKGROUNDS else "dark_studio"
                    base_shot["character"] = row.get("character") if row.get("character") in CHARACTERS else "modern_boy"
                    base_shot["pose"] = row.get("pose") if row.get("pose") in POSES else "idle"
                    base_shot["expression"] = row.get("expression") if row.get("expression") in EXPRESSIONS else "neutral"
                    base_shot["action"] = row.get("action") if row.get("action") in ACTIONS else "none"
                    base_shot["prop"] = row.get("prop") if row.get("prop") in PROPS else "none"
                    base_shot.setdefault("durationInFrames", 120)
                    new_shots.append(base_shot)
                project["shots"] = new_shots
                save_project(project)
                st.session_state["last_gemini_raw_json"] = json.dumps(project, ensure_ascii=False, indent=2)
                st.session_state.project_version += 1
                st.success(f"Đã lưu {len(new_shots)} shot vào project.json!")
                st.rerun()

        with ed_tab2:
            raw_display = st.session_state.get("last_gemini_raw_json") or json.dumps(
                project, ensure_ascii=False, indent=2
            )
            edited_json = st.text_area(
                "JSON kịch bản đầy đủ (có thể chỉnh sửa rồi bấm Áp dụng):",
                value=raw_display,
                height=420,
                key=f"gemini_raw_json_editor_{pv}",
            )
            if st.button("📥 Áp dụng JSON đã sửa", key="apply_raw_json_editor"):
                try:
                    parsed_proj = extract_json_from_text(edited_json, hook_preference=hook_preference)
                    st.session_state.project = parsed_proj
                    st.session_state["last_gemini_raw_json"] = json.dumps(
                        parsed_proj, ensure_ascii=False, indent=2
                    )
                    st.session_state.project_version += 1
                    save_project(parsed_proj)
                    st.success(f"Đã áp dụng {len(parsed_proj.get('shots', []))} shot!")
                    st.rerun()
                except Exception as e:
                    st.error(f"JSON không hợp lệ: {e}")
    else:
        st.info("Chưa có kịch bản nào. Hãy tạo bằng Gemini hoặc dán JSON ở trên.")

with tab2:
    st.subheader("Tạo Model Nhân vật & Cảnh quan (Miễn phí Pollinations.ai / Gemini / Upload)")
    p_col1, p_col2 = st.columns(2)
    with p_col1:
        provider_label = st.radio(
            "Nguồn tạo ảnh tự động",
            [
                "Pollinations.ai (Miễn phí 100%, không cần Key)",
                "Gemini Image API (Yêu cầu tài khoản có Billing)",
            ],
            horizontal=True,
        )
        img_provider = "pollinations" if provider_label.startswith("Pollinations") else "gemini"
    with p_col2:
        img_model = st.text_input(
            "Model Gemini (chỉ dùng nếu chọn Gemini Image API)",
            value="gemini-2.5-flash-image",
            disabled=(img_provider != "gemini"),
        )

    col_char, col_bg = st.columns(2)
    with col_char:
        st.markdown("### 🧑 Model Nhân vật 2D")
        char_desc = st.text_area(
            "Mô tả trang phục / nhân vật (theo style đầu tròn trắng nét đen)",
            value="traditional dark blue Japanese kimono and grey hakama pants, samurai topknot hair, holding a history book",
            height=90,
        )
        remove_bg = st.checkbox("Tự động tách nền trắng (PNG trong suốt)", value=True)

        c_btn1, c_btn2 = st.columns(2)
        with c_btn1:
            if st.button("🎨 Tạo Nhân vật & Gắn mọi Shot", type="primary", use_container_width=True):
                if img_provider == "gemini" and not st.session_state.gemini_key.strip():
                    st.error("Vui lòng nhập Gemini API Key ở Sidebar hoặc chọn Pollinations.ai.")
                else:
                    with st.spinner(f"Đang tạo nhân vật bằng {img_provider}..."):
                        try:
                            rel_char = generate_character_asset(
                                description=char_desc,
                                provider=img_provider,
                                api_key=st.session_state.gemini_key,
                                model=img_model.strip() or "gemini-2.5-flash-image",
                                remove_bg=remove_bg,
                            )
                            for s in project.get("shots", []):
                                s["customCharacterImage"] = rel_char
                            save_project(project)
                            st.success("Đã tạo nhân vật và gắn vào tất cả các Shot!")
                            st.rerun()
                        except Exception as e:
                            st.error(f"Lỗi tạo nhân vật: {e}")
        with c_btn2:
            if st.button("↩️ Dùng Nhân vật 2D SVG mặc định", use_container_width=True):
                for s in project.get("shots", []):
                    s.pop("customCharacterImage", None)
                save_project(project)
                st.success("Đã chuyển về nhân vật 2D SVG mặc định!")
                st.rerun()

        up_char = st.file_uploader(
            "📤 Hoặc tải ảnh nhân vật có sẵn (Google Flow / Gemini web / ChatGPT)",
            type=["png", "jpg", "jpeg", "webp"],
            key="upload_char_img",
        )
        if up_char is not None and st.button("💾 Áp dụng ảnh nhân vật đã tải lên", use_container_width=True):
            save_uploaded_character(project, up_char.getvalue(), remove_bg=remove_bg)
            st.success("Đã áp dụng ảnh nhân vật tải lên cho toàn bộ Shot!")
            st.rerun()

        char_file = PUBLIC_ASSETS_DIR / "character_main.png"
        if char_file.exists():
            st.image(str(char_file), caption="Model nhân vật đơn lẻ", width=200)

        st.divider()
        st.markdown("#### 🗂️ Kho ảnh Nhân vật PNG theo vai (`assets/characters/`)")
        avail_pngs = list_character_pngs()
        if avail_pngs:
            st.caption(f"Đang có sẵn {len(avail_pngs)} nhân vật PNG: `{'`, `'.join(avail_pngs)}`")
            lib_b1, lib_b2 = st.columns(2)
            with lib_b1:
                if st.button("🖼️ Áp dụng kho PNG theo vai", use_container_width=True):
                    st.session_state.project, cnt = apply_character_png_library(project)
                    st.success(f"Đã gắn ảnh PNG chi tiết cao cho {cnt} Shot!")
                    st.rerun()
            with lib_b2:
                if st.button("↩️ Quay lại dùng SVG", use_container_width=True):
                    st.session_state.project = clear_character_png_library(project)
                    st.success("Đã chuyển về nhân vật SVG!")
                    st.rerun()
        else:
            st.caption("Chưa có ảnh nào trong `remotion/public/assets/characters/`.")

    with col_bg:
        is_portrait_proj = int(project.get("height", 1080)) > int(project.get("width", 1920))
        st.markdown(
            f"### 🏞️ Cảnh quan (Background) theo Kịch bản — `{'9:16 Dọc' if is_portrait_proj else '16:9 Ngang'}`"
        )
        bg_style = st.text_area(
            "Style Bible 2.5D (Phong cách chung khóa đồng bộ cho toàn bộ ảnh nền)",
            value=get_effective_style_bible(project),
            height=90,
            key=f"tab2_style_bible_{pv}",
        )
        skip_bg_existing = st.checkbox(
            "Bỏ qua Shot đã có ảnh nền (chỉ tạo shot còn thiếu)",
            value=True,
            key="tab2_skip_existing_bg",
        )

        shots = project.get("shots", [])
        if shots:
            shot_options = [f"{i + 1}. {s['id']} - {s.get('title', '')}" for i, s in enumerate(shots)]
            sel_bg_shot = st.selectbox("Chọn Shot để tạo/tải cảnh quan", shot_options, key="bg_gen_sel")
            sel_bg_idx = shot_options.index(sel_bg_shot)
            sel_sb = shots[sel_bg_idx].get("storyboard") if isinstance(shots[sel_bg_idx].get("storyboard"), dict) else {}
            if sel_sb.get("backgroundPrompt"):
                st.caption(f"🎯 Đang dùng Storyboard Prompt cho {shots[sel_bg_idx]['id']}: `{sel_sb['backgroundPrompt'][:140]}...`")

            b_bg1, b_bg2, b_bg3 = st.columns(3)
            with b_bg1:
                if st.button("🖼️ Tạo cảnh Shot này", use_container_width=True):
                    if img_provider == "gemini" and not st.session_state.gemini_key.strip():
                        st.error("Vui lòng nhập Gemini API Key ở tab ⚙️ Cài đặt hoặc chọn Pollinations.ai.")
                    else:
                        project["styleBible"] = bg_style.strip() or DEFAULT_STYLE_BIBLE_25D
                        save_local_settings({"style_bible": project["styleBible"]})
                        with st.spinner(f"Đang tạo cảnh cho {shots[sel_bg_idx]['id']}..."):
                            try:
                                rel_bg = generate_shot_background_asset(
                                    project=project,
                                    shot_index=sel_bg_idx,
                                    style_prompt=project["styleBible"],
                                    provider=img_provider,
                                    api_key=st.session_state.gemini_key,
                                    model=img_model.strip() or "gemini-2.5-flash-image",
                                    skip_existing=False,
                                )
                                st.success(f"Đã tạo cảnh: {rel_bg}")
                                st.rerun()
                            except Exception as e:
                                st.error(f"Lỗi tạo cảnh: {e}")
            with b_bg2:
                if st.button("⚡ Tạo cảnh TẤT CẢ Shot", type="primary", use_container_width=True):
                    if img_provider == "gemini" and not st.session_state.gemini_key.strip():
                        st.error("Vui lòng nhập Gemini API Key ở tab ⚙️ Cài đặt hoặc chọn Pollinations.ai.")
                    else:
                        project["styleBible"] = bg_style.strip() or DEFAULT_STYLE_BIBLE_25D
                        save_local_settings({"style_bible": project["styleBible"]})
                        status_bg = st.empty()
                        progress = st.progress(0)

                        def _on_bg_prog(done: int, total: int, msg: str) -> None:
                            status_bg.info(msg)
                            progress.progress(done / max(1, total))

                        try:
                            generate_all_shot_backgrounds(
                                project=project,
                                style_prompt=project["styleBible"],
                                provider=img_provider,
                                api_key=st.session_state.gemini_key,
                                model=img_model.strip() or "gemini-2.5-flash-image",
                                skip_existing=skip_bg_existing,
                                progress_cb=_on_bg_prog,
                            )
                            st.success("Đã tạo cảnh quan AI khớp thoại cho toàn bộ Shot!")
                            st.rerun()
                        except Exception as e:
                            st.error(f"Lỗi tạo cảnh hàng loạt: {e}")
            with b_bg3:
                if st.button("↩️ Dùng Cảnh SVG mặc định", use_container_width=True):
                    for s in shots:
                        s.pop("customBackgroundImage", None)
                    save_project(project)
                    st.success("Đã chuyển về cảnh quan SVG mặc định!")
                    st.rerun()

            up_bg = st.file_uploader(
                f"📤 Hoặc tải ảnh cảnh quan lên cho {shots[sel_bg_idx]['id']}",
                type=["png", "jpg", "jpeg", "webp"],
                key="upload_bg_img",
            )
            if up_bg is not None and st.button("💾 Áp dụng ảnh cảnh cho Shot này", use_container_width=True):
                save_uploaded_shot_background(project, sel_bg_idx, up_bg.getvalue())
                st.success(f"Đã gắn ảnh cảnh cho {shots[sel_bg_idx]['id']}!")
                st.rerun()

            cur_bg = shots[sel_bg_idx].get("customBackgroundImage")
            if cur_bg:
                bg_path = PUBLIC_ASSETS_DIR.parent / cur_bg
                if bg_path.exists():
                    st.image(str(bg_path), caption=f"Cảnh quan {shots[sel_bg_idx]['id']}", use_container_width=True)

with tab3:
    st.subheader("Tạo giọng đọc (Edge-TTS / VieNeu-TTS Local / TikTok / Windows Local) & tự động căn frame")
    tts_provider_label = st.radio(
        "Chọn nguồn giọng đọc (TTS Engine)",
        [
            "Edge-TTS (Miễn phí, Anh / Nhật / Việt + Biểu cảm)",
            "VieNeu-TTS Local (48kHz Offline - Biểu cảm & Tag [cười]/[thở dài])",
            "TikTok TTS (Giọng TikTok VN / EN / JP)",
            "Windows Local Offline (SAPI5 - Không cần mạng)",
        ],
        horizontal=True,
        key="tts_provider_radio",
    )

    tiktok_session_id = ""
    tiktok_endpoint = ""
    auto_emotion_voice = True

    c1, c2 = st.columns(2)
    if tts_provider_label.startswith("Edge-TTS"):
        tts_provider = "edge"
        with c1:
            voice = st.selectbox("Chọn giọng đọc (Edge-TTS)", POPULAR_VOICES, index=0, key="tts_edge_voice")
            auto_emotion_voice = st.checkbox(
                "🎭 Tự chỉnh cao độ & tốc độ theo cảm xúc Shot",
                value=True,
                key="tts_auto_emo",
            )
    elif tts_provider_label.startswith("VieNeu-TTS"):
        tts_provider = "vieneu"
        with c1:
            vn_labels = [label for _, label in VIENEU_VOICES]
            vn_sel = st.selectbox("Chọn phong cách đọc (VieNeu-TTS v3 Turbo)", vn_labels, index=0, key="tts_vieneu_voice")
            voice = VIENEU_VOICES[vn_labels.index(vn_sel)][0]
            if is_vieneu_available():
                st.caption("✅ Đã sẵn sàng tại `D:\\AI\\VieNeu-TTS` (chạy CPU ONNX local 48kHz, hỗ trợ tag `[cười]`, `[thở dài]`, `[hắng giọng]` trong lời thoại).")
            else:
                st.warning("Chưa tìm thấy `D:\\AI\\VieNeu-TTS\\.venv`.")
    elif tts_provider_label.startswith("TikTok"):
        tts_provider = "tiktok"
        with c1:
            tk_labels = [label for _, label in TIKTOK_VOICES]
            tk_sel = st.selectbox("Chọn giọng đọc TikTok", tk_labels, index=0, key="tts_tiktok_voice")
            voice = TIKTOK_VOICES[tk_labels.index(tk_sel)][0]
        with st.expander("⚙️ Tùy chọn nâng cao TikTok TTS (sessionid / proxy tùy chỉnh)", expanded=False):
            st.caption(
                "Mặc định dùng proxy TikTok TTS miễn phí (không cần đăng nhập). "
                "Nếu proxy bận hoặc muốn gọi trực tiếp TikTok API, dán `sessionid` cookie tài khoản TikTok vào đây (không lưu vào file)."
            )
            tiktok_session_id = st.text_input(
                "TikTok sessionid (tùy chọn)",
                value="",
                type="password",
                key="tts_tiktok_sid",
            )
            tiktok_endpoint = st.text_input(
                "Proxy Endpoint tùy chỉnh (để trống = mặc định)",
                value="",
                placeholder="https://tiktok-tts.weilnet.workers.dev/api/generation",
                key="tts_tiktok_ep",
            )
    else:
        tts_provider = "local_windows"
        local_voices = list_windows_local_voices()
        with c1:
            if local_voices:
                voice = st.selectbox(
                    "Chọn giọng Windows Local (SAPI5)",
                    local_voices,
                    index=0,
                    key="tts_local_voice",
                )
            else:
                voice = ""
                st.warning("Không tìm thấy giọng Windows SAPI5 nào trên máy.")
        st.caption(
            "Chạy 100% offline trên Windows (không cần Internet). "
            "Muốn thêm giọng tiếng Việt/Nhật offline, cài thêm Speech Pack trong Windows Settings → Time & language → Speech."
        )

    with c2:
        rate = st.select_slider(
            "Tốc độ đọc",
            options=["-20%", "-10%", "+0%", "+10%", "+20%"],
            value="+0%",
            key="tts_rate",
        )
        secondary_voice = ""
        if tts_provider == "edge":
            secondary_voice = st.selectbox(
                "Giọng Nhân vật 2 (Multi-Voice Cast cho cảnh đối thoại)",
                [""] + POPULAR_VOICES,
                index=0,
                format_func=lambda v: "— Dùng chung 1 giọng —" if v == "" else v,
                key="tts_sec_voice",
            )

    if st.button("🎙️ Tạo Audio cho tất cả Shot & Tự căn Frame", type="primary"):
        with st.spinner(f"Đang tổng hợp giọng đọc bằng {tts_provider_label.split(' (')[0]}..."):
            try:
                updated = generate_all_tts(
                    project,
                    voice=voice,
                    rate=rate,
                    provider=tts_provider,
                    tiktok_session_id=tiktok_session_id,
                    tiktok_endpoint=tiktok_endpoint,
                    secondary_voice=secondary_voice,
                    auto_emotion_voice=auto_emotion_voice,
                )
                st.session_state.project = updated
                st.success("Hoàn tất tạo âm thanh và đồng bộ thời lượng từng shot!")
                st.rerun()
            except Exception as e:
                st.error(f"Lỗi TTS: {e}")

    st.divider()
    for s in project.get("shots", []):
        st.write(
            f"**{s['id']}** · `{s.get('durationInFrames', 90)} frames` "
            f"· Audio: `{s.get('audioFile', 'Chưa có')}` — {s.get('narration', '')}"
        )

with tab4:
    with st.expander("🎛️ Cấu hình Video, Khung hình (Ngang/Dọc), Engine (2.5D/3D/VTP), Phụ đề & Nhạc nền", expanded=True):
        vc1, vc2, vc3 = st.columns(3)
        with vc1:
            aspect_choice = st.radio(
                "Định dạng khung hình",
                ["16:9 Ngang (YouTube)", "9:16 Dọc (Shorts / TikTok)"],
                index=1 if int(project.get("height", 1080)) > int(project.get("width", 1920)) else 0,
                key=f"proj_aspect_{pv}",
            )
            if aspect_choice.startswith("9:16"):
                if int(project.get("width", 1920)) >= int(project.get("height", 1080)):
                    project["width"], project["height"] = 1080, 1920
            else:
                if int(project.get("height", 1080)) > int(project.get("width", 1920)):
                    project["width"], project["height"] = 1920, 1080
            cur_render_mode = project.get("renderMode") or "2.5d"
            project["renderMode"] = st.selectbox(
                "Engine Render",
                RENDER_MODES,
                index=RENDER_MODES.index(cur_render_mode) if cur_render_mode in RENDER_MODES else 0,
                format_func=lambda m: (
                    "🎬 VideoToolPublic (3D + PixiJS)"
                    if m == "vtp"
                    else "🧊 3D Toon + GLB Studio"
                    if m == "3d"
                    else "🎨 2.5D Vector / Cutout"
                ),
            )
        with vc2:
            project["showSubtitles"] = st.checkbox(
                "Hiển thị phụ đề trên video",
                value=bool(project.get("showSubtitles", True)),
            )
            cur_sub_style = project.get("subtitleStyle") or "word_pop"
            project["subtitleStyle"] = st.selectbox(
                "Kiểu phụ đề",
                SUBTITLE_STYLES,
                index=SUBTITLE_STYLES.index(cur_sub_style) if cur_sub_style in SUBTITLE_STYLES else 0,
                help="word_pop: 1-2 chữ nảy màu vàng | shorts_chunk: 2-4 chữ | classic_box: khung hộp",
            )
            project["enableSfx"] = st.checkbox(
                "Tự động chèn SFX (whoosh / boom / ding)",
                value=bool(project.get("enableSfx", True)),
            )
        with vc3:
            bgm_labels = {
                "cheerful": "🌤️ Vui tươi (Kalimba / Ukulele)",
                "playful": "😄 Dí dỏm (Marimba)",
                "chill_happy": "☕ Thư giãn (Lo-fi Acoustic)",
                "mystery": "🕵️ Bí ẩn, kịch tính (Mystery)",
                "cinematic": "🎬 Điện ảnh (Cinematic)",
                "lofi": "🎧 Lo-fi nhẹ",
                "upbeat": "⚡ Sôi động (Upbeat)",
                "none": "🔇 Không nhạc nền",
            }
            cur_bgm = project.get("bgmMood") or "cheerful"
            project["bgmMood"] = st.selectbox(
                "Nhạc nền (BGM)",
                BGM_MOODS,
                index=BGM_MOODS.index(cur_bgm) if cur_bgm in BGM_MOODS else 0,
                format_func=lambda b: bgm_labels.get(b, b),
            )
            project["bgmVolume"] = st.slider(
                "Âm lượng BGM",
                min_value=0.0,
                max_value=0.30,
                value=min(0.30, float(project.get("bgmVolume", 0.08))),
                step=0.02,
            )
        if project["renderMode"] == "3d":
            up_glb = st.file_uploader(
                "📦 Tải lên Model 3D (.glb / .gltf)",
                type=["glb", "gltf"],
                key="tab4_glb_upload",
            )
            if up_glb is not None:
                models_dir = REMOTION_DIR / "public" / "models"
                models_dir.mkdir(parents=True, exist_ok=True)
                (models_dir / up_glb.name).write_bytes(up_glb.getvalue())
                st.success(f"Đã lưu `models/{up_glb.name}`!")
            existing_glbs = list_glb_models()
            st.caption(
                f"Model hiện có ({len(existing_glbs)}): "
                + (", ".join(existing_glbs) if existing_glbs else "(chưa có — dùng 3D Toon dựng sẵn)")
            )

    shots = project.get("shots", [])
    if not shots:
        st.info("Chưa có shot nào.")
    else:
        with st.container(border=True):
            st.markdown("#### 🎯 Đồng bộ 2.5D Khớp Thoại (1-Click)")
            sb_style_val = st.text_input(
                "Style Bible 2.5D (Phong cách chung gắn vào mọi prompt cảnh quan để đồng bộ nét vẽ)",
                value=get_effective_style_bible(project),
                key=f"tab4_style_bible_{pv}",
            )
            am_c1, am_c2, am_c3 = st.columns([1.45, 1.45, 0.9])
            with am_c3:
                am_skip_bg = st.checkbox(
                    "Bỏ qua nền đã tạo",
                    value=True,
                    key="tab4_skip_bg",
                )
            with am_c1:
                has_gkey = bool((st.session_state.get("gemini_key") or "").strip())
                am_label = (
                    "✨ 1-Click: Khớp Nhân vật + Cảnh + Overlay 2.5D (Gemini)"
                    if has_gkey
                    else "⚡ 1-Click: Khớp Nhân vật + Cảnh + Overlay 2.5D (Offline)"
                )
                if st.button(am_label, type="primary", use_container_width=True, key="btn_auto_match_25d"):
                    with st.spinner("Đang phân tích từng câu thoại & đồng bộ toàn bộ cảnh, nhân vật, overlay, SVG 2.5D..."):
                        sb_model = (
                            st.session_state.gemini_models[0]
                            if st.session_state.get("gemini_models")
                            else "gemini-2.5-flash-lite"
                        )
                        updated_proj, src_used = auto_match_25d_project(
                            project=project,
                            api_key=st.session_state.get("gemini_key", ""),
                            language="Vietnamese",
                            model=sb_model,
                            use_gemini=has_gkey,
                            style_bible=sb_style_val,
                        )
                        st.session_state.project = updated_proj
                        st.session_state.project_version += 1
                        st.success(f"Đã đồng bộ 2.5D khớp thoại cho {len(updated_proj.get('shots', []))} shot (nguồn: `{src_used}`)!")
                        st.rerun()
            with am_c2:
                pref_img_prov = (st.session_state.get("local_settings") or {}).get("image_provider", "pollinations")
                if pref_img_prov == "gemini" and not (st.session_state.get("gemini_key") or "").strip():
                    pref_img_prov = "pollinations"
                if st.button(
                    f"🖼️ 1-Click: Tạo Ảnh Nền AI mọi Shot ({pref_img_prov})",
                    use_container_width=True,
                    key="btn_auto_gen_all_bg_25d",
                ):
                    project["styleBible"] = sb_style_val.strip() or DEFAULT_STYLE_BIBLE_25D
                    save_local_settings({"style_bible": project["styleBible"]})
                    st_msg = st.empty()
                    st_bar = st.progress(0)

                    def _cb_tab4_bg(done: int, total: int, msg: str) -> None:
                        st_msg.info(msg)
                        st_bar.progress(done / max(1, total))

                    try:
                        cnt_bg = generate_all_shot_backgrounds(
                            project=project,
                            style_prompt=project["styleBible"],
                            provider=pref_img_prov,
                            api_key=st.session_state.get("gemini_key", ""),
                            skip_existing=am_skip_bg,
                            progress_cb=_cb_tab4_bg,
                        )
                        st.session_state.project_version += 1
                        st.success(f"Đã tạo xong {cnt_bg} ảnh nền AI đúng tỷ lệ khung hình!")
                        st.rerun()
                    except Exception as e:
                        st.error(f"Lỗi tạo ảnh nền hàng loạt: {e}")

        pending_count = sum(1 for s in shots if isinstance(s.get("storyboardSuggestion"), dict))
        with st.expander(
            f"🎬 Shot Storyboard Analyzer (Phân tích kịch bản & gợi ý hình ảnh)"
            + (f" — 🔔 {pending_count} gợi ý chờ duyệt" if pending_count else ""),
            expanded=bool(pending_count),
        ):
            st.caption(
                "Phân tích toàn bộ tiêu đề, lời thoại và các shot liền kề để gợi ý Bối cảnh, Cảm xúc, Hành động và Chi tiết góc máy/ánh sáng. "
                "Gợi ý được lưu riêng để bạn xem trước rồi mới khóa vào thiết lập render."
            )
            sb_col1, sb_col2 = st.columns([1.2, 1])
            with sb_col1:
                sb_lang = st.selectbox(
                    "Ngôn ngữ ghi chú phân tích",
                    ["Vietnamese", "English", "Japanese"],
                    index=0,
                    key="sb_lang",
                )
                sb_b1, sb_b2 = st.columns(2)
                with sb_b1:
                    if st.button("⚡ Phân tích nhanh Offline (Không cần Key)", use_container_width=True):
                        sugs = analyze_shot_storyboard_deterministic(project)
                        st.session_state.project = attach_storyboard_suggestions(project, sugs)
                        st.success(f"Đã tạo gợi ý storyboard offline cho {len(sugs)} shot! Hãy xem và duyệt bên dưới.")
                        st.rerun()
                with sb_b2:
                    if st.button("✨ Phân tích sâu bằng Gemini API", type="primary", use_container_width=True):
                        if not st.session_state.gemini_key.strip():
                            st.error("Nhập Gemini API Key ở Sidebar hoặc dùng chế độ Offline / Copy Prompt bên phải.")
                        else:
                            with st.spinner("Đang phân tích mạch truyện & gợi ý storyboard bằng Gemini..."):
                                try:
                                    sb_model = (
                                        st.session_state.gemini_models[0]
                                        if st.session_state.get("gemini_models")
                                        else "gemini-3.5-flash-lite"
                                    )
                                    sugs = analyze_project_storyboard_with_gemini(
                                        api_key=st.session_state.gemini_key,
                                        project=project,
                                        language=sb_lang,
                                        model=sb_model,
                                    )
                                    st.session_state.project = attach_storyboard_suggestions(project, sugs)
                                    st.success(f"Đã tạo gợi ý Gemini storyboard cho {len(sugs)} shot!")
                                    st.rerun()
                                except Exception as e:
                                    st.error(f"Lỗi phân tích storyboard: {e}")

            with sb_col2:
                with st.popover("📋 Copy Prompt & Dán JSON (Không cần API Key)", use_container_width=True):
                    sb_prompt = build_storyboard_analysis_prompt(project, language=sb_lang)
                    st.code(sb_prompt, language="text")
                    pasted_sb = st.text_area(
                        "Dán JSON gợi ý storyboard từ ChatGPT / Claude / Gemini web:",
                        height=140,
                        key="sb_paste_json",
                    )
                    if st.button("📥 Nạp gợi ý Storyboard từ JSON", use_container_width=True):
                        try:
                            sugs = parse_storyboard_suggestions(pasted_sb, project, source="pasted_json")
                            st.session_state.project = attach_storyboard_suggestions(project, sugs)
                            st.success(f"Đã nạp gợi ý storyboard cho {len(sugs)} shot!")
                            st.rerun()
                        except Exception as e:
                            st.error(f"JSON gợi ý không hợp lệ: {e}")

            if pending_count > 0:
                ap1, ap2 = st.columns(2)
                with ap1:
                    if st.button(
                        f"✅ Áp dụng TẤT CẢ {pending_count} gợi ý vào thiết lập Render",
                        type="primary",
                        use_container_width=True,
                    ):
                        st.session_state.project, cnt = apply_all_storyboard_suggestions(project)
                        st.session_state.project_version += 1
                        st.success(f"Đã khóa gợi ý storyboard vào {cnt} shot!")
                        st.rerun()
                with ap2:
                    if st.button("🗑️ Bỏ tất cả gợi ý chờ duyệt", use_container_width=True):
                        st.session_state.project = discard_storyboard_suggestions(project)
                        st.info("Đã xóa các gợi ý chờ duyệt (giữ nguyên thiết lập render đang khóa).")
                        st.rerun()

        top_c1, top_c2, top_c3, top_c4, top_c5 = st.columns([1.4, 0.85, 0.95, 0.9, 0.9])
        with top_c1:
            shot_ids = [
                f"{i + 1}. {s['id']} - {s.get('title', '')}"
                + (" 💡" if isinstance(s.get("storyboardSuggestion"), dict) else "")
                for i, s in enumerate(shots)
            ]
            selected_label = st.selectbox("Chọn Shot để chỉnh & xem trước", shot_ids)
            idx = shot_ids.index(selected_label)
            shot = shots[idx]
        with top_c2:
            st.write("")
            st.write("")
            hk_b0, hk_b1, hk_b2 = st.columns(3)
            with hk_b0:
                if st.button("🤖 Auto Hook", use_container_width=True, help="Tự chọn Hook khớp nội dung SH001"):
                    st.session_state.project = apply_auto_hook_from_script(project)
                    st.session_state.project_version += 1
                    chosen_h = st.session_state.project["shots"][0].get("hookStyle", "curiosity_whisper")
                    st.success(f"Đã chọn Hook theo kịch bản SH001: `{chosen_h}`!")
                    st.rerun()
            with hk_b1:
                if st.button("🧲 Tò Mò", use_container_width=True, help="Mở đầu mượt, gây tò mò (không rung giật)"):
                    st.session_state.project = apply_curiosity_hook_to_first_shot(project)
                    st.session_state.project_version += 1
                    st.success("Đã bật Hook Tò Mò mượt mà cho SH001!")
                    st.rerun()
            with hk_b2:
                if st.button("🔥 Sốc", use_container_width=True, help="Mở đầu giật gân mạnh (crash zoom + speed lines)"):
                    st.session_state.project = apply_dramatic_hook_to_first_shot(project)
                    st.session_state.project_version += 1
                    st.success("Đã nâng cấp SH001 thành Hook Sốc (theo hết câu mở đầu)!")
                    st.rerun()
        with top_c3:
            st.write("")
            st.write("")
            if st.button(
                "✨ 2.5D Diorama Pro",
                use_container_width=True,
                help="Áp dụng trọn bộ 2.5D Paper-Diorama (5 lớp chiều sâu, viền sticker kem, nhịp 6 góc cam, DOF blur, tiền cảnh, Infographic 2D & phụ đề 1-3 chữ)",
            ):
                st.session_state.project = apply_chibi_25d_preset(project)
                st.session_state.project_version += 1
                st.success("Đã nâng cấp toàn dự án sang 2.5D Paper-Diorama Pro!")
                st.rerun()
        with top_c4:
            st.write("")
            st.write("")
            if st.button(f"🎲 Random BG ({len(BACKGROUNDS)})", use_container_width=True):
                st.session_state.project = randomize_backgrounds(project)
                st.session_state.project_version += 1
                st.success(f"Đã random {len(BACKGROUNDS)} bối cảnh!")
                st.rerun()
        with top_c5:
            st.write("")
            st.write("")
            if st.button("🎭 Auto khớp NV", use_container_width=True):
                st.session_state.project = auto_diversify_shots(project)
                st.session_state.project_version += 1
                st.success("Đã chọn nhân vật hợp cảnh & đa dạng biểu cảm cho mọi Shot!")
                st.rerun()

        col_left, col_right = st.columns([1.2, 1])
        with col_left:
            sug = shot.get("storyboardSuggestion")
            if isinstance(sug, dict):
                sug_sb = sug.get("storyboard") if isinstance(sug.get("storyboard"), dict) else {}
                with st.container(border=True):
                    st.markdown(f"**💡 Gợi ý Storyboard cho `{shot['id']}` (Chưa khóa — nguồn: `{sug.get('source', 'analyzer')}`)**")
                    st.markdown(
                        f"- **Bối cảnh:** `{sug.get('background')}` · Ánh sáng: `{sug.get('lightingMood')}` · Không khí: `{sug.get('atmosphere')}` — {sug_sb.get('backgroundNote', '')}\n"
                        f"- **Cảm xúc:** `{sug.get('expression')}` / Tư thế `{sug.get('pose')}` (cường độ `{sug_sb.get('emotionIntensity', 'medium')}`) — {sug_sb.get('emotionNote', '')}\n"
                        f"- **Hành động:** NV `{sug.get('character')}`"
                        + (f" + NV2 `{sug.get('secondCharacter')}`" if sug.get("secondCharacter") not in (None, "none") else "")
                        + f" · Action `{sug.get('action')}` · Tương tác `{sug.get('interaction', 'none')}` · Prop `{sug.get('prop')}` — {sug_sb.get('actionNote', '')}\n"
                        f"- **Chi tiết hình ảnh:** Góc máy `{sug.get('cameraFraming')}` (zoom `{sug.get('cameraZoom')}`) · Điểm nhấn: {sug_sb.get('focalPoint', '')} — {sug_sb.get('visualDetail', '')}"
                    )
                    if sug_sb.get("backgroundPrompt"):
                        st.caption(f"🖼️ Background Prompt gợi ý: `{sug_sb['backgroundPrompt']}`")
                    sb_act1, sb_act2 = st.columns(2)
                    with sb_act1:
                        if st.button("✅ Áp dụng gợi ý vào Shot này", type="primary", use_container_width=True, key=f"apply_sb_{pv}_{idx}"):
                            st.session_state.project = apply_storyboard_suggestion_to_shot(project, idx)
                            st.session_state.project_version += 1
                            st.success(f"Đã khóa gợi ý vào {shot['id']}!")
                            st.rerun()
                    with sb_act2:
                        if st.button("🗑️ Bỏ gợi ý Shot này", use_container_width=True, key=f"discard_sb_{pv}_{idx}"):
                            st.session_state.project = discard_storyboard_suggestions(project, idx)
                            st.rerun()

            st.markdown(f"#### 🔒 Thiết lập Render đang khóa (`{shot['id']}`)")
            tk1, tk2 = st.columns([2, 1.1])
            with tk1:
                shot["title"] = st.text_input("Tiêu đề shot", value=shot.get("title", ""), key=f"t_{pv}_{idx}")
            with tk2:
                cur_sk = shot.get("shotKind") if shot.get("shotKind") in SHOT_KINDS else "character_action"
                shot["shotKind"] = st.selectbox(
                    "Bố cục 2.5D (Shot Kind)",
                    SHOT_KINDS,
                    index=SHOT_KINDS.index(cur_sk),
                    format_func=lambda k: "🎭 Nhân vật chính giữa" if k == "character_action" else "📊 Đồ họa + MC góc trái",
                    key=f"sk_{pv}_{idx}",
                )
            shot["narration"] = st.text_area(
                "Lời thoại", value=shot.get("narration", ""), key=f"n_{pv}_{idx}", height=90
            )
            co1, co2 = st.columns(2)
            with co1:
                shot["calloutText"] = st.text_input(
                    "Thẻ nhấn mạnh (vd: 1945, +300%)",
                    value=shot.get("calloutText") or "",
                    key=f"co_t_{pv}_{idx}",
                )
            with co2:
                shot["calloutSubtext"] = st.text_input(
                    "Chú thích thẻ nhấn mạnh",
                    value=shot.get("calloutSubtext") or "",
                    key=f"co_s_{pv}_{idx}",
                )
            c1, c2, c3, c4_ch = st.columns(4)
            with c1:
                shot["background"] = st.selectbox(
                    "Bối cảnh SVG",
                    BACKGROUNDS,
                    index=BACKGROUNDS.index(shot.get("background", "dark_studio"))
                    if shot.get("background") in BACKGROUNDS
                    else 0,
                    key=f"bg_{pv}_{idx}",
                )
            with c2:
                cur_char = shot.get("character") or "samurai"
                shot["character"] = st.selectbox(
                    "Nhân vật chính",
                    CHARACTERS,
                    index=CHARACTERS.index(cur_char) if cur_char in CHARACTERS else 0,
                    key=f"ch_{pv}_{idx}",
                )
            with c3:
                shot["pose"] = st.selectbox(
                    "Tư thế",
                    POSES,
                    index=POSES.index(shot.get("pose", "idle"))
                    if shot.get("pose") in POSES
                    else 0,
                    key=f"pose_{pv}_{idx}",
                )
            with c4_ch:
                shot["expression"] = st.selectbox(
                    "Biểu cảm",
                    EXPRESSIONS,
                    index=EXPRESSIONS.index(shot.get("expression", "neutral"))
                    if shot.get("expression") in EXPRESSIONS
                    else 0,
                    key=f"exp_{pv}_{idx}",
                )

            sc1, sc2, sc3 = st.columns(3)
            sec_options = ["none"] + CHARACTERS
            with sc1:
                cur_sec = shot.get("secondCharacter") or "none"
                shot["secondCharacter"] = st.selectbox(
                    "Nhân vật 2 (Đối thoại)",
                    sec_options,
                    index=sec_options.index(cur_sec) if cur_sec in sec_options else 0,
                    key=f"sec_ch_{pv}_{idx}",
                )
            with sc2:
                cur_sp = shot.get("secondPose") or "idle"
                shot["secondPose"] = st.selectbox(
                    "Tư thế NV 2",
                    POSES,
                    index=POSES.index(cur_sp) if cur_sp in POSES else 0,
                    key=f"sec_p_{pv}_{idx}",
                )
            with sc3:
                cur_se = shot.get("secondExpression") or "neutral"
                shot["secondExpression"] = st.selectbox(
                    "Biểu cảm NV 2",
                    EXPRESSIONS,
                    index=EXPRESSIONS.index(cur_se) if cur_se in EXPRESSIONS else 0,
                    key=f"sec_e_{pv}_{idx}",
                )

            ia1, ia2, ia3 = st.columns(3)
            with ia1:
                cur_inter = shot.get("interaction") or "none"
                shot["interaction"] = st.selectbox(
                    "Tương tác giữa các NV",
                    INTERACTIONS,
                    index=INTERACTIONS.index(cur_inter) if cur_inter in INTERACTIONS else 0,
                    key=f"inter_{pv}_{idx}",
                )
            with ia2:
                shot["speechBubble1"] = st.text_input(
                    "Bong bóng thoại NV 1 (ngắn)",
                    value=shot.get("speechBubble1") or "",
                    placeholder="vd: 6か月?! / Look!",
                    key=f"sb1_{pv}_{idx}",
                )
            with ia3:
                shot["speechBubble2"] = st.text_input(
                    "Bong bóng thoại NV 2 (ngắn)",
                    value=shot.get("speechBubble2") or "",
                    placeholder="vd: !! / Aha!",
                    key=f"sb2_{pv}_{idx}",
                )

            with st.expander("👥 Thêm Nhân vật 3 & 4 (Cảnh nhóm / Đám đông)", expanded=False):
                cur_extras = shot.get("extraCharacters") if isinstance(shot.get("extraCharacters"), list) else []
                ex_list = []
                for ex_i in range(2):
                    ex_cur = cur_extras[ex_i] if ex_i < len(cur_extras) and isinstance(cur_extras[ex_i], dict) else {}
                    ec1, ec2, ec3, ec4 = st.columns(4)
                    with ec1:
                        ex_ch = st.selectbox(
                            f"Nhân vật {ex_i + 3}",
                            sec_options,
                            index=sec_options.index(ex_cur.get("character", "none"))
                            if ex_cur.get("character", "none") in sec_options
                            else 0,
                            key=f"ex_ch_{pv}_{idx}_{ex_i}",
                        )
                    with ec2:
                        ex_p = st.selectbox(
                            f"Tư thế NV {ex_i + 3}",
                            POSES,
                            index=POSES.index(ex_cur.get("pose", "idle"))
                            if ex_cur.get("pose", "idle") in POSES
                            else 0,
                            key=f"ex_p_{pv}_{idx}_{ex_i}",
                        )
                    with ec3:
                        ex_e = st.selectbox(
                            f"Biểu cảm NV {ex_i + 3}",
                            EXPRESSIONS,
                            index=EXPRESSIONS.index(ex_cur.get("expression", "neutral"))
                            if ex_cur.get("expression", "neutral") in EXPRESSIONS
                            else 0,
                            key=f"ex_e_{pv}_{idx}_{ex_i}",
                        )
                    with ec4:
                        ex_b = st.text_input(
                            f"Bong bóng NV {ex_i + 3}",
                            value=ex_cur.get("speechBubble", ""),
                            key=f"ex_b_{pv}_{idx}_{ex_i}",
                        )
                    if ex_ch != "none":
                        entry = {"character": ex_ch, "pose": ex_p, "expression": ex_e}
                        if ex_b.strip():
                            entry["speechBubble"] = ex_b.strip()[:40]
                        ex_list.append(entry)
                if ex_list:
                    shot["extraCharacters"] = ex_list
                else:
                    shot.pop("extraCharacters", None)

            c4, c5, c6, c7 = st.columns(4)
            with c4:
                shot["prop"] = st.selectbox(
                    "Đạo cụ",
                    PROPS,
                    index=PROPS.index(shot.get("prop", "none"))
                    if shot.get("prop") in PROPS
                    else 0,
                    key=f"prop_{pv}_{idx}",
                )
            with c5:
                cur_action = shot.get("action") or "none"
                shot["action"] = st.selectbox(
                    "Hành động (Action)",
                    ACTIONS,
                    index=ACTIONS.index(cur_action) if cur_action in ACTIONS else 0,
                    key=f"act_{pv}_{idx}",
                )
            with c6:
                shot["durationInFrames"] = st.number_input(
                    "Số frames (30fps)",
                    min_value=30,
                    max_value=1800,
                    value=int(shot.get("durationInFrames", 120)),
                    key=f"dur_{pv}_{idx}",
                )
            with c7:
                shot["rewindEffect"] = st.checkbox(
                    "⏪ REWIND",
                    value=bool(shot.get("rewindEffect", False)),
                    key=f"rw_{pv}_{idx}",
                )

            cam1, cam2, cam3, cam4, cam5 = st.columns(5)
            with cam1:
                cur_framing = shot.get("cameraFraming") or "medium"
                shot["cameraFraming"] = st.selectbox(
                    "Góc máy (Framing)",
                    CAMERA_FRAMINGS,
                    index=CAMERA_FRAMINGS.index(cur_framing) if cur_framing in CAMERA_FRAMINGS else 1,
                    key=f"frm_{pv}_{idx}",
                )
            with cam2:
                cur_hook = shot.get("hookStyle") or "none"
                shot["hookStyle"] = st.selectbox(
                    "Hiệu ứng Hook mở đầu",
                    HOOK_STYLES,
                    index=HOOK_STYLES.index(cur_hook) if cur_hook in HOOK_STYLES else 0,
                    key=f"hk_{pv}_{idx}",
                )
            with cam3:
                cur_mood = shot.get("lightingMood") or "neutral"
                shot["lightingMood"] = st.selectbox(
                    "Ánh sáng (Lighting)",
                    LIGHTING_MOODS,
                    index=LIGHTING_MOODS.index(cur_mood) if cur_mood in LIGHTING_MOODS else 0,
                    key=f"lgt_{pv}_{idx}",
                )
            with cam4:
                cur_atm = shot.get("atmosphere") or "auto"
                shot["atmosphere"] = st.selectbox(
                    "Không khí (Atmosphere)",
                    ATMOSPHERE_OVERRIDES,
                    index=ATMOSPHERE_OVERRIDES.index(cur_atm) if cur_atm in ATMOSPHERE_OVERRIDES else 0,
                    key=f"atm_{pv}_{idx}",
                )
            with cam5:
                shot["cameraZoom"] = st.number_input(
                    "Camera Zoom",
                    min_value=1.00,
                    max_value=1.25,
                    value=float(shot.get("cameraZoom", 1.06)),
                    step=0.02,
                    key=f"zm_{pv}_{idx}",
                )

            d1, d2, d3, d4 = st.columns(4)
            with d1:
                cur_vs = shot.get("visualStyle") or "classic"
                shot["visualStyle"] = st.selectbox(
                    "Style NV (2.5D)",
                    VISUAL_STYLES,
                    index=VISUAL_STYLES.index(cur_vs) if cur_vs in VISUAL_STYLES else 0,
                    key=f"vs_{pv}_{idx}",
                )
            with d2:
                cur_fg = shot.get("foregroundParallax") or "none"
                shot["foregroundParallax"] = st.selectbox(
                    "Tiền cảnh Parallax",
                    FOREGROUND_PARALLAX,
                    index=FOREGROUND_PARALLAX.index(cur_fg) if cur_fg in FOREGROUND_PARALLAX else 0,
                    key=f"fg_{pv}_{idx}",
                )
            with d3:
                shot["depthBlur"] = st.checkbox(
                    "Làm mờ nền (DOF)",
                    value=bool(shot.get("depthBlur", False)),
                    key=f"dof_{pv}_{idx}",
                )
            with d4:
                shot["floatingPopup"] = st.text_input(
                    "Popup nổi (-1, ?!)",
                    value=shot.get("floatingPopup") or "",
                    placeholder="vd: -1",
                    key=f"pop_{pv}_{idx}",
                )

            m1, m2, m3, m4, m5 = st.columns(5)
            glb_choices = ["(Mặc định)"] + list_glb_models()
            with m1:
                cur_ov = shot.get("overlayType") or "none"
                shot["overlayType"] = st.selectbox(
                    "Infographic / Overlay 2D",
                    MIXED_OVERLAY_TYPES,
                    index=MIXED_OVERLAY_TYPES.index(cur_ov) if cur_ov in MIXED_OVERLAY_TYPES else 0,
                    key=f"ovt_{pv}_{idx}",
                )
            with m2:
                shot["overlayTitle"] = st.text_input(
                    "Tiêu đề Overlay / Số",
                    value=shot.get("overlayTitle") or "",
                    placeholder="vd: 9 hoặc BÍ MẬT #1",
                    key=f"ovti_{pv}_{idx}",
                )
            with m3:
                shot["overlaySubtitle"] = st.text_input(
                    "Phụ đề Overlay",
                    value=shot.get("overlaySubtitle") or "",
                    placeholder="vd: NĂM CHƯA VỀ",
                    key=f"ovsub_{pv}_{idx}",
                )
            with m4:
                cur_gscene = shot.get("customGlbScene") or "(Mặc định)"
                sel_gscene = st.selectbox(
                    "Scene 3D (.glb)",
                    glb_choices,
                    index=glb_choices.index(cur_gscene) if cur_gscene in glb_choices else 0,
                    key=f"glbs_{pv}_{idx}",
                )
                shot["customGlbScene"] = None if sel_gscene == "(Mặc định)" else sel_gscene
            with m5:
                cur_gprop = shot.get("customGlbProp") or "(Mặc định)"
                sel_gprop = st.selectbox(
                    "Đạo cụ 3D (.glb)",
                    glb_choices,
                    index=glb_choices.index(cur_gprop) if cur_gprop in glb_choices else 0,
                    key=f"glbp_{pv}_{idx}",
                )
                shot["customGlbProp"] = None if sel_gprop == "(Mặc định)" else sel_gprop

            with st.expander("📝 Ghi chú Storyboard & Background Prompt đang khóa (tùy chọn)", expanded=False):
                cur_sb = shot.get("storyboard") if isinstance(shot.get("storyboard"), dict) else {}
                new_bg_note = st.text_input(
                    "Ghi chú Bối cảnh",
                    value=cur_sb.get("backgroundNote", ""),
                    key=f"sbn_bg_{pv}_{idx}",
                )
                new_emo_note = st.text_input(
                    "Ghi chú Cảm xúc",
                    value=cur_sb.get("emotionNote", ""),
                    key=f"sbn_emo_{pv}_{idx}",
                )
                new_act_note = st.text_input(
                    "Ghi chú Hành động",
                    value=cur_sb.get("actionNote", ""),
                    key=f"sbn_act_{pv}_{idx}",
                )
                new_vis_note = st.text_input(
                    "Chi tiết hình ảnh & Bố cục",
                    value=cur_sb.get("visualDetail", ""),
                    key=f"sbn_vis_{pv}_{idx}",
                )
                new_bg_prompt = st.text_area(
                    "Background Prompt (dùng khi tạo ảnh nền AI ở Tab 2 — chỉ cảnh vật, không chữ/nhân vật)",
                    value=cur_sb.get("backgroundPrompt", ""),
                    height=75,
                    key=f"sbn_bp_{pv}_{idx}",
                )
                updated_sb = dict(cur_sb)
                updated_sb.update(
                    {
                        "backgroundNote": new_bg_note.strip(),
                        "emotionNote": new_emo_note.strip(),
                        "actionNote": new_act_note.strip(),
                        "visualDetail": new_vis_note.strip(),
                        "backgroundPrompt": new_bg_prompt.strip(),
                        "cameraFraming": shot["cameraFraming"],
                        "lightingMood": shot["lightingMood"],
                        "atmosphere": shot["atmosphere"],
                    }
                )
                if any(
                    updated_sb.get(k)
                    for k in ("backgroundNote", "emotionNote", "actionNote", "visualDetail", "backgroundPrompt")
                ):
                    shot["storyboard"] = updated_sb

            shot["customSvg"] = st.text_area(
                "Custom SVG minh họa riêng cho Shot này (tùy chọn)",
                value=shot.get("customSvg") or "",
                height=70,
                key=f"svg_{pv}_{idx}",
            )

            b1, b2, b3 = st.columns(3)
            with b1:
                if st.button("💾 Lưu Shot", use_container_width=True):
                    save_project(project)
                    st.success("Đã lưu!")
            with b2:
                if st.button("🖼️ Preview PNG shot", use_container_width=True):
                    with st.spinner("Đang render ảnh preview bằng Remotion..."):
                        try:
                            png_path = render_preview_png(project, idx)
                            st.session_state["last_preview"] = str(png_path)
                        except Exception as e:
                            st.error(str(e))
            with b3:
                if st.button("🎞️ Render MP4 shot", use_container_width=True):
                    with st.spinner(f"Đang render {shot['id']}.mp4..."):
                        try:
                            mp4_path = render_shot_mp4(project, idx)
                            st.session_state["last_shot_mp4"] = str(mp4_path)
                            st.success(f"Xong: {mp4_path.name}")
                        except Exception as e:
                            st.error(str(e))

        with col_right:
            st.markdown(f"#### 👀 Preview — `{shot.get('id', f'SH{idx+1:03d}')}`")
            pb1, pb2 = st.columns(2)
            with pb1:
                if st.button("🖼️ Preview PNG", key=f"top_prev_png_{shot.get('id', idx)}", use_container_width=True, type="primary"):
                    with st.spinner("Đang render ảnh preview bằng Remotion..."):
                        try:
                            png_path = render_preview_png(project, idx)
                            st.session_state["last_preview"] = str(png_path)
                            st.session_state[f"preview_png_{shot.get('id', idx)}"] = str(png_path)
                        except Exception as e:
                            st.error(str(e))
            with pb2:
                if st.button("🎞️ Render MP4 shot", key=f"top_prev_mp4_{shot.get('id', idx)}", use_container_width=True):
                    with st.spinner(f"Đang render {shot['id']}.mp4..."):
                        try:
                            mp4_path = render_shot_mp4(project, idx)
                            st.session_state["last_shot_mp4"] = str(mp4_path)
                            st.session_state[f"preview_mp4_{shot.get('id', idx)}"] = str(mp4_path)
                            st.success(f"Xong: {mp4_path.name}")
                        except Exception as e:
                            st.error(str(e))

            cur_png = st.session_state.get(f"preview_png_{shot.get('id', idx)}") or st.session_state.get("last_preview")
            shot_cache_mp4 = OUTPUT_DIR / "shots" / f"{shot.get('id', f'SH{idx+1:03d}')}.mp4"
            cur_mp4 = (
                st.session_state.get(f"preview_mp4_{shot.get('id', idx)}")
                or (str(shot_cache_mp4) if shot_cache_mp4.exists() else None)
                or st.session_state.get("last_shot_mp4")
            )
            if cur_png and Path(cur_png).exists():
                st.image(cur_png, caption=f"Preview PNG ({shot.get('id', '')})", use_container_width=True)
            else:
                st.info("Bấm **🖼️ Preview PNG** ở trên để xem ngay khung hình của shot này (mất vài giây).")
            if cur_mp4 and Path(cur_mp4).exists():
                st.video(cur_mp4)
                st.caption(f"🎬 Video shot: `{Path(cur_mp4).name}`")

with tab5:
    st.subheader("Xuất Video MP4 hoàn chỉnh tại Local (Render từng Shot + Ghép FFmpeg)")
    r_col1, r_col2, r_col3 = st.columns(3)
    with r_col1:
        is_vert = int(project.get("height", 1080)) > int(project.get("width", 1920))
        quality_choice = st.selectbox(
            "Chất lượng xuất",
            ["HD 720p (Nhanh gấp 2.5x)", "Full HD 1080p"],
            index=1,
        )
        if quality_choice.startswith("HD"):
            project["width"], project["height"] = (720, 1280) if is_vert else (1280, 720)
        else:
            project["width"], project["height"] = (1080, 1920) if is_vert else (1920, 1080)
        st.caption(f"Xuất: `{'9:16 Dọc' if is_vert else '16:9 Ngang'} ({project['width']}x{project['height']})`")
    with r_col2:
        auto_name = st.checkbox(
            "Tự đặt tên (Shot_01 < 3p / Long_01 ≥ 3p)",
            value=True,
            key="tab5_auto_name",
        )
        next_auto_name = get_next_output_filename(project)
        if auto_name:
            out_name = next_auto_name
            st.caption(f"File sẽ xuất: `{out_name}`")
        else:
            out_name = st.text_input("Tên file xuất", value=next_auto_name)
    with r_col3:
        project["showSubtitles"] = st.checkbox(
            "Hiển thị phụ đề trên video",
            value=bool(project.get("showSubtitles", True)),
            key="tab5_subtitles",
        )
        skip_existing = st.checkbox("Bỏ qua Shot đã render (tiếp tục nhanh)", value=True)

    btn_r1, btn_r2, btn_r3 = st.columns([1.8, 1.1, 1.1])
    with btn_r1:
        start_render = st.button("🚀 Render Full Video MP4", type="primary", use_container_width=True)
    with btn_r2:
        if st.button("📱 Tách Highlight Short 9:16", use_container_width=True, help="Trích 35-55s cao trào + WordPop vàng 9:16 từ video dài"):
            st.session_state.project = create_highlight_shorts_project(project)
            st.session_state.project_version += 1
            st.success(f"Đã tạo bản Highlight Short 9:16 ({len(st.session_state.project['shots'])} shot)!")
            st.rerun()
    with btn_r3:
        if st.button("🧹 Xóa cache Shot cũ", use_container_width=True):
            import shutil
            shots_cache = OUTPUT_DIR / "shots"
            if shots_cache.exists():
                shutil.rmtree(shots_cache, ignore_errors=True)
            st.success("Đã xóa cache các shot cũ!")

    if start_render:
        status_text = st.empty()
        prog_bar = st.progress(0)

        def on_progress(done: int, total: int, msg: str) -> None:
            status_text.info(msg)
            prog_bar.progress(done / max(1, total))

        try:
            target_filename = get_next_output_filename(project) if auto_name else out_name
            final_path = render_shots_and_concat(
                project,
                filename=target_filename,
                skip_existing=skip_existing,
                progress_cb=on_progress,
            )
            seo_data = st.session_state.get("yt_seo")
            folder_path, pkg_video, pkg_txt = package_video_output(
                project, final_path, seo_data=seo_data
            )
            st.session_state["final_video_path"] = str(pkg_video)
            st.session_state["last_export_folder"] = str(folder_path)
            st.session_state["last_export_txt"] = str(pkg_txt)
            st.success(f"Đã xuất Video + TXT vào thư mục: {folder_path}")
        except Exception as e:
            st.error(f"Lỗi render: {e}")

    if st.session_state.get("last_export_folder"):
        exp_col1, exp_col2 = st.columns([3, 1])
        with exp_col1:
            st.info(
                f"📁 Thư mục xuất: `{st.session_state['last_export_folder']}`\n\n"
                f"📄 File TXT: `{st.session_state.get('last_export_txt', '')}`"
            )
        with exp_col2:
            if st.button("📂 Mở thư mục xuất", use_container_width=True):
                import os
                os.startfile(st.session_state["last_export_folder"])

    final_video = st.session_state.get("final_video_path") or str(OUTPUT_DIR / out_name)
    if Path(final_video).exists():
        st.video(final_video, width=480)
        st.caption(f"🎬 Video: `{final_video}`")

    st.divider()
    st.subheader("📋 Tiêu đề, Mô tả & Mốc thời gian đăng YouTube")

    timestamps_text = build_youtube_timestamps(project)
    seo_col1, seo_col2 = st.columns([1, 2])
    with seo_col1:
        seo_lang = st.selectbox(
            "Ngôn ngữ SEO", ["Japanese", "English", "Vietnamese"], index=0, key="seo_lang"
        )
        seo_model = st.selectbox(
            "Model Gemini SEO", options=st.session_state.gemini_models, index=0, key="seo_model"
        )
        if st.button("✨ Gen Tiêu đề, Mô tả & Tags (Gemini)", type="primary", use_container_width=True):
            if not st.session_state.gemini_key.strip():
                st.error("Vui lòng nhập Gemini API Key ở Sidebar.")
            else:
                with st.spinner("Đang tạo tiêu đề viral, mô tả và tags SEO..."):
                    try:
                        seo_res = generate_youtube_seo_with_gemini(
                            api_key=st.session_state.gemini_key,
                            project=project,
                            language=seo_lang,
                            model=seo_model,
                        )
                        st.session_state["yt_seo"] = seo_res
                        if st.session_state.get("last_export_folder") and st.session_state.get("final_video_path"):
                            package_video_output(
                                project,
                                Path(st.session_state["final_video_path"]),
                                seo_data=seo_res,
                                existing_folder=Path(st.session_state["last_export_folder"]),
                            )
                        st.success("Đã tạo xong thông tin đăng YouTube (và cập nhật file TXT nếu đã xuất)!")
                    except Exception as e:
                        st.error(f"Lỗi tạo SEO: {e}")

    with seo_col2:
        seo_data = st.session_state.get("yt_seo") or {}
        titles = seo_data.get("titles") or [project.get("title", "My Video")]
        desc = seo_data.get("description") or project.get("seo_description", "")
        hashtags = " ".join(seo_data.get("hashtags") or [])
        tags_list = seo_data.get("tags") or project.get("seo_tags") or []

        st.markdown("**1. Gợi ý Tiêu đề (Copy 1 dòng):**")
        st.code("\n".join(titles), language="text")

        full_desc = f"{desc}\n\n⏱️ Timestamps / Chapters:\n{timestamps_text}"
        if hashtags:
            full_desc += f"\n\n{hashtags}"
        st.markdown("**2. Mô tả + Mốc thời gian chuẩn YouTube (Bấm nút Copy góc phải):**")
        st.code(full_desc.strip(), language="text")

        if tags_list:
            st.markdown("**3. Thẻ Tags YouTube:**")
            st.code(", ".join(tags_list), language="text")

with tab6:
    cur_cfg = st.session_state.get("local_settings") or load_local_settings()
    char_names = list_character_pngs()
    bg_files = list_library_backgrounds(cur_cfg.get("custom_image_dir", ""))

    # Compact summary strip
    m1, m2, m3, m4 = st.columns(4)
    m1.metric("Nhân vật sẵn", f"{len(CHARACTERS)}", f"{len(char_names)} PNG")
    m2.metric("Background sẵn", f"{len(BACKGROUNDS)}", f"{len(bg_files)} ảnh")
    m3.metric("Hiệu ứng Overlay", f"{len(MIXED_OVERLAY_TYPES)}")
    m4.metric("Props / Hành động", f"{len(PROPS)} / {len(ACTIONS)}")

    sub_api, sub_char, sub_bg, sub_detail = st.tabs(
        [
            "🔑 API & Giọng mẫu",
            "🧍 Nhân vật",
            "🏞️ Background",
            "✨ Hiệu ứng & Chi tiết",
        ]
    )

    with sub_api:
        with st.container(border=True):
            st.markdown("#### 🔑 API Key (lưu tại `.local_settings.json`)")
            key_col1, key_col2 = st.columns(2)
            with key_col1:
                cfg_gemini_key = st.text_input(
                    "Gemini API Key",
                    value=st.session_state.get("gemini_key", cur_cfg.get("gemini_api_key", "")),
                    type="password",
                    key="cfg_gemini_key",
                )
                cfg_gemini_model = st.selectbox(
                    "Model Gemini mặc định",
                    st.session_state.gemini_models,
                    index=(
                        st.session_state.gemini_models.index(cur_cfg.get("gemini_model"))
                        if cur_cfg.get("gemini_model") in st.session_state.gemini_models
                        else 0
                    ),
                    key="cfg_gemini_model",
                )
                cfg_img_provider = st.selectbox(
                    "Nguồn tạo ảnh mặc định",
                    ["pollinations", "gemini"],
                    index=1 if cur_cfg.get("image_provider") == "gemini" else 0,
                    key="cfg_img_provider",
                )
            with key_col2:
                cfg_pexels_key = st.text_input(
                    "Pexels API Key (tùy chọn)",
                    value=cur_cfg.get("pexels_api_key", ""),
                    type="password",
                    key="cfg_pexels_key",
                )
                cfg_pixabay_key = st.text_input(
                    "Pixabay API Key (tùy chọn)",
                    value=cur_cfg.get("pixabay_api_key", ""),
                    type="password",
                    key="cfg_pixabay_key",
                )
                cfg_custom_dir = st.text_input(
                    "Thư mục ảnh nền cá nhân",
                    value=cur_cfg.get("custom_image_dir", ""),
                    placeholder=r"VD: D:\Assets\Backgrounds",
                    key="cfg_custom_dir",
                )

            b1, b2 = st.columns(2)
            with b1:
                if st.button("💾 Lưu cài đặt", type="primary", use_container_width=True):
                    saved = save_local_settings(
                        {
                            "gemini_api_key": cfg_gemini_key.strip(),
                            "gemini_model": cfg_gemini_model,
                            "pexels_api_key": cfg_pexels_key.strip(),
                            "pixabay_api_key": cfg_pixabay_key.strip(),
                            "image_provider": cfg_img_provider,
                            "custom_image_dir": cfg_custom_dir.strip(),
                            "vieneu_ref_audio": cur_cfg.get("vieneu_ref_audio", ""),
                        }
                    )
                    st.session_state.local_settings = saved
                    st.session_state.gemini_key = saved["gemini_api_key"]
                    st.success("Đã lưu cấu hình!")
            with b2:
                if st.button("🧪 Test Gemini Key", use_container_width=True):
                    if not cfg_gemini_key.strip():
                        st.warning("Chưa nhập Gemini API Key.")
                    else:
                        try:
                            models = list_gemini_models(cfg_gemini_key.strip())
                            if models:
                                st.session_state.gemini_models = models
                            st.success(f"Kết nối OK ({len(models)} model).")
                        except Exception as e:
                            st.error(f"Lỗi: {e}")

        with st.container(border=True):
            st.markdown("#### 🎤 Giọng mẫu VieNeu (`ref_audio`)")
            up_ref = st.file_uploader(
                "Tải file mẫu 5–15 giây (.wav / .mp3) — không cần train",
                type=["wav", "mp3"],
                key="cfg_upload_vieneu_ref",
            )
            if up_ref is not None:
                PUBLIC_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
                ref_ext = Path(up_ref.name).suffix.lower() or ".wav"
                ref_target = PUBLIC_ASSETS_DIR / f"vieneu_ref{ref_ext}"
                ref_target.write_bytes(up_ref.getvalue())
                st.session_state.local_settings = save_local_settings({"vieneu_ref_audio": str(ref_target)})
                st.success(f"Đã lưu: `{ref_target.name}`")
            if cur_cfg.get("vieneu_ref_audio"):
                rc1, rc2 = st.columns([4, 1])
                rc1.caption(f"Đang dùng: `{cur_cfg['vieneu_ref_audio']}`")
                if rc2.button("Gỡ", key="cfg_clear_vieneu_ref", use_container_width=True):
                    st.session_state.local_settings = save_local_settings({"vieneu_ref_audio": ""})
                    st.rerun()

    with sub_char:
        with st.expander("➕ Tải lên ảnh nhân vật PNG", expanded=not bool(char_names)):
            st.caption(f"Lưu tại: `{CHARACTERS_ASSET_DIR}`")
            up_chars = st.file_uploader(
                "Chọn ảnh PNG / WEBP (nền trong suốt)",
                type=["png", "webp"],
                accept_multiple_files=True,
                key="lib_upload_chars",
            )
            if up_chars:
                for uf in up_chars:
                    save_library_character_image(uf.name, uf.getvalue())
                st.success(f"Đã thêm {len(up_chars)} ảnh nhân vật!")

        act_c1, act_c2 = st.columns(2)
        if act_c1.button("🎭 Áp dụng thư viện PNG vào các shot", use_container_width=True, key="lib_apply_chars"):
            st.session_state.project, cnt = apply_character_png_library(project)
            st.session_state.project_version += 1
            st.success(f"Đã áp dụng cho {cnt} shot!")
        if act_c2.button("↩️ Gỡ ảnh PNG khỏi dự án", use_container_width=True, key="lib_clear_chars"):
            st.session_state.project = clear_character_png_library(project)
            st.session_state.project_version += 1
            st.info("Đã gỡ ảnh nhân vật PNG.")

        char_paths = []
        for cname in char_names:
            for ext in (".png", ".webp"):
                cand = CHARACTERS_ASSET_DIR / f"{cname}{ext}"
                if cand.exists():
                    char_paths.append(cand)
                    break

        if char_paths:
            st.markdown(f"**Ảnh PNG đã tải ({len(char_paths)})**")
            cols = st.columns(5)
            for idx, cp in enumerate(char_paths):
                with cols[idx % 5]:
                    with st.container(border=True):
                        st.image(str(cp), caption=cp.name, use_container_width=True)
                        if st.button("Xóa", key=f"del_char_{cp.name}_{idx}", use_container_width=True):
                            cp.unlink()
                            st.rerun()

        st.markdown(f"**Danh sách nhân vật sẵn ({len(CHARACTERS)})**")
        char_filter = st.text_input("Lọc nhân vật", placeholder="VD: scientist, samurai...", key="lib_char_filter").strip().lower()
        char_name_set = {c.lower() for c in char_names}
        rows_char = [
            {"Nhân vật": ch, "Nguồn": "PNG + Code" if ch.lower() in char_name_set else "Code sẵn"}
            for ch in CHARACTERS
            if not char_filter or char_filter in ch.lower()
        ]
        st.dataframe(rows_char, use_container_width=True, hide_index=True, height=320)

    with sub_bg:
        with st.expander("➕ Tải lên ảnh Background mới", expanded=not bool(bg_files)):
            st.caption(f"Lưu tại: `{BACKGROUNDS_ASSET_DIR}`")
            up_bgs = st.file_uploader(
                "Chọn ảnh PNG / JPG / WEBP",
                type=["png", "jpg", "jpeg", "webp"],
                accept_multiple_files=True,
                key="lib_upload_bgs",
            )
            if up_bgs:
                for bf in up_bgs:
                    save_library_background_image(bf.name, bf.getvalue())
                st.success(f"Đã thêm {len(up_bgs)} ảnh nền!")

        if bg_files:
            st.markdown(f"**Ảnh nền đã có ({len(bg_files)})**")
            shot_ids = [s.get("id", f"SH{i+1:03d}") for i, s in enumerate(project.get("shots", []))]
            target_shot = st.selectbox("Gán nhanh vào shot:", shot_ids, key="lib_bg_target_shot") if shot_ids else None
            cols = st.columns(3)
            for idx, bp in enumerate(bg_files):
                with cols[idx % 3]:
                    with st.container(border=True):
                        st.image(str(bp), caption=bp.name, use_container_width=True)
                        b_c1, b_c2 = st.columns(2)
                        if target_shot and b_c1.button("Gán", key=f"assign_bg_{bp.name}_{idx}", use_container_width=True):
                            saved_bp = save_library_background_image(bp.name, bp.read_bytes()) if BACKGROUNDS_ASSET_DIR not in bp.parents else bp
                            rel = f"assets/backgrounds/{saved_bp.name}"
                            for s in project.get("shots", []):
                                if s.get("id") == target_shot:
                                    s["customBackgroundImage"] = rel
                                    break
                            save_project(project)
                            st.session_state.project_version += 1
                            st.success(f"Đã gán cho {target_shot}!")
                        if BACKGROUNDS_ASSET_DIR in bp.parents and b_c2.button("Xóa", key=f"del_bg_{bp.name}_{idx}", use_container_width=True):
                            bp.unlink()
                            st.rerun()

        st.markdown(f"**Kho Background sẵn ({len(BACKGROUNDS)})**")
        fc1, fc2 = st.columns([2, 1])
        bg_filter = fc1.text_input("Lọc background", placeholder="VD: hospital, body, desert...", key="lib_bg_filter").strip().lower()
        bg_group = fc2.selectbox("Nhóm cảnh", ["Tất cả", "Trong nhà / Studio", "Ngoài trời / Thiên nhiên"], key="lib_bg_group")
        rows_bg = []
        for bg in BACKGROUNDS:
            is_in = bg in INDOOR_BACKGROUNDS
            if bg_group == "Trong nhà / Studio" and not is_in:
                continue
            if bg_group == "Ngoài trời / Thiên nhiên" and is_in:
                continue
            if bg_filter and bg_filter not in bg.lower():
                continue
            rows_bg.append({
                "Background": bg,
                "Loại": "Trong nhà / Studio" if is_in else "Ngoài trời",
                "Tiền cảnh mặc định": DEFAULT_PARALLAX_BY_BG.get(bg, "none"),
            })
        st.dataframe(rows_bg, use_container_width=True, hide_index=True, height=340)

    with sub_detail:
        detail_q = st.text_input("Tìm nhanh", placeholder="VD: brain, timeline, shock, teleport...", key="lib_detail_filter").strip().lower()

        def _fmt_chips(items):
            filtered = [x for x in items if not detail_q or detail_q in x.lower()]
            return "  ".join(f"`{x}`" for x in filtered) if filtered else "_Không có mục nào khớp._"

        groups = [
            (f"✨ Hiệu ứng Overlay / Comic ({len(MIXED_OVERLAY_TYPES)})", MIXED_OVERLAY_TYPES, True),
            (f"🧰 Phụ kiện / Props ({len(PROPS)})", PROPS, True),
            (f"🎬 Hành động / Actions ({len(ACTIONS)})", ACTIONS, False),
            (f"🧍 Dáng nhân vật / Poses ({len(POSES)})", POSES, False),
            (f"😮 Biểu cảm / Expressions ({len(EXPRESSIONS)})", EXPRESSIONS, False),
            (f"🪝 Hook mở đầu ({len(HOOK_STYLES)})", HOOK_STYLES, False),
            (f"🎥 Góc máy / Camera ({len(CAMERA_FRAMINGS)})", CAMERA_FRAMINGS, False),
            (f"💡 Ánh sáng ({len(LIGHTING_MOODS)})", LIGHTING_MOODS, False),
            (f"🌫️ Khí quyển ({len(ATMOSPHERE_OVERRIDES)})", ATMOSPHERE_OVERRIDES, False),
            (f"🌿 Tiền cảnh Parallax ({len(FOREGROUND_PARALLAX)})", FOREGROUND_PARALLAX, False),
        ]
        for label, items, is_open in groups:
            has_match = not detail_q or any(detail_q in x.lower() for x in items)
            if detail_q and not has_match:
                continue
            with st.expander(label, expanded=bool(detail_q) or is_open):
                st.markdown(_fmt_chips(items))
