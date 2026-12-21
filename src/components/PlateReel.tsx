import { useEffect, useRef, useState } from 'react'
import { asset } from '../lib/asset'
import { useLang } from '../lib/i18n'
import { Link } from 'react-router-dom'
import Decode from './Decode'
import { memories } from '../data/memories'
import { Arrow } from './AtlasDive'

/*
 * The plates: a marquee of the brief's cities that turns with the scroll direction,
 * then a reel of the featured works whose side cards shrink and swing away in 3D.
 */

const works = memories.filter((m) => m.collection === 'graphic')
const featured = works.filter((m) => m.featured)
const cities = [...new Set(works.map((w) => w.place))]
const citiesZh = [...new Set(works.map((w) => w.placeZh ?? w.place))]

function Marquee() {
  const strip = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let x = -50 // percent of one copy
    let dir = 1
    let lastY = window.scrollY
    let last = performance.now()
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (strip.current) io.observe(strip.current)
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const y = window.scrollY
      if (y !== lastY) dir = y > lastY ? 1 : -1
      lastY = y
      if (!visible || !row.current || !strip.current) return
      const w = row.current.scrollWidth / 2
      const speed = (100 / (22 * (w / window.innerWidth))) * (window.innerWidth <= 540 ? 4 : window.innerWidth <= 1024 ? 2 : 1)
      if (!reduce) x -= dir * speed * dt
      if (x <= -100) x += 100
      if (x > 0) x -= 100
      row.current.style.transform = `translateX(${x / 2}%)`
      // drift the whole strip across the viewport as it passes
      const r = strip.current.getBoundingClientRect()
      const p = Math.min(Math.max(1 - (r.top + r.height) / (window.innerHeight + r.height), 0), 1)
      strip.current.style.transform = `translateX(${10 - 20 * p}vw)`
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const { t, zh } = useLang()
  const items = (zh ? citiesZh : cities).map((c) => (
    <span key={c} className="mono flex items-center whitespace-nowrap px-[2.3vw] text-[clamp(12px,1.18vw,17px)] text-fg">
      {c}
      <span className="ml-[4.6vw] text-fg/60">/</span>
    </span>
  ))
  return (
    <div ref={strip} className="mx-[var(--pad)] mt-[clamp(28px,3vw,44px)] h-[46px] overflow-hidden border-y border-fg/20" aria-label={t(`Cities in the brief: ${cities.join(', ')}`, `资料中的城市：${citiesZh.join('、')}`)}>
      <div ref={row} className="flex h-full w-max items-center" aria-hidden="true">
        {items}
        {items.map((it, i) => (
          <span key={`b${i}`} className="contents">
            {it}
          </span>
        ))}
      </div>
    </div>
  )
}

function Reel() {
  const L = useLang()
  const viewport = useRef<HTMLDivElement>(null)
  const cells = useRef<(HTMLElement | null)[]>([])
  const [index, setIndex] = useState(1)
  const indexRef = useRef(1)
  const pos = useRef({ x: 0, target: 0, dragging: false, startX: 0, startT: 0, moved: false })

  const cellStep = () => {
    const c = cells.current[0]
    return c ? c.offsetWidth + parseFloat(getComputedStyle(c).marginLeft) * 2 : 1
  }
  const select = (i: number) => {
    const n = Math.max(0, Math.min(featured.length - 1, i))
    indexRef.current = n
    setIndex(n)
    pos.current.target = -n * cellStep()
  }

  useEffect(() => {
    const p = pos.current
    p.target = p.x = -indexRef.current * cellStep()
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(now - last, 64)
      last = now
      if (!p.dragging) p.x += (p.target - p.x) * (1 - 0.86 ** (dt / 16.7))
      const W = window.innerWidth
      const step = cellStep()
      cells.current.forEach((c, i) => {
        if (!c) return
        const off = i * step + p.x
        const t = Math.max(-1, Math.min(1, off / W))
        const scale = 1 - 0.5 * Math.abs(t)
        c.style.transform = `translateX(${p.x}px) scale(${scale}) perspective(${W}px) rotateY(${45 * t}deg)`
      })
    }
    raf = requestAnimationFrame(frame)
    const onResize = () => (p.target = p.x = -indexRef.current * cellStep())
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // wheel steps one card at a time, at most every 0.5 s; at either end the page scrolls on
  useEffect(() => {
    const el = viewport.current!
    let lock = 0
    let queued = 0
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX) || Math.abs(e.deltaY) < 4) return
      const d = e.deltaY > 0 ? 1 : -1
      const i = indexRef.current
      if ((d > 0 && i >= featured.length - 1) || (d < 0 && i <= 0)) return
      e.preventDefault()
      e.stopPropagation()
      const now = performance.now()
      if (now < lock) {
        queued = d
        return
      }
      lock = now + 500
      select(i + d)
      window.setTimeout(() => {
        if (queued) {
          const q = queued
          queued = 0
          lock = performance.now() + 500
          select(indexRef.current + q)
        }
      }, 500)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onDown = (e: React.PointerEvent) => {
    const p = pos.current
    p.dragging = true
    p.moved = false
    p.startX = e.clientX
    p.startT = p.x
  }
  const onMove = (e: React.PointerEvent) => {
    const p = pos.current
    if (!p.dragging) return
    const dx = e.clientX - p.startX
    if (Math.abs(dx) > 10) {
      if (!p.moved) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      p.moved = true
    }
    if (p.moved) p.x = p.startT + dx
  }
  const onUp = () => {
    const p = pos.current
    if (!p.dragging) return
    p.dragging = false
    if (p.moved) select(Math.round(-p.x / cellStep()))
  }

  return (
    <div className="mt-[clamp(28px,3vw,44px)]">
      <div
        ref={viewport}
        className="relative cursor-grab touch-pan-y select-none active:cursor-grabbing"
        data-cursor-bubble-text={L.t('Drag', '拖动')}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') select(indexRef.current + 1)
          if (e.key === 'ArrowLeft') select(indexRef.current - 1)
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={L.t('Featured works', '精选作品')}
      >
        <ul className="flex" style={{ paddingLeft: 'calc(50vw - var(--cell) / 2 - var(--gap))' }}>
          {featured.map((m, i) => {
            const selected = i === index
            const img = m.images[0]
            return (
              <li
                key={m.id}
                ref={(el) => {
                  cells.current[i] = el
                }}
                className="reel-cell shrink-0 will-change-transform"
                aria-current={selected ? 'true' : undefined}
              >
                <Link
                  to={`/memory/${m.id}`}
                  draggable={false}
                  onClick={(e) => {
                    if (pos.current.moved || !selected) {
                      e.preventDefault()
                      if (!pos.current.moved) select(i)
                    }
                  }}
                  className="block rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spark"
                  aria-label={`${L.title(m)}, ${L.place(m)}, ${m.dateLabel}`}
                >
                  <span className="block aspect-[960/590] overflow-hidden rounded-[12px] border border-spark/40 bg-[#1a1512] shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)]">
                    {img && <img src={asset(img.src)} alt="" draggable={false} className="h-full w-full object-contain" loading="lazy" />}
                  </span>
                </Link>
                <div className={`label mt-3.5 flex justify-between gap-4 text-muted transition-opacity duration-[400ms] ${selected ? 'opacity-100' : 'opacity-0'}`}>
                  <span className="truncate text-fg">{L.title(m)}</span>
                  <span className="shrink-0">
                    {L.place(m)}, {m.dateLabel}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-8 flex items-center justify-center gap-3">
        <button type="button" className="btn" onClick={() => select(index - 1)} disabled={index === 0} aria-label={L.t('Previous work', '上一件')}>
          <span className="inline-block rotate-180">
            <Arrow />
          </span>
        </button>
        <span className="mono w-16 text-center text-sm text-muted tabular-nums">
          {index + 1} / {featured.length}
        </span>
        <button type="button" className="btn" onClick={() => select(index + 1)} disabled={index === featured.length - 1} aria-label={L.t('Next work', '下一件')}>
          <Arrow />
        </button>
      </div>
    </div>
  )
}

export default function PlateReel() {
  const { t } = useLang()
  return (
    <section id="featured" className="overflow-hidden bg-stage pb-[140px] pt-[clamp(80px,10.5vw,150px)]">
      <Decode as="h2" text={t('The plates', '图版')} className="text-center font-display text-[7.9vw] leading-[0.9] text-mist max-lg:text-[11vw] max-sm:text-[12.4vw]" stagger={0.06} />
      <Marquee />
      <Reel />
    </section>
  )
}
