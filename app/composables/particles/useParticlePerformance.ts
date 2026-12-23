import type { ParticleOptions } from '~/types/particle.types'
import { clamp } from '~/utils/particles/math'

function deviceBudget() {
  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  if (width <= 600) return cores <= 4 ? 1500 : 4000
  if (width <= 940) return 6000
  if (width < 1200 || cores <= 4) return 8000
  return cores >= 10 ? 20000 : 12000
}

export function useParticlePerformance(options: ParticleOptions) {
  let quality = 1
  let samples = 0
  let seconds = 0
  let pixelRatio = window.devicePixelRatio
  return {
    budget() {
      pixelRatio = window.devicePixelRatio
      const limit = Math.max(1, Math.floor(options.particleCount))
      const cap = Math.min(deviceBudget(), limit)
      const adaptive = options.responsive
      return {
        count: adaptive ? Math.min(cap, Math.max(1500, Math.round(cap * quality))) : limit,
        ratio: Math.min(pixelRatio || 1, clamp(options.maxPixelRatio, 0.5, 2), adaptive && quality < 0.8 ? 1 : 2),
      }
    },
    // Use sustained frame times, ignoring startup, single long stalls and tab changes.
    sample(delta: number) {
      if (delta <= 0 || delta > 0.25) return false
      seconds += delta
      samples++
      if (seconds < 2) return false
      const fps = samples / seconds
      samples = seconds = 0
      const previous = quality
      if (options.responsive) {
        if (fps < 43) quality = Math.max(0.25, quality * 0.75)
        else if (fps > 57) quality = Math.min(1, quality + 0.05)
      }
      // Moving to a new display may change the pixel ratio without a resize event.
      return previous !== quality || pixelRatio !== window.devicePixelRatio
    },
  }
}
