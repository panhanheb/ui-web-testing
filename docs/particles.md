# Organic particle background

The black hero on `/` and `/about` uses a single Three.js point cloud in `orbit` mode: a calm core with three tilted rings. Inner rings turn faster, the middle ring runs backwards in the accent color, and each ring has a bright head with a fading tail.

In the default `organic` mode, the vertex shader rotates and deforms a hollow sphere with 3D Perlin noise. A subset of points drifts away and returns as the sphere breathes. Two folded sheets pass in front of and behind it, fading at the edges before wrapping. The fragment shader draws soft, silver dots with depth-dependent size and brightness.

## Using the component

Nuxt prefixes the auto-imported component name with its directory. Place it in a positioned parent with a height. The background fills that parent and ignores clicks.

```vue
<template>
  <section class="relative isolate min-h-96 overflow-hidden bg-black">
    <BackgroundsOrganicParticleBackground
      :particle-count="12000"
      :speed="0.3"
      :morph-strength="0.8"
    />
    <div class="relative z-10 text-white">
      <slot />
    </div>
  </section>
</template>
```

For a ribbon with gentle attraction, use the same container and change the props.

```vue
<BackgroundsOrganicParticleBackground mode="ribbon" :pointer-force="0.25" />
```

The portfolio sets a ceiling of 20,000 points and uses `pointer-force="-0.28"` for gentle repulsion. A mask keeps the animation away from the biography. At 700 CSS pixels and below, the canvas moves under the buttons.

## Settings

Defaults live in [particle.config.ts](../app/config/particle.config.ts). Props are optional and use camel case in TypeScript or kebab case in templates.

| Prop | Default | Effect |
| --- | --- | --- |
| `mode` | `organic` | Sphere with ribbons. Other modes are `wave`, `vortex`, `nebula`, `ribbon`, `fluid`, `ambient` and `orbit`. |
| `background` | `#000000` | Clear color |
| `color` | `#E5E7EB` | Particle tint. Additive blending works best on dark backgrounds. |
| `accent` | `#A896FF` | Second tint, used by the rings in `orbit` mode |
| `particleCount` | 12000 | Upper limit on the number of points |
| `particleSize` | 1.2 | Base size before depth, seed and resolution scaling |
| `opacity` | 0.8 | Alpha multiplier from 0 to 1 |
| `speed` | 0.3 | Rate of deformation, flow and breathing |
| `rotationSpeed` | 0.15 | Base rotation in radians per second |
| `morphStrength` | 0.8 | Strength of deformation and dispersion |
| `noiseScale` | 1.5 | Higher values create finer folds |
| `interactive` | true | Track mouse, pen and touch using passive pointer listeners |
| `pointerForce` | 0 | From −1 for repulsion to 1 for attraction. Zero keeps parallax only. |
| `autoRotate` | true | Advance the rotation angle |
| `responsive` | true | Adapt count and pixel ratio to performance. When disabled the canvas still fits the container. |
| `maxPixelRatio` | 1.5 | Device pixel ratio limit, clamped to 0.5–2 |
| `paused` | false | Freeze motion and disable input |

## Rendering and accessibility

- The client component checks WebGL2 availability before importing the renderer. A missing or lost context shows [a frame captured from the shader](../public/img/orbit-particles.webp). The image always shows the portfolio's orbit preset. Context restoration resumes rendering.
- The canvas is decorative and hidden from assistive technology. Reduced motion draws a still frame on demand. The render loop stops while the tab is hidden or the canvas is outside the viewport. Print uses a grayscale, inverted still on white.
- Adaptive tiers start at 1,500 or 4,000 points up to 600 pixels wide, 6,000 through 940 pixels, 8,000 below 1,200 pixels or on a desktop with four or fewer reported cores, and 12,000 on larger screens. With at least ten reported cores, large screens can use up to 20,000. The configured count caps every tier.
- The renderer samples frame times over two seconds. Below 43 FPS it reduces density, and above 57 FPS it restores detail gradually. Lower quality also caps the pixel ratio at 1. The same interleaved geometry supports smaller draw ranges without dropping a whole layer.

## Files and dependencies

| Area | Files |
| --- | --- |
| Vue integration | [CreatorProfile.vue](../app/components/CreatorProfile.vue), [OrganicParticleBackground.client.vue](../app/components/backgrounds/OrganicParticleBackground.client.vue) |
| Lifecycle and rendering | [useParticleScene.ts](../app/composables/particles/useParticleScene.ts), [useParticleAnimation.ts](../app/composables/particles/useParticleAnimation.ts), [useParticleInteraction.ts](../app/composables/particles/useParticleInteraction.ts), [useParticlePerformance.ts](../app/composables/particles/useParticlePerformance.ts) |
| Configuration | [particle.config.ts](../app/config/particle.config.ts), [particle.types.ts](../app/types/particle.types.ts) |
| GPU programs | [noise.glsl](../app/shaders/noise.glsl), [particle.vert.glsl](../app/shaders/particle.vert.glsl), [particle.frag.glsl](../app/shaders/particle.frag.glsl) |
| Point generation | [geometry.ts](../app/utils/particles/geometry.ts), [math.ts](../app/utils/particles/math.ts) |
| Build and styling | [nuxt.config.ts](../nuxt.config.ts), [base.css](../app/assets/css/base.css), [package.json](../package.json), [package-lock.json](../package-lock.json) |
| Profile exports | [Desktop](nheb-panha.png), [mobile](nheb-panha-mobile.png), [A4 PDF](Nheb-Panha.pdf) |

The app already included `three`. New development dependencies are `@types/three`, `tailwindcss`, `@tailwindcss/vite` and `oxlint`. The stylesheet imports Tailwind theme and utilities only, preserving the existing base styles. Run `npm ci` to install locked versions.

## Validation

The production build, TypeScript check, Oxlint and an offline dry run of `npm ci` passed. Browser checks used headless Chrome on an Apple M1 Pro with WebGL2 through ANGLE Metal. Both routes returned server-rendered profile content. The test checked 53 profile fields, keyboard focus, the work and GitHub links, the Beam borders and a single A4 page with an active project link.

These checks predate `orbit` mode. The browser rendered the other seven modes. Tests covered portrait and landscape widths from 320 to 1,600 pixels, mouse and touch response, changing pixel density, WebGL2 disabled at startup, context loss and recovery, and reduced motion at startup and during animation. The initial reduced-motion render issued one draw. Offscreen scrolling and a simulated tab visibility change both stopped the draw loop. No browser console or hydration errors were observed.

Four additional scene creation and disposal cycles released eight WebGL buffers and four shader programs. Drawing stopped after each disposal. This checks the renderer's resource lifetime. It does not measure long-term browser memory growth.

### Measured performance

A browser probe recorded the timestamps and vertex counts of WebGL point draws after startup. Each animation frame submits one point draw. The phone viewport and the high core count were emulated on the same Mac.

| Viewport | Points | Duration | Average draws per second |
| --- | ---: | ---: | ---: |
| 1366 × 768 desktop | 12,000 | 4 s | 60.00 |
| 390 × 844 phone emulation at 3× DPR, capped to 1.5× | 4,000 | 3 s | 60.02 |
| 1600 × 920 with 12 reported cores | 20,000 | 3 s | 60.02 |

The 95th percentile frame intervals were 18.5 ms on desktop and 18.4 ms under phone emulation. These are short samples of draw submission timing. Actual display frame rates and battery usage vary by device.

## Limitations and recommended follow-up

The written motion brief and screenshot were available. The reference video was missing, so the shapes, speed and timing are an interpretation of the brief. Compare against the footage when available. Check sustained performance on a physical midrange Android device and iPhone before tuning the adaptive thresholds.

Vite reports a deprecated CSS sourcemap setting and a chunk size warning. The dynamically imported renderer and Three.js total about 546 kB minified or 136 kB gzipped. Profile content and controls render independently. For slow connections, measure first-frame latency before deciding whether to show a poster during loading.
