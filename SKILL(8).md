---
name: animate-phone-hero
description: Create or adapt a floating 3D smartphone animation for a portfolio, app landing page, or skill showcase. Use for a phone mockup with a glass card that lifts out, reacts to a tap with a color sweep and confirmation, and docks again. Produce a responsive HTML preview, a Nuxt 4 or Vue 3 component, or silent looping phone and desktop MP4s from one editable scene.
---

# Animate Phone Hero

v1.0.0 · panhanheb

Reproduce the ten-second demonstration with original artwork and a single action. Keep its page heading and primary link readable throughout the motion.

## Choose the deliverable

- For a website request, inspect the app, its local instructions and its current hero. Keep existing navigation, copy, links, profiles and project data. Generate in a fresh work folder. Integrate the phone in the existing media column and run the project's own checks when access allows.
- For a standalone concept, produce the HTML demo and editable scene. Include the component when the user wants code. Use the video path when the user requests an animation file, MP4, high-fidelity render, or the original pair of videos.
- For a new product, identify the screen title, one action, its visible result and the supplied artwork. Match the brand. Never use an unrelated person's portfolio links as production defaults. Keep a reference clip's timing and movement separate from its content.
- For a correction, edit the generated scene or consuming project. Preserve the packaged defaults.

## Create the browser motion

Run from the skill directory. Use absolute output paths in the task workspace. Replace the example names with fresh paths. Use Node.js 20+ with no npm dependencies.

```sh
node scripts/create.mjs --out "$WORK/phone-web"
```

This creates a self-contained `index.html`, the single-file `PhoneMotion.vue`, an editable `scene.json`, and SVG layers under `art/`. Open the HTML locally. It needs no server. The phone is a visual demo. Only the real page links and playback control are interactive.

To customize, copy [assets/portfolio.json](assets/portfolio.json) to the work folder or edit the generated scene, then run the generator with `--config "$WORK/custom.json" --out "$WORK/phone-custom"`. Treat `$WORK` as the absolute work directory, set it explicitly. Read [the scene guide](references/scene.md) for artwork, timing, layer alignment and a second example. Keep titles short and inspect long glyphs at full size.

For a Nuxt integration, read [the web guide](references/web.md). Copy only the generated component or use the video and poster. Retain server-rendered headings, a keyboard-operable pause control, offscreen pausing and reduced-motion support.

## Render a video

Use local Python 3.9+, Node.js 20+, Inkscape, FFmpeg with libx264, ffprobe and a C++17 compiler. Use Inter when available. Set `CXX` to a compiler executable if needed. The renderer works without OpenMP at a lower speed.

```sh
python3 scripts/render.py "$WORK/phone-web/scene.json" --stills --out "$WORK/poses"
python3 scripts/render.py "$WORK/phone-web/scene.json" --fps 60 --out "$WORK/film"
```

Run both commands against the customized scene when applicable. Check the four poses before spending time on a full film. The second command renders `phone.mp4` at 864 × 1152, `hero.mp4` at 1600 × 900, and four PNGs including `poster.png`. Use 30 fps for a smaller preview. Keep sound off unless requested. If a dependency is missing, finish the browser deliverables and state the exact missing export step.

## Verify and hand over

1. Inspect the opening phone, the raised card, the color sweep, the confirmation and the loop boundary. The card must sit over its original empty slot with no duplicated content.
2. Check mobile and desktop widths. Look for clipped text or device edges. Tab to Pause, toggle it, scroll away and back, and test reduced motion. Keep the animation paused until explicit play when motion is reduced.
3. For video, let the renderer decode both streams and check duration, dimensions and frame count. Inspect at least one exported frame of each. Distinguish the lightweight browser approximation from the full depth and particle render.
4. Return requested outputs, customization entry point and checks actually run. Describe any missing build, device or playback verification. Never claim a live installation, clipboard action or site update from an animation.
