import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { memoryById, relatedMemories, formatCoords, memories } from '../data/memories'
import { MAP_H, MAP_W, project } from '../lib/geo'
import ArchivalImage from '../components/ArchivalImage'
import MapDrawing from '../components/MapDrawing'
import MemoryCard from '../components/MemoryCard'
import { Stamp } from '../components/Ornaments'
import NotFound from './NotFound'
import { useLang } from '../lib/i18n'

const factZh: Record<string, string> = { Designer: '设计师', Date: '年代', 'Original title': '原标题' }

/** A small locator map, centred on the memory. */
function Locator({ lat, lon }: { lat: number; lon: number }) {
  const [x, y] = project(lon, lat)
  const w = MAP_W / 4
  const h = MAP_H / 4
  return (
    <svg viewBox={`${x - w / 2} ${y - h / 2} ${w} ${h}`} className="block h-auto w-full border border-muted/40" aria-hidden="true">
      <MapDrawing ripples={false} />
      <circle cx={x} cy={y} r={12} fill="none" stroke="#fa3d1d" strokeWidth={0.8} strokeDasharray="2 2" />
      <circle cx={x} cy={y} r={3.5} fill="#fa3d1d" />
    </svg>
  )
}

export default function MemoryPage() {
  const { id = '' } = useParams()
  const memory = memoryById[id]
  const L = useLang()
  const { t } = L
  if (!memory) return <NotFound />

  const related = relatedMemories(memory, 3)
  const [lead, ...rest] = memory.images
  const sorted = [...memories].sort((a, b) => a.year - b.year)
  const pos = sorted.indexOf(memory)
  const prev = sorted[pos - 1]
  const next = sorted[pos + 1]

  return (
    <article className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 md:px-10">
      <Link to="/#atlas" className="label link-fg inline-flex items-center gap-2 text-muted">
        <ArrowLeft size={14} /> {t('Return to Atlas', '返回地图')}
      </Link>

      {/* Title block */}
      <header className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <p className="label flex flex-wrap items-center gap-3 text-sky">
            <span>{memory.index}</span>
            <span className="h-px w-10 bg-accent/60" />
            <span>{L.category(memory.category)}</span>
            <span className="text-spark">{memory.collection === 'graphic' ? t('Graphic Memory Atlas', '平面记忆图集') : t('Historical memory', '历史事件')}</span>
          </p>
          <h1 className="display mt-5 text-[clamp(2.8rem,6.5vw,6rem)]">{L.title(memory)}</h1>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-muted pt-4">
          <div>
            <dt className="label text-muted">{t('Place', '地点')}</dt>
            <dd className="font-display text-xl">
              {L.place(memory)}, {L.country(memory)}
            </dd>
          </div>
          <div>
            <dt className="label text-muted">{t('Date', '年代')}</dt>
            <dd className="font-display text-xl">{memory.dateLabel}</dd>
          </div>
          <div>
            <dt className="label text-muted">{t('Coordinates', '坐标')}</dt>
            <dd className="tabular-nums">{formatCoords(memory.lat, memory.lon)}</dd>
          </div>
          <div>
            <dt className="label text-muted">{t('Themes', '主题')}</dt>
            <dd>{memory.themes.map(L.theme).join(L.zh ? '、' : ', ')}</dd>
          </div>
        </dl>
      </header>

      {/* Lead plate */}
      <figure className="mt-12">
        <div className="paper-card border border-muted/30 p-3">
          <ArchivalImage image={lead} index={memory.index} eager fit="contain" className="max-h-[72vh] w-full" />
        </div>
        <figcaption className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-muted">
          <span className="italic">{lead.caption}</span>
          <span>
            {lead.credit} · {lead.license}
            {lead.sourceUrl && (
              <>
                {' · '}
                <a href={lead.sourceUrl} target="_blank" rel="noreferrer" className="link-fg">
                  {t('File page', '文件页面')}
                </a>
              </>
            )}
          </span>
        </figcaption>
      </figure>

      {/* Body */}
      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)_minmax(0,2fr)]">
        <aside className="order-2 lg:order-1">
          <Locator lat={memory.lat} lon={memory.lon} />
          <p className="label mt-2 text-muted">{t('Locator', '位置')}, {L.place(memory)}</p>
          <div className="mt-10">
            <p className="label text-sky">{t('Key facts', '要点')}</p>
            <dl className="mt-3 divide-y divide-muted/30 border-y border-muted/30">
              {memory.facts.map((f) => (
                <div key={f.label} className="py-3">
                  <dt className="label text-muted">{L.zh ? (factZh[f.label] ?? f.label) : f.label}</dt>
                  <dd className="mt-1">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>

        <div className="order-1 lg:order-2">
          <p className="first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-sky text-xl leading-relaxed" lang={memory.lang}>
            {memory.summary}
          </p>

          {memory.collection === 'memories' && (
            <section className="mt-12">
              <h2 className="label text-sky">{t('Historical background', '历史背景')}</h2>
              {L.zh && <p className="mt-2 text-sm text-muted">以下为英文原文，可在维基百科条目中核对。</p>}
              <div className="mt-4 space-y-5 text-lg">
                {memory.background.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {memory.collection === 'graphic' && (
            <section className="mt-12">
              <h2 className="label text-sky">{t('Research note · 研究笔记', '研究笔记')}</h2>
              <p className="mt-4 text-lg" lang="zh">
                {t(`From the group’s brief, kept in the original Chinese. Designer: ${memory.facts[0].value}.`, `出自小组资料原稿。设计师：${memory.facts[0].value}。`)}
              </p>
            </section>
          )}

          <p className="mt-12 border-t border-muted/30 pt-4 text-sm text-muted">
            {t('Source:', '来源：')}{' '}
            {memory.sourceUrl ? (
              <a href={memory.sourceUrl} target="_blank" rel="noreferrer" className="link-fg inline-flex items-center gap-1">
                {t('Wikipedia article', '维基百科条目')} <ArrowUpRight size={13} />
              </a>
            ) : (
              memory.sourceNote
            )}
          </p>
        </div>

        <div className="order-3 hidden lg:block">
          <Stamp text={`${L.place(memory).toUpperCase()} · ${memory.year} · `} className="w-28 -rotate-6 text-sky/60" />
        </div>
      </div>

      {/* Gallery: only when the record has more than one plate */}
      {rest.length > 0 && (
        <section className="mt-20">
          <h2 className="label text-sky">{t('Plates', '图版')}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {memory.images.map((img, i) => (
              <figure key={img.src ?? i}>
                <ArchivalImage image={img} index={memory.index} className="aspect-[4/5] w-full" fit="contain" />
                <figcaption className="mt-2 text-sm italic text-muted">
                  Pl. {i + 1}. {img.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-muted pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="display text-4xl">{t('Related memories', '相关记录')}</h2>
            <p className="label text-muted">{t('Sharing a category or theme, nearest in time', '类别或主题相同，年代最接近')}</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <MemoryCard key={r.id} memory={r} />
            ))}
          </div>
        </section>
      )}

      <nav aria-label={t('Browse by date', '按年代浏览')} className="mt-20 flex flex-wrap justify-between gap-6 border-t border-muted/40 pt-6">
        {prev ? (
          <Link to={`/memory/${prev.id}`} className="group max-w-xs">
            <span className="label text-muted">{t('Earlier', '更早')} · {prev.year}</span>
            <span className="mt-1 block font-display text-2xl group-hover:text-sky">{L.title(prev)}</span>
          </Link>
        ) : (
          <span />
        )}
        <Link to="/#atlas" className="btn self-center">
          <ArrowLeft size={14} /> {t('Return to Atlas', '返回地图')}
        </Link>
        {next ? (
          <Link to={`/memory/${next.id}`} className="group max-w-xs text-right">
            <span className="label text-muted">{t('Later', '更晚')} · {next.year}</span>
            <span className="mt-1 block font-display text-2xl group-hover:text-sky">{L.title(next)}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  )
}
