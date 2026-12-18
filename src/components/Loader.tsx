import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import Decode from './Decode'
import { pauseScroll, resumeScroll } from '../lib/smooth'

const SEGMENTS = 25
const KEY = 'memory-atlas-booted'

/** Boot screen, once per visit: a counter, 25 slanted segments and a decoding line. */
export default function Loader() {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [show, setShow] = useState(() => typeof window !== 'undefined' && !sessionStorage.getItem(KEY))
  const [pct, setPct] = useState(0)
  const [lit, setLit] = useState(0)
  const [shrink, setShrink] = useState(false)
  const { t } = useLang()

  useEffect(() => {
    if (!show) return
    sessionStorage.setItem(KEY, '1')
    pauseScroll()
    document.documentElement.style.overflow = 'hidden'
    if (reduce) {
      const t = window.setTimeout(() => setShow(false), 200)
      return () => window.clearTimeout(t)
    }
    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      setPct(Math.round(Math.min(Math.max((t - 0.3) / 2.2, 0), 1) * 100))
      setLit(Math.min(SEGMENTS, Math.max(0, Math.floor((t - 0.6) / 0.075) + 1)))
      if (t < 2.6) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const a = window.setTimeout(() => setShrink(true), 2600)
    const b = window.setTimeout(() => setShow(false), 3000)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [show, reduce])

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = ''
        window.scrollTo(0, 0)
        resumeScroll()
      }}
    >
      {show && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[500] grid place-items-center bg-stage"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.45, 0, 0.55, 1] }}
          aria-live="polite"
          aria-label={t('Loading the atlas', '正在加载')}
        >
          <motion.div
            className="label w-[min(420px,78vw)] text-fg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: shrink ? 0.5 : 1 }}
            transition={{ opacity: { duration: 0.5 }, scale: { duration: 1.4, ease: [0.7, 0, 0.84, 0] } }}
          >
            <div className="mb-3 flex items-baseline justify-between">
              <span className="font-display text-2xl text-mist">{t('Memory Atlas', '平面记忆图集')}</span>
              <span className="font-bold text-spark tabular-nums">{pct}%</span>
            </div>
            <div className="grid h-3 grid-cols-[repeat(25,1fr)] gap-[3px]">
              {Array.from({ length: SEGMENTS }, (_, i) => (
                <span key={i} className="block -skew-x-[18deg] bg-spark" style={{ opacity: i < lit ? 1 : 0 }} />
              ))}
            </div>
            <Decode text={t('Booting the atlas ...', '正在启动图集 ...')} className="mt-3 block text-muted" trigger="mount" delay={1.6} stagger={0.03} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
