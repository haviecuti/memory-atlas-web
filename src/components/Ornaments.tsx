import BouncyText from './BouncyText'
import type { ReactNode } from 'react'

/** Small cartographic and archival ornaments. Decorative only. */

export function CompassRose({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="0.8">
        <circle cx="50" cy="50" r="30" />
        <circle cx="50" cy="50" r="26" strokeDasharray="1 2" />
      </g>
      <g fill="currentColor">
        <path d="M50 8 L54 50 L50 46 L46 50 Z" />
        <path d="M50 92 L46 50 L50 54 L54 50 Z" opacity="0.45" />
        <path d="M8 50 L50 46 L46 50 L50 54 Z" opacity="0.45" />
        <path d="M92 50 L50 54 L54 50 L50 46 Z" opacity="0.45" />
      </g>
      <text x="50" y="6" textAnchor="middle" fontSize="7" fill="currentColor" fontFamily="var(--font-display)">N</text>
    </svg>
  )
}

export function Stamp({ text, className = '' }: { text: string; className?: string }) {
  const id = `stamp-${text.replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="56" strokeWidth="1.4" />
        <circle cx="60" cy="60" r="34" strokeWidth="0.8" />
      </g>
      <text fontSize="8.6" letterSpacing="2" fill="currentColor" fontFamily="var(--font-label)">
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
      <text x="60" y="66" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="var(--font-display)" fontStyle="italic">
        MA
      </text>
    </svg>
  )
}

export function SectionHeading({ number, kicker, title, children }: { number: string; kicker: string; title: string; children?: ReactNode }) {
  return (
    <header className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end">
      <div>
        <p className="font-ui text-[15px] text-spark" data-number={number}>
          {kicker}
        </p>
        <h2 className="display mt-2 text-5xl md:text-6xl">
          <BouncyText text={title} />
        </h2>
      </div>
      {children && <div className="max-w-md font-ui text-[16px] text-fg/70 md:justify-self-end">{children}</div>}
    </header>
  )
}
