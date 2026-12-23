import { BufferAttribute, BufferGeometry } from 'three'
import { seededRandom } from './math'

export function createParticleGeometry(count: number) {
  const random = seededRandom(729)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    // Uniform solid angles, with some samples grouped along fine, broken latitudes.
    const azimuth = random() * Math.PI * 2
    const v = random()
    const y = 2 * (random() < 0.58 ? (Math.floor(v * 96) + 0.5) / 96 : v) - 1
    const radius = Math.sqrt(1 - y * y)
    positions[i * 3] = radius * Math.cos(azimuth)
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = radius * Math.sin(azimuth)
    // Layer, stream position, strand and brightness. Interleave all layers so
    // changing the draw range never drops an entire ribbon or the outer mist.
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = random()
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4))
  return geometry
}
