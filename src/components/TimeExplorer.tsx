import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import type { PeriodId } from '../lib/types'
import { memories } from '../data/memories'
import { periodOf, periods } from '../data/taxonomy'
import MemoryCard from './MemoryCard'
import { SectionHeading } from './Ornaments'

interface Props {
  period: PeriodId | null
  onPeriod: (p: PeriodId | null) => void
}

export default function TimeExplorer({ period, onPeriod }: Props) {
  const current = periods.find((p) => p.id === (period ?? '1900'))!
  const items = memories.filter((m) => periodOf(m.year) === current.id).sort((a, b) => a.year - b.year)
  const works = items.filter((m) => m.collection === 'graphic')
  const context = items.filter((m) => m.collection === 'memories')
  const L = useLang()
  const { t } = L

  return (
    <section id="time">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10">
        <SectionHeading number="II." kicker={t('Explore by Time', '按年代浏览')} title={t('Turn the years like pages', '像翻书一样翻阅年代')}>
          <p>{t('Pick a period. The map above shows the same years.', '选一个年代，上方地图会显示同样的年份。')}</p>
        </SectionHeading>

        {/* Periods, as one row of pills */}
        <div className="mt-10 overflow-x-auto pb-2">
          <ol className="flex w-max gap-1 rounded-full border border-fg/15 bg-panel p-1" role="tablist" aria-label={t('Periods', '年代')}>
            {periods.map((p) => {
              const count = memories.filter((m) => periodOf(m.year) === p.id).length
              const active = p.id === current.id
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onPeriod(p.id)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 font-ui text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark ${
                      active ? 'bg-fg text-stage' : 'text-fg/75 hover:bg-raised hover:text-fg'
                    }`}
                  >
                    {L.period(p)}
                    <span className="opacity-60">{count}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="mt-12"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-display text-2xl text-fg/80">{L.note(current)}</p>
              {period && (
                <button type="button" onClick={() => onPeriod(null)} className="font-ui text-[15px] text-muted underline underline-offset-4 hover:text-fg">
                  {t('Show all years on the map', '在地图上显示全部年代')}
                </button>
              )}
            </div>
            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div>
                <p className="font-ui text-[15px] text-spark">{t('Works from these years', '这一时期的作品')}</p>
                {works.length ? (
                  <div className="mt-4 flex snap-x gap-5 overflow-x-auto pb-4">
                    {works.map((m) => (
                      <MemoryCard key={m.id} memory={m} className="w-60 shrink-0 snap-start" />
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-muted">{t('The brief has no work from these years yet.', '资料中暂时没有这一时期的作品。')}</p>
                )}
              </div>
              <aside className="rounded-[16px] border border-fg/10 bg-panel p-5">
                <p className="font-ui text-[15px] text-accent">{t('Meanwhile in the world', '同一时期的世界')}</p>
                {context.length ? (
                  <ul className="mt-4 space-y-3">
                    {context.map((m) => (
                      <li key={m.id}>
                        <Link to={`/memory/${m.id}`} className="group block">
                          <span className="font-ui text-[14px] text-muted">{m.year}, {L.place(m)}</span>
                          <span className="block font-display text-xl leading-tight group-hover:text-sky">{L.title(m)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-muted">{t('No historical record for these years.', '这一时期没有历史记录。')}</p>
                )}
              </aside>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
