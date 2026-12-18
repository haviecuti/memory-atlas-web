import { motion, useReducedMotion } from 'framer-motion'

/**
 * Text whose letters hop on hover and can be dragged out of line;
 * released, each letter springs back home. Screen readers get the plain text.
 */
export default function BouncyText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  if (reduce) return <span className={className}>{text}</span>

  const words = text.split(' ')
  let n = 0
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((word, w) => (
        <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...word].map((ch) => {
            const k = n++
            const tilt = ((k * 37) % 21) - 10 // a stable, varied tilt per letter
            return (
              <motion.span
                key={k}
                className="inline-block cursor-grab touch-none select-none active:cursor-grabbing"
                initial={{ y: '0.6em', opacity: 0, rotate: tilt * 2 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ delay: delay + k * 0.035, type: 'spring', stiffness: 380, damping: 14 }}
                whileHover={{ y: '-0.22em', rotate: tilt, scale: 1.08, transition: { type: 'spring', stiffness: 500, damping: 9 } }}
                whileTap={{ scale: 1.15 }}
                drag
                dragSnapToOrigin
                dragElastic={0.6}
                dragTransition={{ bounceStiffness: 420, bounceDamping: 11 }}
                whileDrag={{ scale: 1.25, rotate: tilt * 1.5, zIndex: 20 }}
              >
                {ch}
              </motion.span>
            )
          })}
          {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  )
}
