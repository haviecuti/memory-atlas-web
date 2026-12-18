import { useMemo, useState } from 'react'
import { useLang } from '../lib/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import type { Category, Memory, PeriodId, Theme } from '../lib/types'
import { memories } from '../data/memories'
import { categories, periodOf, periods, themes } from '../data/taxonomy'
import ArchivalImage from './ArchivalImage'
import { SectionHeading } from './Ornaments'

const countries = [...new Set(memories.map((m) => m.country))].sort()
const countryZhOf = Object.fromEntries(memories.map((m) => [m.country, m.countryZh ?? m.country])) as Record<string, string>

interface Filters {
  q: string
  country: string
  period: PeriodId | ''
  category: Category | ''
  theme: Theme | ''
}

const empty: Filters = { q: '', country: '', period: '', category: '', theme: '' }

function matches(m: Memory, f: Filters) {
  const q = f.q.trim().toLowerCase()
  const haystack = [m.title, m.titleZh, m.place, m.placeZh, m.country, m.countryZh, m.summary, m.index, ...m.facts.map((x) => x.value)].join(' ').toLowerCase()
  return (
    (!q || haystack.includes(q)) &&
    (!f.country || m.country === f.country) &&
    (!f.period || periodOf(m.year) === f.period) &&
    (!f.category || m.category === f.category) &&
    (!f.theme || m.themes.includes(f.theme))
  )
}

function Select<T extends string>({ label, value, options, onChange, any }: { label: string; value: T | ''; options: { value: T; label: string }[]; onChange: (v: T | '') => void; any: string }) {
  return (
    <label className="flex min-w-0 items-center gap-2 rounded-full border border-fg/15 bg-panel py-1 pl-4 pr-2">
      <span className="shrink-0 font-ui text-[15px] text-muted">{label}</span>
      <select className="w-full min-w-0 cursor-pointer bg-transparent py-1.5 font-ui text-[15px] text-fg focus-visible:outline-2 focus-visible:outline-spark" value={value} onChange={(e) => onChange(e.target.value as T | '')}>
        <option value="">{any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function Row({ memory }: { memory: Memory }) {
  const L = useLang()
  const [open, setOpen] = useState(false)
  return (
    <li className="border-b border-fg/10">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 rounded-[10px] px-3 py-4 text-left transition-colors hover:bg-raised/60 focus-visible:outline-2 focus-visible:outline-spark md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.4fr)_4rem_auto]"
      >
        <span className="flex items-center gap-3 font-display text-xl leading-tight md:text-2xl">
          {memory.collection === 'graphic' ? <span className="inline-block h-2 w-2 shrink-0 rotate-45 bg-spark" aria-hidden="true" /> : <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />}
          {L.title(memory)}
        </span>
        <span className="hidden text-muted md:block">
          {L.place(memory)}, {L.country(memory)}
        </span>
        <span className="hidden tabular-nums text-muted md:block">{memory.year}</span>
        <ChevronDown size={18} className={`text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid gap-6 px-3 pb-6 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)]"
          >
            <ArchivalImage image={memory.images[0]} index={memory.index} className="aspect-[4/3] w-full" />
            <div>
              <p className="font-ui text-[14px] text-muted">
                {L.category(memory.category)}, {L.place(memory)}, {memory.year}
              </p>
              <p className="mt-2 max-w-2xl" lang={memory.lang}>
                {memory.summary}
              </p>
              <Link to={`/memory/${memory.id}`} className="btn mt-4">
                {L.t('Open record', '打开记录')} <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export default function ArchiveIndex() {
  const [f, setF] = useState<Filters>(empty)
  const set = <K extends keyof Filters>(k: K) => (v: Filters[K]) => setF((prev) => ({ ...prev, [k]: v }))
  const results = useMemo(() => memories.filter((m) => matches(m, f)).sort((a, b) => a.year - b.year), [f])
  const dirty = JSON.stringify(f) !== JSON.stringify(empty)
  const [more, setMore] = useState(false)
  const [all, setAll] = useState(false)
  const shown = all ? results : results.slice(0, 10)
  const L = useLang()
  const { t } = L
  const any = t('Any', '全部')

  return (
    <section id="index">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10">
        <SectionHeading number="IV." kicker={t('Index', '索引')} title={t('Every record, in one list', '全部记录，一张列表')}>
          <p>{t('Search by city, designer or year.', '按城市、设计师或年份搜索。')}</p>
        </SectionHeading>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <label className="flex min-w-[260px] flex-1 items-center gap-3 rounded-full border border-fg/15 bg-panel px-5 py-3 focus-within:border-spark">
            <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
            <span className="sr-only">{t('Search the archive', '搜索档案')}</span>
            <input
              type="search"
              value={f.q}
              onChange={(e) => set('q')(e.target.value)}
              placeholder={t('Search: Paris, Crouwel, 1968…', '搜索：巴黎、Crouwel、1968…')}
              className="w-full bg-transparent font-ui text-[16px] text-fg outline-none placeholder:text-muted/70"
            />
          </label>
          <button type="button" className="btn" aria-expanded={more} onClick={() => setMore((m) => !m)}>
            <SlidersHorizontal size={16} /> {more ? t('Fewer filters', '收起筛选') : t('More filters', '更多筛选')}
          </button>
        </div>
        {more && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select any={any} label={t('Country', '国家')} value={f.country} options={countries.map((c) => ({ value: c, label: L.zh ? (countryZhOf[c] ?? c) : c }))} onChange={set('country')} />
            <Select any={any} label={t('When', '年代')} value={f.period} options={periods.map((p) => ({ value: p.id, label: L.period(p) }))} onChange={set('period')} />
            <Select any={any} label={t('Kind', '类别')} value={f.category} options={categories.map((c) => ({ value: c, label: L.category(c) }))} onChange={set('category')} />
            <Select any={any} label={t('Theme', '主题')} value={f.theme} options={themes.map((th) => ({ value: th, label: L.theme(th) }))} onChange={set('theme')} />
          </div>
        )}

        <div className="mt-8 flex items-baseline justify-between border-b border-fg/15 px-3 pb-3">
          <p className="font-ui text-[15px] text-muted" aria-live="polite">
            {results.length} {t(results.length === 1 ? 'record' : 'records', '条记录')}
          </p>
          {dirty && (
            <button type="button" onClick={() => setF(empty)} className="font-ui text-[15px] text-sky underline underline-offset-4">
              {t('Clear search', '清除搜索')}
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <ul>
            {shown.map((m) => (
              <Row key={m.id} memory={m} />
            ))}
          </ul>
        ) : null}
        {results.length > 10 && (
          <div className="mt-6 text-center">
            <button type="button" className="btn" onClick={() => setAll((a) => !a)}>
              {all ? t('Show fewer', '收起') : t(`Show all ${results.length}`, `显示全部 ${results.length} 条`)}
            </button>
          </div>
        )}
        {results.length === 0 && (
          <div className="py-16 text-center">
            <p className="display text-3xl text-muted">{t('Nothing matches that search', '没有符合的记录')}</p>
            <button type="button" onClick={() => setF(empty)} className="btn mt-6">
              {t('Clear search', '清除搜索')}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
