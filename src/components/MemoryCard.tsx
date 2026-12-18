import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import type { Memory } from '../lib/types'
import ArchivalImage from './ArchivalImage'

/** Compact archive card: plate, index, title, place and year. Links to the record. */
export default function MemoryCard({ memory, className = '' }: { memory: Memory; className?: string }) {
  const L = useLang()
  return (
    <Link
      to={`/memory/${memory.id}`}
      className={`paper-card group block border border-muted/25 p-3 transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      <div className="overflow-hidden">
        <ArchivalImage
          image={memory.images[0]}
          index={memory.index}
          className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <p className="label mt-3 flex justify-between text-sky">
        <span>{memory.index}</span>
        <span>{memory.year}</span>
      </p>
      <p className="mt-1 font-display text-xl leading-tight group-hover:text-sky">{L.title(memory)}</p>
      <p className="text-sm text-muted">
        {L.place(memory)}, {L.country(memory)}
      </p>
    </Link>
  )
}
