import { useMemo, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import type { Memory } from '../lib/types'
import { MAP_H, MAP_W, project, projection, regionLabels, regionOf, regionViewBox, type RegionId } from '../lib/geo'
import MapDrawing from './MapDrawing'
import ArchivalImage from './ArchivalImage'

interface Props {
  memories: Memory[]
  isActive: (m: Memory) => boolean
  selectedId: string | null
  region: RegionId
  onSelect: (m: Memory) => void
  /** Pairs of records joined by a thread, drawn as arcs. */
  links?: [Memory, Memory][]
  /** When given, clicking the land zooms to that region, and region labels appear on the world view. */
  onRegion?: (r: RegionId) => void
}

interface Hover {
  memory: Memory
  x: number
  y: number
}

/** Spread markers that share a city so each one stays clickable. */
function usePlacedMarkers(memories: Memory[]) {
  return useMemo(() => {
    const groups = new Map<string, Memory[]>()
    for (const m of memories) {
      const key = `${m.lat.toFixed(1)},${m.lon.toFixed(1)}`
      groups.set(key, [...(groups.get(key) ?? []), m])
    }
    const placed: { memory: Memory; x: number; y: number; angle: number; ring: number }[] = []
    for (const group of groups.values()) {
      const [x, y] = project(group[0].lon, group[0].lat)
      group.forEach((memory, i) => {
        placed.push({ memory, x, y, angle: (i / group.length) * Math.PI * 2 - Math.PI / 2, ring: group.length > 1 ? 1 : 0 })
      })
    }
    return placed
  }, [memories])
}

const regionZh: Record<string, string> = { world: '世界', europe: '欧洲', americas: '美洲', asia: '亚洲与大洋洲' }

export default function WorldMap({ memories, isActive, selectedId, region, onSelect, links = [], onRegion }: Props) {
  const L = useLang()
  const svgRef = useRef<SVGSVGElement>(null)
  const [hot, setHot] = useState<RegionId | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<Hover | null>(null)
  const placed = usePlacedMarkers(memories)
  const vb = regionViewBox(region)
  const k = MAP_W / vb.w // zoom factor; markers are drawn at constant screen size

  const showPreview = (memory: Memory, el: Element) => {
    const wrap = wrapRef.current?.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    if (!wrap) return
    setHover({ memory, x: r.left + r.width / 2 - wrap.left, y: r.top - wrap.top })
  }

  /** The region under a pointer event, from screen to map to longitude and latitude. */
  const regionAt = (e: React.PointerEvent | React.MouseEvent) => {
    const svg = svgRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return null
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    const ll = projection.invert?.([pt.x, pt.y])
    return ll ? regionOf(ll[0], ll[1]) : null
  }
  const pickable = !!onRegion && region === 'world'
  const counts = Object.fromEntries(
    regionLabels.map((r) => [r.id, memories.filter((m) => isActive(m) && regionOf(m.lon, m.lat) === r.id).length]),
  ) as Record<string, number>

  return (
    <div ref={wrapRef} className="relative">
      <motion.svg
        ref={svgRef}
        onPointerMove={pickable ? (e) => setHot((e.target as Element).closest('[data-marker]') ? null : regionAt(e)) : undefined}
        onPointerLeave={() => setHot(null)}
        onClick={(e) => {
          if (!pickable || (e.target as Element).closest('[data-marker]')) return
          const r = regionAt(e)
          if (r) onRegion!(r)
        }}
        style={{ cursor: pickable && hot ? 'zoom-in' : undefined }}
        data-cursor-bubble-text={pickable && hot ? L.t('Click to zoom in', '点击放大') : undefined}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        animate={{ viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}` }}
        transition={{ duration: 0.9, ease: [0.3, 0.7, 0.2, 1] }}
        className="block h-auto w-full"
        role="group"
        aria-label={L.t('World map of memories. Use Tab to move between places.', '记忆世界地图。按 Tab 键在地点之间移动。')}
      >
        <MapDrawing />
        <AnimatePresence>
          {pickable && hot && hot !== 'world' && (() => {
            const b = regionViewBox(hot)
            return (
              <motion.rect
                key={hot}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={10}
                fill="rgba(255,176,5,0.06)"
                stroke="var(--color-spark)"
                strokeWidth={1.2}
                strokeDasharray="6 5"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            )
          })()}
        </AnimatePresence>
        {links.map(([a, b], i) => {
          const [x1, y1] = project(a.lon, a.lat)
          const [x2, y2] = project(b.lon, b.lat)
          const dx = x2 - x1
          const dy = y2 - y1
          const len = Math.hypot(dx, dy) || 1
          // bow the arc away from the straight line; same-city pairs get a small loop
          const bow = len < 4 ? 30 / k : Math.min(len * 0.3, 160)
          const mx = (x1 + x2) / 2 - (dy / len) * bow
          const my = (y1 + y2) / 2 + (dx / len) * bow - (len < 4 ? 30 / k : 0)
          return (
            <motion.path
              key={`${a.id}-${b.id}`}
              d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`}
              fill="none"
              className="stroke-spark"
              strokeWidth={1.6 / k}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 1.1, delay: 0.5 + i * 0.12, ease: 'easeInOut' }}
            />
          )
        })}
        {placed.map(({ memory, x, y, angle, ring }) => {
          const active = isActive(memory)
          const selected = memory.id === selectedId
          const spread = (ring * 9) / k
          const cx = x + Math.cos(angle) * spread
          const cy = y + Math.sin(angle) * spread
          const r = (memory.collection === 'graphic' ? 4.6 : 5.8) / k
          return (
            <g
              key={memory.id}
              data-marker
              role="button"
              tabIndex={active ? 0 : -1}
              aria-label={`${L.title(memory)}, ${L.place(memory)}, ${memory.dateLabel}`}
              aria-pressed={selected}
              className="cursor-pointer outline-none [&:focus-visible_.marker-focus]:opacity-100"
              style={{ opacity: active ? 1 : 0.22, transition: 'opacity 300ms ease', filter: active ? `drop-shadow(0 0 ${3 / k}px ${memory.collection === 'graphic' ? '#ffb005' : '#fa3d1d'})` : undefined }}
              onMouseEnter={(e) => active && showPreview(memory, e.currentTarget)}
              onMouseLeave={() => setHover(null)}
              onFocus={(e) => showPreview(memory, e.currentTarget)}
              onBlur={() => setHover(null)}
              onClick={() => active && onSelect(memory)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(memory)
                }
              }}
            >
              <circle cx={cx} cy={cy} r={12 / k} fill="transparent" />
              <circle className="marker-focus opacity-0" cx={cx} cy={cy} r={r + 5 / k} fill="none" stroke="#fa3d1d" strokeWidth={1.5 / k} />
              {selected && (
                <motion.circle
                  cx={cx}
                  cy={cy}
                  fill="none"
                  stroke="#fa3d1d"
                  strokeWidth={1 / k}
                  initial={{ r: r, opacity: 0.9 }}
                  animate={{ r: r + 14 / k, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
              {memory.collection === 'graphic' ? (
                <rect
                  x={cx - r}
                  y={cy - r}
                  width={r * 2}
                  height={r * 2}
                  transform={`rotate(45 ${cx} ${cy})`}
                  fill={selected ? '#f8f8f8' : '#ffb005'}
                  stroke="#140601"
                  strokeWidth={1 / k}
                />
              ) : (
                <circle cx={cx} cy={cy} r={r} fill={selected ? '#f8f8f8' : '#fa3d1d'} stroke="#140601" strokeWidth={1.2 / k} />
              )}
            </g>
          )
        })}
      </motion.svg>


      {onRegion && (
        <AnimatePresence>
          {region === 'world' ? (
            regionLabels.map((r) => {
              const [x, y] = project(r.lon, r.lat)
              return (
                <motion.button
                  key={r.id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  onClick={() => onRegion(r.id)}
                  onPointerEnter={() => setHot(r.id)}
                  onPointerLeave={() => setHot(null)}
                  className={`map-pill label absolute z-[3] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-spark/60 px-3 py-1.5 ${
                    hot === r.id ? 'bg-spark text-[#140601]' : 'bg-[#140601]/85 text-spark'
                  }`}
                  style={{ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` }}
                  aria-label={L.t(`Zoom to ${r.label}, ${counts[r.id]} records`, `放大到${regionZh[r.id]}，${counts[r.id]} 条记录`)}
                >
                  {L.zh ? regionZh[r.id] : r.label} <span className="opacity-70">{counts[r.id]}</span>
                </motion.button>
              )
            })
          ) : (
            <motion.button
              key="back"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onRegion('world')}
              className="map-pill label absolute left-3 top-3 z-[3] rounded-full border border-spark/60 bg-[#140601]/85 px-3 py-1.5 text-spark"
            >
              {L.t('Back to the whole world', '返回世界地图')}
            </motion.button>
          )}
        </AnimatePresence>
      )}

      <AnimatePresence>
        {hover && (
          <motion.div
            key={hover.memory.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="paper-card pointer-events-none absolute z-10 hidden w-56 -translate-x-1/2 -translate-y-full border border-muted/30 p-2 md:block"
            style={{ left: hover.x, top: hover.y - 10 }}
          >
            <ArchivalImage image={hover.memory.images[0]} index={hover.memory.index} className="aspect-[4/3] w-full" />
            <div className="px-1 pb-1 pt-2">
              <p className="label text-sky">
                {hover.memory.index} · {hover.memory.year}
              </p>
              <p className="mt-1 font-display text-lg leading-tight">{L.title(hover.memory)}</p>
              <p className="text-sm text-muted">
                {L.place(hover.memory)}, {L.country(hover.memory)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
