export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

// A repeatable distribution keeps the same particles when a device changes tiers.
export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
