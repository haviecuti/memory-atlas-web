/*
 * The Graphic Memory Atlas / 平面记忆图集
 * The group's research brief (网站与艺术策展.docx), merged in as its own collection.
 * Raw data lives in ./graphic/works.js and ./graphic/cities.js, unchanged from the brief.
 * Descriptions stay in the group's original Chinese; English titles are added for the index.
 */
import type { Memory, Theme } from '../lib/types'
import { works } from './graphic/works.js'
import { cityById } from './graphic/cities.js'

interface RawWork {
  id: string
  city: string
  title: string
  year: string
  start: number
  end: number
  designer: string
  desc: string
  images: string[]
  themes: string[]
}

interface RawCity {
  id: string
  name: string
  en: string
  lon: number
  lat: number
}

const countries: Record<string, string> = {
  ny: 'United States',
  lon: 'United Kingdom',
  ams: 'Netherlands',
  waw: 'Poland',
  zrh: 'Switzerland',
  des: 'Germany',
  par: 'France',
  tyo: 'Japan',
  hav: 'Cuba',
  la: 'United States',
}

const countriesZh: Record<string, string> = {
  ny: '美国',
  lon: '英国',
  ams: '荷兰',
  waw: '波兰',
  zrh: '瑞士',
  des: '德国',
  par: '法国',
  tyo: '日本',
  hav: '古巴',
  la: '美国',
}

const englishTitles: Record<string, string> = {
  'ny-1': 'I ♥ NY logo',
  'ny-2': 'New York City Subway signage and map',
  'ny-3': 'New Alphabet typeface',
  'ny-4': 'Poster for the 5th New York Film Festival',
  'lon-1': 'London Underground diagram',
  'lon-2': 'Johnston typeface',
  'lon-3': 'British road sign system',
  'ams-1': 'Vormgevers poster',
  'ams-2': 'SHV Think Book 1896–1996',
  'waw-1': 'Theatre and film posters',
  'waw-2': 'Knife in the Water film poster',
  'waw-3': 'Theatre and film posters',
  'zrh-1': 'Tonhalle concert posters',
  'zrh-2': 'Basel Stadttheater and exhibition posters',
  'zrh-3': 'TM magazine covers',
  'des-1': 'Richtfest Bauhaus Neubau poster',
  'des-2': 'Bauhausbücher covers and layouts',
  'par-1': 'Tournée du Chat Noir poster',
  'par-2': 'Moulin Rouge: La Goulue poster',
  'par-3': 'Normandie poster',
  'tyo-1': 'Tokyo 1964 Olympic emblem and posters',
  'tyo-2': 'Tokyo 1964 rising-sun Olympic poster',
  'tyo-3': 'Collage and psychedelic posters',
  'hav-1': 'Todos con Viet Nam',
  'hav-2': 'Soy Cuba poster',
  'hav-3': 'OSPAAAL solidarity posters',
  'la-1': 'Vertigo film poster',
  'la-2': 'Ray Gun magazine',
}

const themeMap: Record<string, Theme> = {
  transit: 'Journeys',
  grid: 'Modern Cities',
  stage: 'Gatherings',
  public: 'Freedom',
  print: 'Heritage',
  experiment: 'Discovery',
  painterly: 'Heritage',
}

export const graphicMemories: Memory[] = (works as RawWork[]).map((w, i) => {
  const city = (cityById as Record<string, RawCity>)[w.city]
  const title = englishTitles[w.id] ?? w.title
  return {
    id: `graphic-${w.id}`,
    index: `GMA-${String(i + 1).padStart(2, '0')}`,
    title,
    titleZh: w.title,
    place: city.en,
    placeZh: city.name,
    country: countries[w.city],
    countryZh: countriesZh[w.city],
    lat: city.lat,
    lon: city.lon,
    year: w.start,
    dateLabel: w.year,
    category: 'Graphic Design',
    themes: [...new Set(w.themes.map((t) => themeMap[t]))],
    collection: 'graphic',
    featured: ['hav-1', 'lon-1', 'ny-3', 'waw-2', 'tyo-1', 'par-2'].includes(w.id),
    lang: 'zh',
    groupThemes: w.themes,
    yearEnd: w.end,
    designers: w.designer.split('/').map((d) => d.trim()),
    summary: w.desc,
    background: [w.desc],
    facts: [
      { label: 'Designer', value: w.designer },
      { label: 'Date', value: w.year },
      { label: 'Original title', value: w.title },
    ],
    sourceNote: 'The Graphic Memory Atlas research brief (网站与艺术策展), group project',
    images: w.images.map((f) => ({
      src: `/images/graphic/${f}`,
      alt: `${title}, ${w.designer}`,
      caption: `${w.title}. ${w.designer}, ${w.year}.`,
      credit: 'Image collected by the research group',
      license: 'Research use; check rights before publishing',
    })),
  }
})
