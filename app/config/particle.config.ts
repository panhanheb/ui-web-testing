import type { ParticleMode, ParticleOptions } from '~/types/particle.types'

export const particleConfig: ParticleOptions = {
  mode: 'organic',
  background: '#000000',
  color: '#E5E7EB',
  accent: '#A896FF',
  particleCount: 12000,
  particleSize: 1.2,
  opacity: 0.8,
  speed: 0.3,
  rotationSpeed: 0.15,
  morphStrength: 0.8,
  noiseScale: 1.5,
  interactive: true,
  pointerForce: 0,
  autoRotate: true,
  responsive: true,
  maxPixelRatio: 1.5,
  paused: false,
}

// Shared with the mode branches in particle.vert.glsl.
export const particleModes: Record<ParticleMode, number> = {
  organic: 0, wave: 1, vortex: 2, nebula: 3, ribbon: 4, fluid: 5, ambient: 6, orbit: 7,
}
