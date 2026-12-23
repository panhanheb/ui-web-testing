export type ParticleMode = 'organic' | 'wave' | 'vortex' | 'nebula' | 'ribbon' | 'fluid' | 'ambient'

export interface ParticleOptions {
  mode: ParticleMode
  background: string
  color: string
  particleCount: number
  particleSize: number
  opacity: number
  speed: number
  rotationSpeed: number
  morphStrength: number
  noiseScale: number
  interactive: boolean
  pointerForce: number
  autoRotate: boolean
  responsive: boolean
  maxPixelRatio: number
  paused: boolean
}

export type ParticleProps = Partial<ParticleOptions>
