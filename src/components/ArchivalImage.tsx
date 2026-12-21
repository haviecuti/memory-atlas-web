import { useState } from 'react'
import type { ArchivalImage as Img } from '../lib/types'
import { asset } from '../lib/asset'

interface Props {
  image: Img
  index?: string
  className?: string
  /** Load immediately (hero images); otherwise lazy. */
  eager?: boolean
  fit?: 'cover' | 'contain'
}

/**
 * A photograph with the archive's faded treatment.
 * If there is no src, or the file fails to load, it shows a labelled placeholder plate
 * so the layout never breaks and the slot is easy to spot and replace.
 */
/** Works of graphic design keep their true colour; only historical photographs get the monochrome plate. */
const isWork = (src?: string) => !!src?.startsWith('/images/graphic/')

export default function ArchivalImage({ image, index, className = '', eager, fit = 'cover' }: Props) {
  const [failed, setFailed] = useState(false)

  if (!image.src || failed) {
    return (
      <div
        role="img"
        aria-label={image.alt}
        className={`relative flex items-center justify-center overflow-hidden bg-raised ${className}`}
      >
        <svg className="absolute inset-0 h-full w-full opacity-40" aria-hidden="true">
          <defs>
            <pattern id="plate-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="#4b4e5d" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#plate-hatch)" />
        </svg>
        <div className="relative m-4 border border-muted/50 bg-stage/80 px-4 py-3 text-center">
          {index && <p className="label text-sky">{index}</p>}
          <p className="mt-1 font-display text-lg italic text-muted">{failed ? 'Image could not be loaded' : 'Plate awaiting image'}</p>
        </div>
      </div>
    )
  }

  return (
    <img
      src={asset(image.src)}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${isWork(image.src) ? '' : 'plate'} block bg-raised ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
    />
  )
}
