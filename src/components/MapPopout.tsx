import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { memories } from '../data/memories'
import type { RegionId } from '../lib/geo'
import type { Memory } from '../lib/types'
import WorldMap from './WorldMap'
import { pauseScroll, resumeScroll } from '../lib/smooth'

const regions: { id: RegionId; label: string }[] = [
  { id: 'world', label: 'World' },
  { id: 'europe', label: 'Europe' },
  { id: 'americas', label: 'Americas' },
  { id: 'asia', label: 'Asia & Oceania' },
]

/** Which region frame shows a record best. */
export function regionFor(m: Memory): RegionId {
  if (m.lon < -30) return 'americas'
  if (m.lon > 45 || m.lat < 0) return 'asia'
  return 'europe'
}

interface Props {
  open: boolean
  onClose: () => void
  /** A record dropped on the map: it is selected and the map flies to its region. */
  focus?: Memory | null
  /** Threads to draw as arcs. */
  links?: [Memory, Memory][]
  caption?: string
}

const NO_LINKS: [Memory, Memory][] = []

/** The table's small map, sprung open to full size. */
const regionZh: Record<string, string> = { world: '世界', europe: '欧洲', americas: '美洲', asia: '亚洲与大洋洲' }

export default function MapPopout({ open, onClose, focus = null, links = NO_LINKS, caption }: Props) {
  const L = useLang()
  const [region, setRegion] = useState<RegionId>('world')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // open on the whole world, then fly to the dropped record's region
  useEffect(() => {
    if (!open) return
    setRegion('world')
    setSelectedId(focus?.id ?? null)
    const spansRegions = links.some(([a, b]) => regionFor(a) !== regionFor(b))
    if (!focus || spansRegions) return
    const t = window.setTimeout(() => setRegion(regionFor(focus)), 650)
    return () => window.clearTimeout(t)
  }, [open, focus, links])
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    pauseScroll()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      resumeScroll()
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[400] grid place-items-center bg-stage/80 p-3 backdrop-blur-sm md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={L.t('World map of the archive', '档案世界地图')}
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.25, rotate: 9, y: 220, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.3, rotate: -6, y: 200, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 17 }}
            className="relative w-full max-w-[1100px] rounded-[24px] border border-spark/40 bg-[#140601] p-3 md:p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap gap-2">
                {regions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegion(r.id)}
                    className={`rounded-full px-3 py-1 font-ui text-sm font-semibold transition-colors ${
                      region === r.id ? 'bg-spark text-charcoal' : 'bg-stage/60 text-fg hover:bg-stage'
                    }`}
                  >
                    {L.zh ? regionZh[r.id] : r.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={L.t('Close the map', '关闭地图')}
                autoFocus
                className="grid h-10 w-10 place-items-center rounded-full bg-accent text-mist transition-transform duration-200 hover:rotate-90"
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-hidden rounded-[10px] bg-stage">
              <WorldMap
                memories={memories}
                isActive={() => true}
                selectedId={selectedId}
                links={links}
                region={region}
                onSelect={(m) => {
                  onClose()
                  navigate(`/memory/${m.id}`)
                }}
              />
            </div>
            <p className="label mt-2 px-1 text-fg/80">{caption ?? L.t('Hover a mark for its plate, click it to open the record. Esc closes.', '把鼠标移到标记上查看图版，点击打开记录。按 Esc 关闭。')}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
