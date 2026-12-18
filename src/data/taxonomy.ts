import type { Category, Period, PeriodId, Theme } from '../lib/types'

export const periods: Period[] = [
  { id: '1880', label: '1880–1900', from: 1880, to: 1899, note: 'Posters on the walls of Montmartre.' },
  { id: '1900', label: '1900–1920', from: 1900, to: 1919, note: 'World fairs, iron bridges and the great stations.' },
  { id: '1920', label: '1920–1940', from: 1920, to: 1939, note: 'Excavations, monuments and unfinished cathedrals.' },
  { id: '1940', label: '1940–1960', from: 1940, to: 1959, note: 'Rebuilding after the war, and new towers on the skyline.' },
  { id: '1960', label: '1960–1980', from: 1960, to: 1979, note: 'Cellar clubs, open fields and the first steps on the Moon.' },
  { id: '1980', label: '1980–2000', from: 1980, to: 1999, note: 'Walls opened and old towns given new protection.' },
  { id: '2000', label: '2000–Present', from: 2000, to: 9999, note: 'Living traditions recognised, and the tallest tower yet.' },
]

export const periodOf = (year: number): PeriodId => periods.find((p) => year >= p.from && year <= p.to)!.id

export const categories: Category[] = [
  'Architecture',
  'Art & Culture',
  'Everyday Life',
  'Historical Events',
  'Music',
  'Traditions',
  'Technology',
  'Graphic Design',
]

export const themes: Theme[] = ['Gatherings', 'Modern Cities', 'Journeys', 'Monuments & Faith', 'Discovery', 'Freedom', 'Heritage']
