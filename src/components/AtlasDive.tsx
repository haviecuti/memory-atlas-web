import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import Decode from './Decode'
import { memories } from '../data/memories'
import { AtlasGlobe, cityPairs, yearSpan } from '../lib/globe'
import { scrollToTarget } from '../lib/smooth'

/*
 * The dive: scrolling zooms into the map plate until it becomes a phosphor screen,
 * a one-line statement decodes, then a sticky split: the globe on one side,
 * four panels on the other. Every panel changes what the globe shows.
 * All numbers are counted from the brief's data, not written by hand.
 */

const works = memories.filter((m) => m.collection === 'graphic')
const [FROM, TO] = yearSpan(works)
const CITY_COUNT = new Set(works.map((w) => w.place)).size
const PAIR_COUNT = cityPairs(works).length

const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b)
const smooth = (x: number) => x * x * (3 - 2 * x)
const easeOut = (x: number) => 1 - (1 - x) ** 2
const easeIn = (x: number) => x ** 3

/** Wrapper height in viewports: dive 1, statement 1, panels 4, then a short run-out. */
const LENGTH = 6.6

export function Arrow({ down }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="inline-block h-[1.05em] w-[1.05em] align-[-0.17em]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      <path d={down ? 'M8 2v11M4 9l4 4 4-4' : 'M2 8h11M9 4l4 4-4 4'} />
    </svg>
  )
}

function PinIcon() {
  // 8 x 8 pixel map pin
  const px = ['..XXXX..', '.XX..XX.', '.X....X.', '.XX..XX.', '..XXXX..', '...XX...', '...XX...', '........']
  return (
    <svg viewBox="0 0 8 8" className="mx-[0.08em] inline-block h-[0.78em] w-[0.78em] align-[-0.06em]" shapeRendering="crispEdges" aria-hidden="true">
      {px.flatMap((row, y) => [...row].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  )
}

/** The flat plate the camera dives into, drawn from the same world data as the atlas. */
function DivePlate() {
  const { t } = useLang()
  const { land, dots, origin } = useMemo(() => {
    const W = 960
    const H = 500
    const projection = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: 'Sphere' })
    const path = geoPath(projection)
    const topo = world as unknown as Topology<{ countries: GeometryCollection }>
    const d = path(feature(topo, topo.objects.countries)) ?? ''
    const pts = works.map((w) => projection([w.lon, w.lat])!).filter(Boolean)
    // zoom towards Europe, where most of the brief's cities are
    const [ox, oy] = projection([8, 49])!
    return { land: d, dots: pts, origin: `${(ox / W) * 100}% ${(oy / H) * 100}%` }
  }, [])
  return (
    <div className="dive-plate rounded-[16px] border border-spark/40 bg-panel p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]" style={{ transformOrigin: origin }}>
      <div className="label mb-2 flex justify-between px-1 text-muted">
        <span>{t('Plate I, the world', '图版一：世界')}</span>
        <span className="text-spark">{t('Keep scrolling to go in', '继续滚动，进入地图')}</span>
      </div>
      <svg viewBox="0 0 960 500" className="block w-full" aria-hidden="true">
        <path d={land} fill="#2a1609" stroke="var(--color-spark)" strokeOpacity="0.55" strokeWidth="0.8" />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" fill="var(--color-spark)" />
        ))}
      </svg>
    </div>
  )
}

interface PanelData {
  word: string
  copy: string
  copyZh: string
}

const PANELS: PanelData[] = [
  { word: String(works.length), copy: 'Works of graphic design in the research brief: posters, signage and type.', copyZh: '研究资料中的平面设计作品：海报、导视与字体。' },
  { word: String(CITY_COUNT), copy: 'Cities the works were made in. Each pillar rises one storey per work.', copyZh: '作品诞生的城市。每根光柱，一件作品一层。' },
  { word: String(PAIR_COUNT), copy: 'Threads between cities: a designer or a theme of the brief, shared across borders.', copyZh: '城市之间的呼应：资料中共享的设计师或主题，跨越国界。' },
  { word: String(FROM), copy: `${FROM} to ${TO}, the works lit in the order they were made.`, copyZh: `${FROM} 至 ${TO} 年，作品按诞生的先后依次点亮。` },
]

function Slashes({ n }: { n: number }) {
  return (
    <span className="flex gap-[5px] bg-stage pl-3.5" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={`block h-[clamp(15px,1.55vw,23px)] w-[clamp(14px,1.3vw,20px)] -skew-x-[28deg] border-2 border-fg ${i <= n ? 'bg-fg' : ''}`} />
      ))}
    </span>
  )
}

function Panel({ i, data, played, year, onNext, wide }: { i: number; data: PanelData; played: boolean; year: number | null; onNext: () => void; wide: boolean }) {
  const live = i === 3
  const { t, zh } = useLang()
  return (
    <div className={`flex h-full flex-col ${wide ? 'px-[calc(var(--pad)+2px)] pl-12 pt-[76px]' : 'px-[var(--pad)] pt-[18px]'}`}>
      {wide && (
        <>
          <Decode text={t('/ What the atlas holds', '/ 图集里有什么')} className="mono block text-[clamp(12px,1.2vw,17px)] text-fg" trigger="manual" play={played} stagger={0.0125} />
          <div className="mt-[18px] flex items-center">
            <span className="h-px flex-1 bg-fg/20" />
            <Slashes n={i} />
          </div>
        </>
      )}
      <button type="button" onClick={onNext} className="label mt-[calc(var(--vh)*7.5)] self-end text-fg transition-colors hover:text-spark max-lg:mt-0">
        {i < 3 ? t('Scroll down', '向下滚动') : t('On to the plates', '前往图版')} <Arrow down />
      </button>
      <span className="mt-3 h-px bg-fg/20 lg:ml-[4.3vw]" />
      <div className="grid grid-cols-[9vw_minmax(0,1fr)] lg:grid-cols-[4.3vw_minmax(0,1fr)]">
        <span className="mono mt-4 text-[clamp(16px,2.3vw,33px)] font-medium text-muted">0{i + 1}</span>
        <div className="min-w-0">
          {live ? (
            <p className="dive-word mt-[calc(var(--vh)*3.6)] tabular-nums text-spark" aria-live="off">
              {year ?? FROM}
            </p>
          ) : (
            <Decode as="p" text={data.word} className="dive-word mt-[calc(var(--vh)*3.6)] text-fg" trigger="manual" play={played} stagger={0.1} />
          )}
          <Decode
            as="p"
            text={zh ? data.copyZh : data.copy}
            className="mt-[calc(var(--vh)*4.6)] max-w-[30em] text-[clamp(13px,1.55vw,22px)] leading-[1.42] text-fg/80"
            trigger="manual"
            play={played}
            stagger={0.0125}
          />
        </div>
      </div>
    </div>
  )
}

export default function AtlasDive() {
  const { t } = useLang()
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const phosphor = useRef<HTMLDivElement>(null)
  const glitch = useRef<HTMLDivElement>(null)
  const statement = useRef<HTMLDivElement>(null)
  const globeBox = useRef<HTMLDivElement>(null)
  const panelsBox = useRef<HTMLDivElement>(null)
  const panelRefs = useRef<(HTMLDivElement | null)[]>([])
  const track = useRef<HTMLDivElement>(null)

  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 991px)').matches)
  const [said, setSaid] = useState(false)
  const [played, setPlayed] = useState([false, false, false, false])
  const [year, setYear] = useState<number | null>(null)
  const [glError, setGlError] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 991px)')
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    const vh = () => document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    vh()
    window.addEventListener('resize', vh)
    return () => {
      mq.removeEventListener('change', on)
      window.removeEventListener('resize', vh)
    }
  }, [])

  // the globe
  const globe = useRef<AtlasGlobe | null>(null)
  useEffect(() => {
    let g: AtlasGlobe
    try {
      g = new AtlasGlobe(canvas.current!, memories)
    } catch {
      setGlError(true)
      return
    }
    globe.current = g
    g.onYear = setYear
    const ro = new ResizeObserver(() => g.resize())
    ro.observe(canvas.current!)
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? g.start() : g.stop()))
    io.observe(canvas.current!)
    return () => {
      ro.disconnect()
      io.disconnect()
      g.dispose()
      globe.current = null
    }
  }, [])

  // scroll choreography, written straight to the DOM each frame
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let slide = 0
    let saidNow = false
    const playedNow = [false, false, false, false]
    const bars = glitch.current ? Array.from(glitch.current.children) as HTMLElement[] : []

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const el = wrap.current
      if (!el) return
      const dt = Math.min(now - last, 64)
      last = now
      const vh = window.innerHeight
      const top = el.getBoundingClientRect().top
      if (top > vh || top < -LENGTH * vh) return
      const s = -top / vh
      const P = s - 2

      // 1. the dive into the plate
      const d = clamp(s)
      if (plate.current) {
        plate.current.style.transform = `scale(${1 + 9 * easeIn(d)})`
        plate.current.style.opacity = String(1 - smooth(clamp((d - 0.62) / 0.3)))
        plate.current.style.filter = `blur(${clamp((d - 0.5) / 0.4) * 6}px)`
      }
      if (phosphor.current) phosphor.current.style.opacity = String(smooth(clamp((d - 0.5) / 0.4)))
      const g = !reduce && d > 0.58 && d < 0.96 ? Math.sin(((d - 0.58) / 0.38) * Math.PI) : 0
      bars.forEach((b) => {
        if (g <= 0.02) {
          b.style.opacity = '0'
          return
        }
        b.style.opacity = String(g * (0.3 + Math.random() * 0.6))
        b.style.top = `${Math.random() * 100}%`
        b.style.height = `${1 + Math.random() * 7}px`
        b.style.transform = `translateX(${(Math.random() - 0.5) * 30}%)`
      })

      // 2. the statement decodes on the phosphor, then blurs away as the panels enter
      const nowSaid = s > 0.9
      if (nowSaid !== saidNow) {
        saidNow = nowSaid
        setSaid(nowSaid)
      }
      const out = clamp(P / 0.75)
      if (statement.current) {
        statement.current.style.opacity = String(1 - out)
        statement.current.style.filter = `blur(${out * 0.5}em)`
        statement.current.style.transform = `scale(${1 - 0.2 * out})`
        statement.current.style.visibility = out >= 1 ? 'hidden' : 'visible'
      }

      // 3. the split
      const enter = easeOut(clamp(P))
      if (globeBox.current) globeBox.current.style.transform = `translateX(${-100 * (1 - enter)}%)`
      const isWide = window.innerWidth >= 991
      if (isWide) {
        panelRefs.current.forEach((p, i) => {
          if (!p) return
          p.style.transform = i === 0 ? `translateX(${110 * (1 - enter)}%)` : `translateY(${100 * (1 - clamp(P - i))}%)`
        })
      } else {
        if (panelsBox.current) panelsBox.current.style.transform = `translateY(${100 * (1 - enter)}%)`
        const seg = Math.floor(P - 1)
        const f = P - 1 - seg
        const target = clamp(seg + smooth(clamp((f - 0.18) / 0.64)), 0, 3)
        slide += (target - slide) * (1 - 0.88 ** (dt / 16.7))
        if (track.current) track.current.style.transform = `translateX(${-slide * 100}%)`
      }

      // the panel in front: desktop by which sheet has risen, mobile by the slide
      const front = isWide ? (P < 0.5 ? -1 : clamp(Math.floor(P + 0.5) - 1, 0, 3)) : P < 0.6 ? -1 : Math.round(clamp(slide, 0, 3))
      if (front >= 0 && !playedNow[front]) {
        playedNow[front] = true
        setPlayed([...playedNow])
      }

      globe.current?.setProgress(P)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [wide])

  const toPanel = (i: number) => {
    const el = wrap.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    if (i > 3) {
      const next = document.getElementById('featured')
      if (next) scrollToTarget(next)
      return
    }
    // panel i is in front at P = i + 1, i.e. s = i + 3
    scrollToTarget(top + (i + 3) * window.innerHeight)
  }

  const panels = PANELS.map((data, i) => (
    <Panel key={i} i={i} data={data} played={played[i]} year={year} onNext={() => toPanel(i + 1)} wide={wide} />
  ))

  return (
    <section id="dive" ref={wrap} aria-label={t('The atlas, in four numbers', '用四个数字看图集')} className="relative" style={{ height: `${(LENGTH + 1) * 100}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-stage" style={{ height: '100lvh' }}>
        {/* the plate, before the dive */}
        <div className="absolute inset-0 grid place-items-center px-[var(--pad)]">
          <div ref={plate} className="w-[min(820px,86vw)] will-change-transform">
            <DivePlate />
          </div>
        </div>

        {/* the phosphor screen the plate becomes */}
        <div ref={phosphor} className="phosphor-bg scanlines absolute inset-0 opacity-0">
          <div className="phosphor-flicker absolute inset-0" />
        </div>
        <div ref={glitch} className="pointer-events-none absolute inset-0" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="glitch-bar" style={{ opacity: 0 }} />
          ))}
        </div>

        {/* the statement */}
        <div ref={statement} className="absolute inset-0 grid place-items-center px-[var(--pad)]">
          <p data-said={said ? '1' : '0'} className="dive-statement phosphor-glow max-w-[84vw] text-center font-display text-[3.9vw] leading-[1] tracking-[-0.01em] max-lg:max-w-[92vw] max-lg:text-[7.2vw]">
            <Decode text={t('Memory Atlas', '平面记忆图集')} className="text-spark" trigger="manual" play={said} stagger={0.03} /> <Arrow />{' '}
            <Decode text={t('pins', '把')} trigger="manual" play={said} stagger={0.03} delay={0.36} /> <PinIcon />{' '}
            <Decode text={t('twenty-eight works of graphic design', '海报、字体、导视与书籍')} trigger="manual" play={said} stagger={0.02} delay={0.5} /> <Arrow />{' '}
            <Decode text={t('to the cities that made them.', '还原到它们诞生的城市与时代现场。')} trigger="manual" play={said} stagger={0.02} delay={1.2} />
          </p>
        </div>

        {/* the globe */}
        <div ref={globeBox} className={`absolute left-0 top-0 ${wide ? 'h-full w-1/2' : 'h-[50%] w-full'}`} style={{ transform: 'translateX(-100%)' }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--color-spark)_14%,transparent),transparent_62%)]" />
          <canvas ref={canvas} className="relative block h-full w-full" aria-label={t("A globe of the brief's cities", '资料中城市的地球仪')} role="img" />
          {glError && <p className="label absolute inset-0 grid place-items-center text-muted">{t('This browser cannot draw the 3D globe.', '此浏览器无法显示 3D 地球仪。')}</p>}
          {year !== null && (
            <p className="mono pointer-events-none absolute bottom-6 left-[var(--pad)] text-sm text-spark max-lg:bottom-3">{t(`Lit up to ${year}`, `已点亮至 ${year} 年`)}</p>
          )}
        </div>

        {/* the panels */}
        {wide ? (
          <div ref={panelsBox} className="absolute inset-y-0 right-0 w-1/2">
            {panels.map((p, i) => (
              <div
                key={i}
                ref={(el) => {
                  panelRefs.current[i] = el
                }}
                className="absolute inset-0 border-l border-fg/10 bg-stage"
                style={{ transform: i === 0 ? 'translateX(110%)' : 'translateY(100%)' }}
              >
                {p}
              </div>
            ))}
          </div>
        ) : (
          <div ref={panelsBox} className="absolute inset-x-0 bottom-0 top-[48%] z-[2] overflow-hidden border-t border-fg/20 bg-stage" style={{ transform: 'translateY(100%)' }}>
            <div ref={track} className="flex h-full">
              {panels.map((p, i) => (
                <div key={i} className="h-full w-full shrink-0">
                  {p}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
