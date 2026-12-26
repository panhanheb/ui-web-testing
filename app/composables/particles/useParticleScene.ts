import {
  AdditiveBlending, Color, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three'
import { particleModes } from '~/config/particle.config'
import fragmentShader from '~/shaders/particle.frag.glsl?raw'
import vertexShader from '~/shaders/particle.vert.glsl?raw'
import noise from '~/shaders/noise.glsl?raw'
import type { ParticleOptions } from '~/types/particle.types'
import { createParticleGeometry } from '~/utils/particles/geometry'
import { clamp } from '~/utils/particles/math'
import { useParticleAnimation } from './useParticleAnimation'
import { useParticleInteraction } from './useParticleInteraction'
import { useParticlePerformance } from './useParticlePerformance'

export function useParticleScene(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  options: ParticleOptions,
  fallback: (visible: boolean) => void,
) {
  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new PerspectiveCamera(34, 1, 0.1, 32)
  camera.position.z = 5.1
  const performance = useParticlePerformance(options)
  const interaction = useParticleInteraction(canvas)
  const uniforms = {
    uTime: { value: 0 },
    uAngle: { value: 0 },
    uMode: { value: 0 },
    uSize: { value: 1 },
    uColor: { value: new Color() },
    uAccent: { value: new Color() },
    uOpacity: { value: 1 },
    uScale: { value: 1 },
    uMorph: { value: 1 },
    uPointer: { value: interaction.pointer },
    uForce: { value: 0 },
  }
  const material = new ShaderMaterial({
    vertexShader: vertexShader.replace('#include <particle_noise>', noise),
    fragmentShader, uniforms,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  })
  const cloud = new Points(createParticleGeometry(performance.budget().count), material)
  cloud.frustumCulled = false
  scene.add(cloud)

  function resize() {
    const { count, ratio } = performance.budget()
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)
        || renderer.getPixelRatio() !== ratio) {
      renderer.setDrawingBufferSize(width, height, ratio)
    }
    camera.aspect = width / height
    // Keep the full sphere in view even for portrait containers.
    camera.zoom = Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    if (cloud.geometry.getAttribute('position').count < count) {
      cloud.geometry.dispose()
      cloud.geometry = createParticleGeometry(count)
    }
    cloud.geometry.setDrawRange(0, count)
    renderer.setClearColor(options.background)
    uniforms.uColor.value.set(options.color)
    uniforms.uAccent.value.set(options.accent)
    uniforms.uOpacity.value = clamp(options.opacity, 0, 1)
    uniforms.uSize.value = options.particleSize * ratio * clamp(Math.min(width, height) / 420, 1.04, 1.55)
    uniforms.uScale.value = options.noiseScale
    uniforms.uMorph.value = options.morphStrength
    uniforms.uMode.value = particleModes[options.mode]
    uniforms.uForce.value = clamp(options.pointerForce, -1, 1)
  }

  function draw(elapsed: number) {
    if (performance.sample(elapsed)) resize()
    const delta = Math.min(0.06, elapsed)
    uniforms.uTime.value += delta * options.speed
    if (options.autoRotate) uniforms.uAngle.value += delta * options.rotationSpeed
    interaction.update(delta)
    renderer.render(scene, camera)
  }

  const animation = useParticleAnimation(canvas, options, resize, draw, interaction.enable)
  function lost(event: Event) {
    event.preventDefault()
    animation.setAvailable(false)
    fallback(true)
  }
  function restored() {
    fallback(false)
    animation.setAvailable(true)
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  renderer.debug.onShaderError = () => {
    fallback(true)
    queueMicrotask(() => animation.setAvailable(false))
  }

  return {
    update: animation.sync,
    dispose() {
      animation.dispose()
      interaction.dispose()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      scene.remove(cloud)
      cloud.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
