---
name: shot-storyboard-analyzer
description: >-
  Upgrades or uses a video script analyzer that enriches every shot with story-aligned
  background, emotion, action, and visual detail suggestions. Use when improving
  Remotion or other shot-based video projects, generating storyboard metadata, or
  making rendered scenes more varied, expressive, detailed, and engaging.
---

# Shot Storyboard Analyzer

## Goal

Enrich each script shot with concrete visual direction so the rendered video follows
its narration and story arc. Suggestions should be compatible with the project's
existing data model and rendering capabilities, and should remain editable by the user.

## Workflow

1. Inspect the project before changing it. Find the shot schema, script generation and
   import paths, renderer components, asset conventions, and existing prompt or
   normalization helpers. Follow repository guidance and preserve its architecture.
2. Trace the full data path from generated/imported shot metadata through persistence
   into the renderer. Identify which visual fields already exist and which need adding.
3. Design shot-level analysis that reads title, narration, neighboring shots, and the
   overall topic. For each shot, suggest:
   - **Background:** setting, time/weather, lighting, palette, and story-relevant
     environmental elements.
   - **Emotion:** dominant emotion and intensity, expressed through available facial
     expression, pose, gaze, or body language.
   - **Action:** a visible, filmable action tied to the narration, plus interactions
     with characters or props where supported.
   - **Visual detail:** foreground/midground/background elements, props, atmosphere,
     composition/camera framing, and a focal point.
4. Keep suggestions specific and renderable. Map them onto existing enums and renderer
   components when possible. If richer details are unsupported, add a compact,
   backward-compatible shot field and render it deliberately; avoid producing unused
   prompt text or a schema the renderer ignores.
5. Preserve narrative continuity and visual variety across adjacent shots. Avoid
   repeated backgrounds, poses, props, framing, and actions unless repetition is
   intentional. Vary shot scale and composition while keeping recurring characters
   and art direction consistent.
6. Treat AI output as untrusted structured data: validate JSON, normalize enum values,
   provide deterministic fallbacks, handle missing fields, and keep the existing
   manual editing/import workflow functional. Do not require an API key if the project
   already supports a prompt-and-paste workflow.
7. Present the suggestions in the editor so the user can review and override them.
   Make it clear which values are suggestions versus locked render settings.
8. Summarize modified files, how users invoke the analyzer, and any dependencies or
   limitations. Do not add or run tests unless the user asks for verification.

## Quality checklist

- Every shot's visual direction reflects its own narration and its place in the story.
- Background, emotion, action, and image details are represented in persisted shot data
  and have a visible effect in the final render.
- Adjacent shots have deliberate visual variety without breaking character/style
  continuity.
- Invalid or incomplete analyzer output degrades gracefully to existing defaults.
- Existing projects and manually edited shots continue to load and render.
- API credentials are kept out of prompts, saved project data, and logs.

## For Remotion projects

Check the TypeScript shot types and actual components before choosing field names.
Use Remotion's frame-based animation and existing asset paths. Keep generated images
optional, and make vector/component-based rendering remain a working fallback. Ensure
any image-generation prompt describes one scene without adding text or accidental
characters when the scene calls for an environment-only background.
