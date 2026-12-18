import { createElement, useEffect, useRef, type CSSProperties, type ElementType } from 'react'

/*
 * Binary decode: each character appears in turn, flickers through 0 and 1,
 * then settles on its real letter. Screen readers get the plain text.
 */

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Run {
  cancel: () => void
}

/** Run a decode over the character spans of a root element. */
export function decodeChars(
  chars: HTMLElement[],
  { stagger = 0.03, reveal = 0.2, tick = 45 }: { stagger?: number; reveal?: number; tick?: number } = {},
): Run {
  if (prefersReduced()) {
    chars.forEach((c) => {
      c.textContent = c.dataset.o ?? ''
      c.style.opacity = '1'
    })
    return { cancel: () => {} }
  }
  const start = performance.now()
  let raf = 0
  let last = 0
  const frame = (now: number) => {
    const t = (now - start) / 1000
    const flip = now - last > tick
    if (flip) last = now
    let done = true
    chars.forEach((c, i) => {
      const t0 = i * stagger
      const o = c.dataset.o ?? ''
      if (t < t0) {
        done = false
        return
      }
      c.style.opacity = '1'
      if (o === ' ' || t >= t0 + reveal) {
        if (c.textContent !== o) c.textContent = o
      } else {
        done = false
        if (flip) c.textContent = Math.random() < 0.5 ? '0' : '1'
      }
    })
    if (!done) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return { cancel: () => cancelAnimationFrame(raf) }
}

/** Hide the characters again, ready for another decode. */
export function hideChars(chars: HTMLElement[]) {
  if (prefersReduced()) return
  chars.forEach((c) => (c.style.opacity = '0'))
}

interface Props {
  text: string
  as?: ElementType
  className?: string
  style?: CSSProperties
  /** Seconds between characters. */
  stagger?: number
  /** 'view': when it scrolls into view. 'mount': straight away. 'manual': only when `play` turns true. */
  trigger?: 'view' | 'mount' | 'manual'
  play?: boolean
  delay?: number
  /** Re-scramble on hover. */
  hover?: boolean
  lang?: string
}

export default function Decode({ text, as = 'span', className, style, stagger = 0.03, trigger = 'view', play, delay = 0, hover, lang }: Props) {
  const ref = useRef<HTMLElement>(null)
  const played = useRef(false)
  const lastText = useRef(text)

  const chars = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('[data-o]') ?? [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // new words (a language switch) decode afresh
    if (lastText.current !== text) {
      lastText.current = text
      played.current = false
    }
    let run: Run | null = null
    let timer = 0
    const go = () => {
      if (played.current) return
      played.current = true
      timer = window.setTimeout(() => (run = decodeChars(chars(), { stagger })), delay * 1000)
    }
    if (trigger === 'mount') go()
    if (trigger === 'manual') {
      if (play) go()
      else if (!play && played.current) {
        played.current = false
        hideChars(chars())
      }
    }
    let io: IntersectionObserver | null = null
    if (trigger === 'view') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            go()
            io?.disconnect()
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      )
      io.observe(el)
    }
    return () => {
      io?.disconnect()
      window.clearTimeout(timer)
      run?.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, play, text])

  const onEnter = hover
    ? () => {
        const cs = chars()
        cs.forEach((c, i) => window.setTimeout(() => decodeChars([c], { stagger: 0 }), i * 20))
      }
    : undefined

  const hidden = !prefersReduced()
  const words = text.split(' ')
  return createElement(
    as,
    { ref, className, style, 'aria-label': text, onMouseEnter: onEnter, lang },
    words.map((w, wi) => (
      <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
        {[...w].map((ch, ci) => (
          <span key={ci} data-o={ch} className="inline-block whitespace-pre" style={{ opacity: hidden ? 0 : 1 }}>
            {ch}
          </span>
        ))}
        {wi < words.length - 1 && (
          <span data-o=" " className="inline-block whitespace-pre">
            {' '}
          </span>
        )}
      </span>
    )),
  )
}
