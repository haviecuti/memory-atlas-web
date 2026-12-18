import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useLang } from '../lib/i18n'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion'
import { ArrowRight, BookOpen, Map as MapIcon, RefreshCw } from 'lucide-react'
import { memories } from '../data/memories'
import { strongPartners, threadsBetween, type Thread } from '../data/threads'
import type { Memory } from '../lib/types'
import { MAP_H, MAP_W, project } from '../lib/geo'
import ArchivalImage from './ArchivalImage'
import BouncyText from './BouncyText'
import MapDrawing from './MapDrawing'
import MapPopout from './MapPopout'

const works = memories.filter((m) => m.collection === 'graphic')
const byId = (id: string) => works.find((w) => w.id === `graphic-${id}`)!
const spotlights = works.filter((w) => w.featured)

/** The six cards on the desk, where they lie on a wide screen, and their paper. */
const desk = [
  { m: byId('ny-3'), left: '0%', top: '2%', rotate: -6, paper: 'bg-cream' },
  { m: byId('ams-1'), left: '14%', top: '15%', rotate: 5, paper: 'bg-sky' },
  { m: byId('lon-1'), left: '1%', top: '50%', rotate: 3, paper: 'bg-[#efe2b4]' },
  { m: byId('ny-2'), left: '15%', top: '58%', rotate: -4, paper: 'bg-coral' },
  { m: byId('waw-2'), left: '30%', top: '70%', rotate: 4, paper: 'bg-cream' },
  { m: byId('la-1'), left: '47%', top: '72%', rotate: -3, paper: 'bg-sky' },
]

const NEAR = 190 // px between card centres that counts as "together"

type CardState = 'idle' | 'picked' | 'near' | 'paired'

function useIsWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

interface CardProps {
  item: (typeof desk)[number]
  wide: boolean
  z: number
  state: CardState
  bounds: RefObject<HTMLDivElement | null>
  register: (id: string, el: HTMLElement | null) => void
  onTap: () => void
  onPickUp: () => void
  onMove: () => void
  onDrop: (x: MotionValue<number>, y: MotionValue<number>) => void
}

const rings: Record<CardState, string> = {
  idle: '',
  picked: 'ring-2 ring-sky ring-offset-4 ring-offset-stage',
  near: 'ring-2 ring-spark/60 ring-offset-2 ring-offset-stage',
  paired: 'ring-2 ring-spark ring-offset-4 ring-offset-stage',
}

/** A work's catalogue card: drag it on wide screens, tap it anywhere. */
function WorkCard({ item, wide, z, state, bounds, register, onTap, onPickUp, onMove, onDrop }: CardProps) {
  const { m, left, top, rotate, paper } = item
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const reduce = useReducedMotion()
  const L = useLang()

  return (
    <motion.button
      type="button"
      ref={(el) => register(m.id, el)}
      aria-label={`${m.index}, ${L.title(m)}, ${L.place(m)}, ${m.dateLabel}`}
      aria-pressed={state === 'picked' || state === 'paired'}
      drag={wide}
      dragConstraints={bounds}
      dragElastic={0.12}
      dragMomentum={false}
      onDragStart={onPickUp}
      onDrag={onMove}
      onDragEnd={() => onDrop(x, y)}
      onTap={onTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onTap()
        }
      }}
      initial={reduce ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, rotate: wide ? rotate : 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.3 }}
      whileHover={{ scale: 1.03 }}
      whileDrag={{ scale: 1.07, rotate: rotate / 2 }}
      style={{ x, y, left: wide ? left : undefined, top: wide ? top : undefined, zIndex: z, touchAction: wide ? 'none' : 'auto' }}
      className={`${paper} block w-full rounded-[4px] p-2 text-left text-charcoal lg:absolute lg:w-[150px] lg:cursor-grab ${rings[state]}`}
    >
      <ArchivalImage image={m.images[0]} index={m.index} className="pointer-events-none aspect-[4/3] w-full" fit="cover" />
      <span className="mono mt-2 flex justify-between text-[11px]">
        <span>{m.index}</span>
        <span>{m.year}</span>
      </span>
      <span className="block font-ui text-[13px] font-bold leading-tight">{L.title(m)}</span>
      <span className="mono block text-[11px] opacity-75">{L.place(m)}</span>
    </motion.button>
  )
}

/** What joins the two cards, read from the brief. */
function ThreadNote({ pair, threads, onMap }: { pair: [Memory, Memory]; threads: Thread[]; onMap: () => void }) {
  const { t, zh } = useLang()
  return (
    <div className="w-full rounded-[16px] border border-spark/70 bg-stage p-4 text-fg shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] lg:w-[270px]">
      <p className="label text-spark">
        {pair[0].index} {t('and', '与')} {pair[1].index}
      </p>
      {threads.length ? (
        <ul className="mt-2 space-y-1 font-ui text-[14px] leading-snug">
          {threads.slice(0, 4).map((th) => (
            <li key={th.label}>
              {zh ? th.labelZh : th.label}
              {th.source && <span className="label block text-muted">{th.source}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 font-ui text-[14px] text-muted">{t('No thread in the brief joins these two. That gap is a question for the research.', '资料中没有把这两件作品联系起来的线索，这个空白本身就是研究的问题。')}</p>
      )}
      <button type="button" onClick={onMap} className="label link-fg mt-3 inline-flex items-center gap-1 text-sky">
        <MapIcon size={13} /> {t('See it on the map', '在地图上查看')}
      </button>
    </div>
  )
}

interface MapState {
  focus: Memory | null
  links: [Memory, Memory][]
  caption?: string
}

export default function Hero() {
  const wide = useIsWide()
  const reduce = useReducedMotion()
  const bounds = useRef<HTMLDivElement>(null)
  const mapPlate = useRef<HTMLDivElement>(null)
  const cardEls = useRef<Record<string, HTMLElement | null>>({})
  const top = useRef(10)

  const [z, setZ] = useState<Record<string, number>>({})
  const [spot, setSpot] = useState<Memory>(spotlights[0])
  const [picked, setPicked] = useState<string | null>(null)
  const [near, setNear] = useState<string | null>(null)
  const [pair, setPair] = useState<[Memory, Memory] | null>(null)
  const [geom, setGeom] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  const [map, setMap] = useState<MapState | null>(null)
  const L = useLang()
  const { t } = L

  const register = useCallback((id: string, el: HTMLElement | null) => {
    cardEls.current[id] = el
  }, [])

  const centre = (id: string) => {
    const t = bounds.current?.getBoundingClientRect()
    const r = cardEls.current[id]?.getBoundingClientRect()
    if (!t || !r) return null
    return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }
  }

  const measurePair = useCallback((p: [Memory, Memory] | null) => {
    if (!p) return setGeom(null)
    const a = centre(p[0].id)
    const b = centre(p[1].id)
    setGeom(a && b ? { x1: a.x, y1: a.y, x2: b.x, y2: b.y } : null)
  }, [])

  useEffect(() => {
    measurePair(pair)
    const on = () => measurePair(pair)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [pair, measurePair, wide])

  const nearestTo = (id: string) => {
    const c = centre(id)
    if (!c) return null
    let best: { id: string; d: number } | null = null
    for (const { m } of desk) {
      if (m.id === id) continue
      const o = centre(m.id)
      if (!o) continue
      const d = Math.hypot(o.x - c.x, o.y - c.y)
      if (d < NEAR && (!best || d < best.d)) best = { id: m.id, d }
    }
    return best?.id ?? null
  }

  const makePair = (a: string, b: string) => {
    setPair([works.find((w) => w.id === a)!, works.find((w) => w.id === b)!])
    setPicked(null)
  }

  const openMapFor = (m: Memory) => {
    const partners = strongPartners(m, works)
    setMap({
      focus: m,
      links: partners.map((p) => [m, p] as [Memory, Memory]),
      caption: partners.length
        ? t(
            `${m.index} ${m.title}: joined to ${partners.length} other work${partners.length > 1 ? 's' : ''} by designer or theme in the brief.`,
            `${m.index} ${L.title(m)}：通过设计师或主题与另外 ${partners.length} 件作品呼应。`,
          )
        : t(
            `${m.index} ${m.title}: no designer or theme thread to another work in the brief.`,
            `${m.index} ${L.title(m)}：资料中没有与其他作品共享的设计师或主题。`,
          ),
    })
  }

  const threads = useMemo(() => (pair ? threadsBetween(pair[0], pair[1]) : []), [pair])
  const pairIds = pair ? [pair[0].id, pair[1].id] : []

  const onDrop = (m: Memory, x: MotionValue<number>, y: MotionValue<number>) => {
    setNear(null)
    // dropped on the map: the work goes home to its city, the card back to its place on the desk
    if (overMap(m.id)) {
      openMapFor(m)
      animate(x, 0, { type: 'spring', stiffness: 200, damping: 22 })
      animate(y, 0, { type: 'spring', stiffness: 200, damping: 22 })
      return
    }
    const n = nearestTo(m.id)
    if (n) makePair(m.id, n)
    else measurePair(pair)
  }

  const overMap = (id: string) => {
    const c = centre(id)
    const plate = mapPlate.current?.getBoundingClientRect()
    return !!(c && plate && c.cx > plate.left && c.cx < plate.right && c.cy > plate.top && c.cy < plate.bottom)
  }

  const stateOf = (id: string): CardState =>
    pairIds.includes(id) ? 'paired' : near === id ? 'near' : picked === id ? 'picked' : 'idle'

  const openWorld = () => setMap({ focus: null, links: [] })

  return (
    <section className="relative mx-auto max-w-[1280px] px-5 pb-12 pt-28 md:px-10 md:pt-32">
      {/* Title block: name, one sentence, one action */}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-2xl">
          <h1 className="display text-[clamp(3.4rem,7.4vw,6.6rem)] text-mist">
            <BouncyText key={L.lang} text={t('Memory Atlas', '平面记忆图集')} delay={0.2} />
          </h1>
          <p className="mt-4 font-ui text-lg text-fg/75">
            {t(`${works.length} works of graphic design from ten cities, with the history around them.`, '把海报、字体、导视与书籍放回它们诞生的城市与年代。')}
          </p>
        </div>
        <a href="#atlas" className="btn btn-solid">
          {t('Explore the map', '探索地图')} <ArrowRight size={16} />
        </a>
      </div>

      <p className="mt-10 inline-flex items-center gap-2 rounded-full border border-fg/15 bg-panel px-4 py-2 font-ui text-[15px] text-fg/80">
        <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
        {wide ? t('Try it: drag one card onto another, or onto the map.', '试一试：把一张卡片拖到另一张上，或拖到地图上。') : t('Try it: tap one card, then another.', '试一试：先点一张卡片，再点另一张。')}
      </p>

      {/* The desk */}
      <div ref={bounds} className="relative mt-4 flex flex-col gap-6 lg:block lg:h-[620px]">
        {/* The thread between the two cards */}
        {wide && pair && geom && (
          <svg className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-visible" aria-hidden="true">
            <motion.path
              key={pairIds.join()}
              d={`M${geom.x1},${geom.y1} Q${(geom.x1 + geom.x2) / 2},${Math.max(geom.y1, geom.y2) + 60} ${geom.x2},${geom.y2}`}
              fill="none"
              className="stroke-spark"
              strokeWidth={2}
              strokeDasharray="6 5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6 }}
            />
          </svg>
        )}

        {/* Spotlight */}
        <motion.figure
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.9 }}
          className="relative mx-auto w-[min(100%,460px)] rounded-[2px] bg-cream p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] lg:absolute lg:left-[33%] lg:top-[2%] lg:mx-0 lg:w-[400px] lg:p-4"
        >
          <AnimatePresence mode="wait">
            <motion.div key={spot.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <ArchivalImage image={spot.images[0]} index={spot.index} eager fit="contain" className="aspect-[4/3] w-full bg-cream" />
            </motion.div>
          </AnimatePresence>
        </motion.figure>

        {/* Callout for the spotlight */}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="relative w-full sm:ml-auto sm:w-[260px] lg:absolute lg:right-[2%] lg:top-[4%]"
        >
          <div className="relative rounded-[24px] bg-arc p-5 text-mist">
            <span aria-hidden="true" className="absolute -left-1.5 top-6 hidden h-4 w-4 rotate-45 bg-arc lg:block" />
            <AnimatePresence mode="wait">
              <motion.div key={spot.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <p className="font-ui text-lg font-bold leading-tight">{L.title(spot)}</p>
                {!L.zh && (
                  <p className="mono mt-1 text-[12px] opacity-85" lang="zh">
                    {spot.facts[2]?.value}
                  </p>
                )}
                <p className="mono mt-3 text-[12px] opacity-85">{spot.facts[0]?.value}</p>
                <p className="mono text-[12px] opacity-85">
                  {L.place(spot)}, {spot.dateLabel}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Link to={`/memory/${spot.id}`} className="btn btn-spark">
              <BookOpen size={16} /> {t('Open record', '打开记录')}
            </Link>
            <button
              type="button"
              onClick={() => setSpot(spotlights[(spotlights.indexOf(spot) + 1) % spotlights.length])}
              aria-label={t('Show the next featured work', '下一件精选作品')}
              className="grid h-11 w-11 place-items-center rounded-full bg-accent text-mist transition-transform duration-200 hover:rotate-90 active:scale-95"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </motion.div>

        {/* The cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:contents">
          {desk.map((item) => (
            <WorkCard
              key={item.m.id}
              item={item}
              wide={wide}
              z={z[item.m.id] ?? 6}
              state={stateOf(item.m.id)}
              bounds={bounds}
              register={register}
              onPickUp={() => setZ((s) => ({ ...s, [item.m.id]: ++top.current }))}
              onMove={() => {
                setNear(overMap(item.m.id) ? 'map' : nearestTo(item.m.id))
                if (pairIds.includes(item.m.id)) measurePair(pair)
              }}
              onDrop={(x, y) => onDrop(item.m, x, y)}
              onTap={() => {
                setSpot(item.m)
                if (picked && picked !== item.m.id) makePair(picked, item.m.id)
                else setPicked(picked === item.m.id ? null : item.m.id)
              }}
            />
          ))}
        </div>

        {/* What joins them: beside the thread on wide screens, under the cards otherwise */}
        <AnimatePresence>
          {pair && (
            <motion.div
              key={pairIds.join()}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative z-[200] lg:absolute"
              style={
                wide && geom
                  ? {
                      left: Math.min(Math.max((geom.x1 + geom.x2) / 2 - 135, 0), (bounds.current?.clientWidth ?? 1200) - 280),
                      top: Math.min(Math.max(geom.y1, geom.y2) + 70, 540),
                    }
                  : undefined
              }
            >
              <ThreadNote
                pair={pair}
                threads={threads}
                onMap={() => setMap({ focus: pair[0], links: [pair], caption: t(`The thread from ${pair[0].index} to ${pair[1].index}. Esc closes.`, `从 ${pair[0].index} 到 ${pair[1].index} 的连线。按 Esc 关闭。`) })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map plate: click to open, or drop a card on it */}
        <motion.div
          ref={mapPlate}
          role="button"
          tabIndex={0}
          data-cursor-bubble-text={t('Open the map', '打开地图')}
          aria-label={t('Open the world map', '打开世界地图')}
          onTap={openWorld}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openWorld()
            }
          }}
          initial={reduce ? false : { opacity: 0, y: 30, rotate: 6 }}
          animate={{ opacity: 1, y: 0, rotate: wide ? 3 : 0 }}
          transition={{ delay: 0.75, duration: 0.8 }}
          whileHover={{ y: -4 }}
          className={`group cursor-pointer rounded-[10px] border bg-[#140601] p-3 transition-colors lg:absolute lg:bottom-[2%] lg:right-[1%] lg:w-[320px] ${
            near === 'map' ? 'border-spark' : 'border-slate'
          }`}
        >
          <p className="label mb-2 flex justify-between text-fg/85">
            <span>{t('Plate I, the world', '图版一：世界')}</span>
            <span className="text-spark group-hover:underline">{wide ? t('Click, or drop a card', '点击，或把卡片拖到这里') : t('Tap to open', '点击打开')}</span>
          </p>
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full rounded-[4px] bg-stage" aria-hidden="true">
            <MapDrawing ripples={false} />
            {memories.map((r) => {
              const [x, y] = project(r.lon, r.lat)
              return (
                <circle key={r.id} cx={x} cy={y} r={r.id === spot.id ? 16 : 6} className={r.collection === 'graphic' ? 'fill-spark' : 'fill-accent'} />
              )
            })}
          </svg>
        </motion.div>
      </div>

      <MapPopout open={!!map} onClose={() => setMap(null)} focus={map?.focus} links={map?.links} caption={map?.caption} />
    </section>
  )
}
