import { Vector3 } from 'three'
import { clamp } from '~/utils/particles/math'

export function useParticleInteraction(canvas: HTMLCanvasElement) {
  const target = new Vector3()
  const pointer = new Vector3()
  const reset = () => target.set(0, 0, 0)

  function track(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    if (!bounds.width || !bounds.height || y < 0 || y > 1) return reset()
    target.set(clamp(2 * x - 1, -1, 1), 1 - 2 * y, x >= 0 && x <= 1 ? 1 : 0)
  }
  function release(event: PointerEvent) {
    if (event.pointerType !== 'mouse') reset()
  }

  let listeners: AbortController | undefined
  function enable(active: boolean) {
    if (active === Boolean(listeners)) return
    if (!active) {
      listeners?.abort()
      listeners = undefined
      reset()
      pointer.set(0, 0, 0)
      return
    }
    listeners = new AbortController()
    const options = { signal: listeners.signal, passive: true }
    window.addEventListener('pointermove', track, options)
    window.addEventListener('pointerdown', track, options)
    window.addEventListener('pointerup', release, options)
    window.addEventListener('pointercancel', reset, options)
    window.addEventListener('blur', reset, options)
    document.addEventListener('pointerleave', reset, options)
  }
  return {
    pointer,
    enable,
    update(delta: number) {
      pointer.lerp(target, 1 - Math.exp(-5 * delta))
    },
    dispose: () => enable(false),
  }
}
