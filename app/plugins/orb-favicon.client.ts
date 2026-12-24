import { MODE_DRAWS, resolvePreset } from 'thinking-orbs/engine'

// Browsers do not play animated tab icons, so the page redraws the icon itself.
const pixels = 64
const frameTime = 125

export default defineNuxtPlugin((nuxtApp) => {
  const { mode, speed, opts } = resolvePreset('composing', pixels)
  const orb = document.createElement('canvas')
  const icon = document.createElement('canvas')
  orb.width = orb.height = icon.width = icon.height = pixels
  const orbContext = orb.getContext('2d')
  const context = icon.getContext('2d')
  if (!orbContext || !context) return

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer: number | undefined

  function draw() {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link || !orbContext || !context) return
    orbContext.clearRect(0, 0, pixels, pixels)
    MODE_DRAWS[mode](orbContext, pixels, performance.now() / 1000 * speed, true, opts)
    context.clearRect(0, 0, pixels, pixels)
    context.fillStyle = '#1b1b1b'
    context.beginPath()
    context.arc(pixels / 2, pixels / 2, pixels / 2, 0, Math.PI * 2)
    context.fill()
    context.drawImage(orb, 0, 0)
    link.href = icon.toDataURL()
  }
  function update() {
    window.clearInterval(timer)
    if (motion.matches) document.querySelector('link[rel="icon"]')?.setAttribute('href', '/favicon.svg')
    else if (!document.hidden) timer = window.setInterval(draw, frameTime)
  }

  nuxtApp.hook('app:mounted', () => {
    update()
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
  })
})
