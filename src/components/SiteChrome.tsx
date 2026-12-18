import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { memories } from '../data/memories'
import { LangSwitch, useLang } from '../lib/i18n'

const nav = [
  { href: '/#atlas', label: 'Atlas', zh: '地图' },
  { href: '/#time', label: 'Timeline', zh: '年代' },
  { href: '/#featured', label: 'Featured', zh: '精选' },
  { href: '/#index', label: 'Index', zh: '索引' },
  { href: '/#about', label: 'About', zh: '关于' },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { t, zh } = useLang()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-slate/70 bg-stage/90 backdrop-blur-sm' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-fg/70 font-display text-lg italic">ma</span>
          <span className="font-ui text-[15px] font-semibold">{t('Memory Atlas', '平面记忆图集')}</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
        <nav aria-label={t('Main', '主导航')}>
          <ul className="flex items-center gap-7">
            {nav.map((n) => (
              <li key={n.href}>
                <Link to={n.href} className="font-ui text-[15px] text-fg/90 transition-colors hover:text-sky">
                  {zh ? n.zh : n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LangSwitch />
        </div>
        <button
          type="button"
          className="grid h-10 w-10 place-items-center md:hidden"
          aria-label={open ? t('Close menu', '关闭菜单') : t('Open menu', '打开菜单')}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Main" className="border-t border-muted/30 px-5 pb-6 md:hidden">
          <LangSwitch className="mt-4 w-max" />
          <ul className="flex flex-col gap-4 pt-4">
            {nav.map((n) => (
              <li key={n.href}>
                <Link to={n.href} className="font-display text-3xl" onClick={() => setOpen(false)}>
                  {zh ? n.zh : n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}

export function SiteFooter() {
  const documented = memories.filter((m) => m.collection === 'memories').length
  const graphic = memories.length - documented
  const { t, zh } = useLang()
  return (
    <footer id="about" className="border-t border-fg/10 bg-panel text-fg">
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-display text-5xl text-mist">{t('Memory Atlas', '平面记忆图集')}</p>
            {zh ? (
              <p className="mt-3 max-w-md font-ui text-[16px] text-fg/70">
                The Graphic Memory Atlas，20世纪全球平面设计坐标。{graphic} 件平面设计作品，以 {documented} 个历史事件为背景。
              </p>
            ) : (
              <p className="mt-3 max-w-md font-ui text-[16px] text-fg/70">
                A student prototype for the <span lang="zh">平面记忆图集</span> research group: {graphic} works of graphic design, with{' '}
                {documented} historical events as context.
              </p>
            )}
          </div>
          <a href="#top" className="btn">
            {t('Back to top', '回到顶部')}
          </a>
        </div>

        <details className="group mt-10 rounded-[16px] border border-fg/10 bg-stage/60 px-5 py-4">
          <summary className="cursor-pointer list-none font-ui text-[16px] text-fg marker:hidden focus-visible:outline-2 focus-visible:outline-spark">
            <span className="inline-block transition-transform group-open:rotate-90" aria-hidden="true">
              ›
            </span>{' '}
            {t('About the sources and images', '关于资料与图片')}
          </summary>
          {zh ? (
            <ul className="mt-4 max-w-3xl space-y-3 text-fg/70">
              <li>历史事件：摘要与事实可在所附维基百科条目中核对，正文保留英文原文。</li>
              <li>平面作品：说明文字为小组原稿。两件作品之间的“呼应”来自资料中的设计师、城市、年代与主题，并不等于影响关系。</li>
              <li>图片：历史照片来自 Wikimedia Commons，每条记录注明作者与许可；平面作品图片由小组收集，仅供学习，公开发布前请确认版权。</li>
            </ul>
          ) : (
          <ul className="mt-4 max-w-3xl space-y-3 text-fg/70">
            <li>Historical events: summaries and facts can be checked at the linked Wikipedia article.</li>
            <li>
              Graphic works: notes are the group’s own, kept in Chinese. What joins two works is read from the brief (designer, city,
              dates, themes), not claimed as influence.
            </li>
            <li>
              Images: historical photographs come from Wikimedia Commons, credited on each record. The group collected the graphic-work
              images for study; check rights before publishing.
            </li>
          </ul>
          )}
        </details>
      </div>
    </footer>
  )
}
