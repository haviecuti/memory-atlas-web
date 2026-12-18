import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { SiteFooter, SiteHeader } from './components/SiteChrome'
import HomePage from './pages/HomePage'
import MemoryPage from './pages/MemoryPage'
import NotFound from './pages/NotFound'
import Loader from './components/Loader'
import CursorBubble from './components/CursorBubble'
import { scrollToTarget, startSmoothScroll } from './lib/smooth'

/** Scroll to the hash target after navigation, or to the top for a new page. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // wait for the page transition to mount the section
      const t = window.setTimeout(() => {
        const el = document.getElementById(hash.slice(1))
        if (el) scrollToTarget(el)
      }, 80)
      return () => window.clearTimeout(t)
    }
    scrollToTarget(0, true)
  }, [pathname, hash])
}

export default function App() {
  const location = useLocation()
  useEffect(() => {
    startSmoothScroll()
  }, [])
  useScrollOnNavigate()

  return (
    <div id="top">
      <a href="#main" className="label sr-only z-50 bg-fg p-3 text-stage focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Loader />
      <CursorBubble />
      <SiteHeader />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/memory/:id" element={<MemoryPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <SiteFooter />
    </div>
  )
}
