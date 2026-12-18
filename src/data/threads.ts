/*
 * Threads: what joins two records.
 *
 * Every thread is read from data the group already wrote in the brief
 * (designer, city, dates, theme tags in ./graphic/works.js). Nothing here
 * claims influence between works. Influence is a historical argument and
 * belongs in `groupThreads` below, written by the group with a source.
 */
import type { Memory } from '../lib/types'
import { themeById } from './graphic/themes.js'

export type ThreadKind = 'designer' | 'city' | 'theme' | 'era' | 'note'

export interface Thread {
  kind: ThreadKind
  label: string
  /** The same thread in Chinese. */
  labelZh: string
  source?: string
}

/**
 * Threads the group writes by hand: an argued link between two works.
 * Add one per pair, with where the claim comes from, for example:
 * { a: 'graphic-ny-2', b: 'graphic-lon-1', text: '…', source: 'Book, page' }
 */
export const groupThreads: { a: string; b: string; text: string; source: string }[] = []

const themeName = (id: string) => (themeById as Record<string, { name: string }>)[id]?.name ?? id

function overlaps(a: Memory, b: Memory) {
  const endA = a.yearEnd ?? a.year
  const endB = b.yearEnd ?? b.year
  return a.year <= endB && b.year <= endA
}

export function threadsBetween(a: Memory, b: Memory): Thread[] {
  if (a.id === b.id) return []
  const out: Thread[] = []

  for (const t of groupThreads) {
    if ((t.a === a.id && t.b === b.id) || (t.a === b.id && t.b === a.id)) out.push({ kind: 'note', label: t.text, labelZh: t.text, source: t.source })
  }

  const designers = (a.designers ?? []).filter((d) => (b.designers ?? []).some((e) => e.toLowerCase() === d.toLowerCase()))
  for (const d of designers) out.push({ kind: 'designer', label: `Same designer: ${d}`, labelZh: `同一位设计师：${d}` })

  if (a.place === b.place) out.push({ kind: 'city', label: `Same city: ${a.place}`, labelZh: `同一座城市：${a.placeZh ?? a.place}` })

  const shared = (a.groupThemes ?? []).filter((t) => (b.groupThemes ?? []).includes(t))
  for (const t of shared) out.push({ kind: 'theme', label: `Shared theme in the brief: ${themeName(t)}`, labelZh: `共同主题：${themeName(t)}` })

  if (overlaps(a, b)) out.push({ kind: 'era', label: 'Made in the same years', labelZh: '创作于同一时期' })
  else if (Math.floor(a.year / 10) === Math.floor(b.year / 10)) out.push({ kind: 'era', label: `Same decade: ${Math.floor(a.year / 10) * 10}s`, labelZh: `同一个年代：${Math.floor(a.year / 10) * 10}年代` })

  return out
}

/** Works joined to this one by designer or theme: the strong threads, drawn as arcs on the map. */
export function strongPartners(m: Memory, pool: Memory[]): Memory[] {
  return pool.filter((o) => threadsBetween(m, o).some((t) => t.kind === 'designer' || t.kind === 'theme' || t.kind === 'note'))
}
