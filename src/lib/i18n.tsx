import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Category, Memory, Period, Theme } from './types'

/*
 * Two languages, English and Chinese. Interface text is written inline as pairs,
 * t('English', '中文'), so each string sits next to its translation.
 * Record names come from the data (titleZh, placeZh, countryZh).
 * Long historical texts stay in English: they are checked against English sources.
 */

export type Lang = 'en' | 'zh'

const KEY = 'memory-atlas-lang'
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(KEY) : null
    return saved === 'zh' || saved === 'en' ? saved : 'en'
  })
  useEffect(() => {
    localStorage.setItem(KEY, lang)
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.title = lang === 'zh' ? '平面记忆图集 — 20世纪全球平面设计坐标' : 'Memory Atlas — An Atlas of Human Memories'
  }, [lang])
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>
}

export function useLang() {
  const { lang, setLang } = useContext(Ctx)
  const zh = lang === 'zh'
  return {
    lang,
    zh,
    setLang,
    t: (en: string, cn: string) => (zh ? cn : en),
    title: (m: Memory) => (zh ? (m.titleZh ?? m.title) : m.title),
    place: (m: Memory) => (zh ? (m.placeZh ?? m.place) : m.place),
    country: (m: Memory) => (zh ? (m.countryZh ?? m.country) : m.country),
    category: (c: Category) => (zh ? categoryZh[c] : c),
    theme: (th: Theme) => (zh ? themeZh[th] : th),
    period: (p: Period) => (zh ? (p.id === '2000' ? '2000年至今' : `${p.label}年`) : p.label),
    note: (p: Period) => (zh ? periodNoteZh[p.id] : p.note),
  }
}

const categoryZh: Record<Category, string> = {
  Architecture: '建筑',
  'Art & Culture': '艺术与文化',
  'Everyday Life': '日常生活',
  'Historical Events': '历史事件',
  Music: '音乐',
  Traditions: '传统',
  Technology: '科技',
  'Graphic Design': '平面设计',
}

const themeZh: Record<Theme, string> = {
  Gatherings: '聚会',
  'Modern Cities': '现代城市',
  Journeys: '旅程',
  'Monuments & Faith': '纪念碑与信仰',
  Discovery: '发现',
  Freedom: '自由',
  Heritage: '遗产',
}

const periodNoteZh: Record<string, string> = {
  '1880': '蒙马特街头墙上的海报。',
  '1900': '世界博览会、钢铁大桥与宏伟的车站。',
  '1920': '考古发掘、纪念碑与未完成的大教堂。',
  '1940': '战后重建，天际线上出现新的高塔。',
  '1960': '地下室俱乐部、开阔的田野与第一次登月。',
  '1980': '围墙打开，古城得到新的保护。',
  '2000': '活态传统得到认可，以及迄今最高的塔。',
}

/** The language switch, used in the header. */
export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`flex rounded-full border border-fg/20 p-0.5 font-ui text-[14px] ${className}`} role="group" aria-label="Language / 语言">
      {(['en', 'zh'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          lang={l === 'zh' ? 'zh-CN' : 'en'}
          className={`rounded-full px-3 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark ${
            lang === l ? 'bg-fg text-stage' : 'text-fg/70 hover:text-fg'
          }`}
        >
          {l === 'en' ? 'EN' : '中文'}
        </button>
      ))}
    </div>
  )
}
