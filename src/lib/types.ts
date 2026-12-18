export type Category =
  | 'Architecture'
  | 'Art & Culture'
  | 'Everyday Life'
  | 'Historical Events'
  | 'Music'
  | 'Traditions'
  | 'Technology'
  | 'Graphic Design'

export type Theme = 'Gatherings' | 'Modern Cities' | 'Journeys' | 'Monuments & Faith' | 'Discovery' | 'Freedom' | 'Heritage'

export type PeriodId = '1880' | '1900' | '1920' | '1940' | '1960' | '1980' | '2000'

export interface Period {
  id: PeriodId
  label: string
  from: number
  to: number
  note: string
}

export interface ArchivalImage {
  /** Remote URL or a file in /public. Leave undefined to show a placeholder plate. */
  src?: string
  alt: string
  caption: string
  /** Who made the image and when, as recorded by the source. */
  credit: string
  license: string
  sourceUrl?: string
}

export interface Fact {
  label: string
  value: string
}

export interface Memory {
  id: string
  /** Archive index number, e.g. MA-001 */
  index: string
  title: string
  place: string
  country: string
  /** Chinese names, shown when the site is in Chinese. */
  titleZh?: string
  placeZh?: string
  countryZh?: string
  lat: number
  lon: number
  year: number
  dateLabel: string
  category: Category
  themes: Theme[]
  featured?: boolean
  /** One-sentence summary for cards and the map preview. Documented. */
  summary: string
  /** Documented historical background, one paragraph per entry. */
  background: string[]
  /** Documented key facts. */
  facts: Fact[]
  /** Where the documented text can be checked. */
  sourceUrl?: string
  /** Name of the source when it is not a web page. */
  sourceNote?: string
  /** Which collection the entry belongs to. */
  collection: CollectionId
  /** Language of summary and background when not English, e.g. zh. */
  lang?: string
  /** Graphic collection only: the group's own theme ids (themes.js) and designer names, for threads. */
  groupThemes?: string[]
  /** Last year of a span such as 1966–1972, when the record has one. */
  yearEnd?: number
  designers?: string[]
  images: ArchivalImage[]
}

export type CollectionId = 'memories' | 'graphic'
