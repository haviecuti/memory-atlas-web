import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus } from 'lucide-react'
import type { Memory } from '../lib/types'
import { memories } from '../data/memories'
import ArchivalImage from './ArchivalImage'
import { SectionHeading } from './Ornaments'

const featured = memories.filter((m) => m.featured && m.collection === 'graphic')

function FeatureCard({ memory, large }: { memory: Memory; large?: boolean }) {
  const [open, setOpen] = useState(false)
  const panelId = `story-${memory.id}`
  return (
    <article className={`flex flex-col ${large ? 'md:col-span-2 md:row-span-2' : ''}`}>
      <Link to={`/memory/${memory.id}`} className="group block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <ArchivalImage
          image={memory.images[0]}
          index={memory.index}
          className={`w-full transition-transform duration-700 group-hover:scale-[1.03] ${large ? 'aspect-[4/3]' : 'aspect-[3/2]'}`}
        />
      </Link>
      <div className="mt-4 flex items-baseline justify-between border-b border-muted/40 pb-2">
        <span className="label text-sky">{memory.index}</span>
        <span className="label text-muted">
          {memory.place} · {memory.year}
        </span>
      </div>
      <h3 className={`display mt-3 ${large ? 'text-5xl' : 'text-3xl'}`}>{memory.title}</h3>
      <p className="mt-3 text-muted" lang={memory.lang}>
        {memory.summary}
      </p>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="label mt-4 flex items-center gap-2 self-start text-fg transition-colors hover:text-sky"
      >
        {open ? <Minus size={14} /> : <Plus size={14} />} Explore story
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-4 border-l border-accent/60 pl-4"
          >
            {memory.collection === 'graphic' ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                {memory.facts.map((f) => (
                  <div key={f.label} className="contents">
                    <dt className="label text-muted">{f.label}</dt>
                    <dd lang={f.label === 'Original title' ? 'zh' : undefined}>{f.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              memory.background.slice(0, 1).map((p) => (
                <p key={p} lang={memory.lang}>
                  {p}
                </p>
              ))
            )}
            <Link to={`/memory/${memory.id}`} className="label link-fg mt-4 inline-flex items-center gap-2 text-sky">
              Read the full record <ArrowRight size={13} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}

export default function FeaturedMemories() {
  return (
    <section id="featured" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10">
      <SectionHeading number="III." kicker="Featured works" title="From the reading room">
        <p>Six works from the group’s brief, laid out like the plates of an exhibition catalogue.</p>
      </SectionHeading>
      <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-4">
        {featured.map((m, i) => (
          <FeatureCard key={m.id} memory={m} large={i === 0} />
        ))}
      </div>
    </section>
  )
}
