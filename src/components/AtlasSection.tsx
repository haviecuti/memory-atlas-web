import { useState, type ReactNode } from 'react'
import { useLang } from '../lib/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'
import type { CollectionId, Memory, PeriodId } from '../lib/types'
import type { RegionId } from '../lib/geo'
import { memories, formatCoords } from '../data/memories'
import { periodOf, periods } from '../data/taxonomy'
import WorldMap from './WorldMap'
import ArchivalImage from './ArchivalImage'
import { SectionHeading } from './Ornaments'

const collections: { id: CollectionId | 'all'; label: string; zh: string; mark?: 'dot' | 'diamond' }[] = [
  { id: 'all', label: 'Everything', zh: '全部' },
  { id: 'graphic', label: 'Graphic works', zh: '平面作品', mark: 'diamond' },
  { id: 'memories', label: 'Historical events', zh: '历史事件', mark: 'dot' },
]

function Mark({ kind }: { kind: 'dot' | 'diamond' }) {
  return kind === 'dot' ? (
    <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
  ) : (
    <span className="inline-block h-2 w-2 rotate-45 bg-spark" aria-hidden="true" />
  )
}

function Toggle({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full px-4 py-2 font-ui text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark ${
        pressed ? 'bg-fg text-stage' : 'text-fg/75 hover:bg-raised hover:text-fg'
      }`}
    >
      {children}
    </button>
  )
}

const STEPS = [
  ['Click a continent to zoom in', '点击一个大洲放大'],
  ['Click a mark on the map', '点击地图上的标记'],
  ['Read the record here', '在这里阅读记录'],
]

interface Props {
  period: PeriodId | null
  onPeriod: (p: PeriodId | null) => void
}

export default function AtlasSection({ period, onPeriod }: Props) {
  const [region, setRegion] = useState<RegionId>('world')
  const [collection, setCollection] = useState<CollectionId | 'all'>('all')
  const [selected, setSelected] = useState<Memory | null>(null)

  const isActive = (m: Memory) =>
    (collection === 'all' || m.collection === collection) && (!period || periodOf(m.year) === period)

  const inPeriod = (m: Memory) => !period || periodOf(m.year) === period
  const countFor = (id: CollectionId | 'all') => memories.filter((m) => inPeriod(m) && (id === 'all' || m.collection === id)).length
  const step = selected ? 2 : region === 'world' ? 0 : 1
  const L = useLang()
  const { t } = L

  return (
    <section id="atlas" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10">
      <SectionHeading number="I." kicker={t('The Atlas', '地图')} title={t('Every place holds a memory', '每个地点都是一处显影现场')}>
        <p>{t('Twenty-eight works of graphic design and eighteen historical events, pinned where they happened.', '28 件平面设计作品与 18 个历史事件，标在它们诞生的地方。')}</p>
      </SectionHeading>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-fg/15 bg-panel p-1" role="group" aria-label="Show on the map">
          {collections.map((c) => (
            <Toggle key={c.id} pressed={collection === c.id} onClick={() => setCollection(c.id)}>
              {c.mark && <Mark kind={c.mark} />}
              {L.zh ? c.zh : c.label}
              <span className="opacity-60">{countFor(c.id)}</span>
            </Toggle>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-full border border-fg/15 bg-panel py-1 pl-4 pr-2">
          <span className="font-ui text-[15px] text-muted">{t('When', '年代')}</span>
          <select
            className="cursor-pointer rounded-full bg-transparent py-1.5 pl-1 pr-2 font-ui text-[15px] text-fg focus-visible:outline-2 focus-visible:outline-spark"
            value={period ?? ''}
            onChange={(e) => onPeriod((e.target.value || null) as PeriodId | null)}
          >
            <option value="">{t('Any time', '全部年代')}</option>
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {L.period(p)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="relative mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="map-screen scanlines">
            <div className="phosphor-flicker pointer-events-none absolute inset-0 z-[1]" />
            <WorldMap
              memories={memories}
              isActive={isActive}
              selectedId={selected?.id ?? null}
              region={region}
              onSelect={setSelected}
              onRegion={setRegion}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selected ? (
            <motion.article
              key={selected.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.3 }}
              className="relative self-start rounded-[16px] border border-fg/15 bg-panel p-5"
              aria-live="polite"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-stage/90 text-muted transition-colors hover:text-sky"
                aria-label={t('Close record', '关闭记录')}
              >
                <X size={16} />
              </button>
              <ArchivalImage image={selected.images[0]} index={selected.index} className="aspect-[4/3] w-full" />
              <p className="label mt-4 text-sky">
                {selected.index} · {L.category(selected.category)}
              </p>
              <h3 className="display mt-2 text-3xl">{L.title(selected)}</h3>
              <p className="label mt-3 text-muted">
                {L.place(selected)} · {formatCoords(selected.lat, selected.lon)}
              </p>
              <p className="mt-1 italic text-muted">{selected.dateLabel}</p>
              <p className="mt-4 line-clamp-5" lang={selected.lang}>
                {selected.summary}
              </p>
              <Link to={`/memory/${selected.id}`} className="btn btn-solid mt-5">
                {t('Read the full record', '阅读完整记录')} <ArrowRight size={14} />
              </Link>
            </motion.article>
          ) : (
            <motion.aside
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="self-start rounded-[16px] border border-fg/15 bg-panel p-6"
            >
              <p className="display text-3xl text-fg">{t('How to explore', '怎么看')}</p>
              <ol className="mt-5 space-y-3">
                {STEPS.map(([en, cn], i) => (
                  <li key={en} className={`flex items-center gap-3 font-ui text-[16px] transition-colors ${i === step ? 'text-fg' : 'text-muted'}`}>
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[13px] ${
                        i < step ? 'bg-fg/15 text-fg' : i === step ? 'bg-spark text-[#140601]' : 'border border-fg/20'
                      }`}
                    >
                      {i + 1}
                    </span>
                    {L.zh ? cn : en}
                  </li>
                ))}
              </ol>
              {step === 0 && <p className="mt-5 text-muted">{t('Europe holds the most marks, so it is a good place to start.', '欧洲的标记最多，可以从这里开始。')}</p>}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
