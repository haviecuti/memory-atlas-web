import { useEffect, useRef, useState } from 'react'
import { decodeChars } from './Decode'

/**
 * A small label that trails the pointer over elements carrying
 * data-cursor-bubble-text. The native cursor stays visible. Wide screens with a mouse only.
 */
export default function CursorBubble() {
  const ref = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (min-width: 991px)').matches)

  useEffect(() => {
    if (!enabled) return
    const el = ref.current!
    const mouse = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let current = ''
    let raf = 0
    let last = performance.now()

    const setText = (t: string) => {
      const span = textRef.current!
      span.innerHTML = ''
      const chars = [...t].map((ch) => {
        const c = document.createElement('span')
        c.dataset.o = ch
        c.textContent = ch
        c.style.opacity = '0'
        c.className = 'inline-block whitespace-pre'
        span.appendChild(c)
        return c
      })
      decodeChars(chars, { stagger: 0.02 })
    }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      const host = (e.target as Element | null)?.closest?.('[data-cursor-bubble-text]') as HTMLElement | null
      const text = host?.dataset.cursorBubbleText ?? ''
      if (text !== current) {
        current = text
        el.dataset.on = text ? '1' : '0'
        if (text) setText(text)
      }
    }
    const frame = (now: number) => {
      const ratio = (now - last) / 16.7
      last = now
      const dt = 1 - (1 - 0.15) ** ratio
      pos.x += (mouse.x - pos.x) * dt
      pos.y += (mouse.y - pos.y) * dt
      el.style.translate = `${pos.x + 18}px ${pos.y + 18}px`
      raf = requestAnimationFrame(frame)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(frame)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={ref} aria-hidden="true" data-on="0" className="cursor-bubble pointer-events-none fixed left-0 top-0 z-[450]">
      <div className="cursor-bubble__pill label flex items-center gap-2 rounded-full border border-spark/70 bg-stage/80 px-3.5 py-2 text-fg backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-spark shadow-[0_0_8px_var(--color-spark)]" />
        <span ref={textRef} />
      </div>
    </div>
  )
}
