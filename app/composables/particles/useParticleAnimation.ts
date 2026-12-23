import type { ParticleOptions } from '~/types/particle.types'

export function useParticleAnimation(
  canvas: HTMLCanvasElement,
  options: ParticleOptions,
  resize: () => void,
  draw: (delta: number) => void,
  setInteractive: (active: boolean) => void,
) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let available = true
  let previous = 0
  let frame = 0

  function tick(now: number) {
    const delta = previous ? (now - previous) / 1000 : 0
    previous = now
    draw(delta)
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    const drawable = available && visible && !document.hidden && canvas.clientWidth > 0 && canvas.clientHeight > 0
    const animate = drawable && !motion.matches && !options.paused
    setInteractive(animate && options.interactive)
    if (!drawable) return
    resize()
    if (animate) frame = requestAnimationFrame(tick)
    else draw(0)
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    sync()
  })
  const observer = new ResizeObserver(sync)
  observer.observe(canvas)
  intersection.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)

  return {
    sync,
    setAvailable(value: boolean) {
      available = value
      sync()
    },
    dispose() {
      cancelAnimationFrame(frame)
      intersection.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', sync)
      motion.removeEventListener('change', sync)
    },
  }
}
