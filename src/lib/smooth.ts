import Lenis from 'lenis'

/** One smooth-scroll instance for the whole site. */
let lenis: Lenis | null = null
let paused = false

export function startSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return lenis
  lenis = new Lenis({ duration: 1 })
  if (paused) lenis.stop()
  const raf = (t: number) => {
    lenis?.raf(t)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  return lenis
}

export const getLenis = () => lenis

const easeInOutQuart = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2)

/** Scroll to an element or a y position, smoothly when Lenis runs. */
export function scrollToTarget(target: HTMLElement | number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1, easing: easeInOutQuart, force: true, immediate })
    return
  }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY - 64
  window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' })
}

export const pauseScroll = () => {
  paused = true
  lenis?.stop()
}
export const resumeScroll = () => {
  paused = false
  lenis?.start()
}
