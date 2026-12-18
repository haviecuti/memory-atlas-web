import { useState } from 'react'
import type { PeriodId } from '../lib/types'
import Hero from '../components/Hero'
import AtlasSection from '../components/AtlasSection'
import TimeExplorer from '../components/TimeExplorer'
import AtlasDive from '../components/AtlasDive'
import PlateReel from '../components/PlateReel'
import ArchiveIndex from '../components/ArchiveIndex'

export default function HomePage() {
  // Shared between the map and the timeline, so choosing a period updates both.
  const [period, setPeriod] = useState<PeriodId | null>(null)

  return (
    <>
      <Hero />
      <AtlasDive />
      <AtlasSection period={period} onPeriod={setPeriod} />
      <TimeExplorer period={period} onPeriod={setPeriod} />
      <PlateReel />
      <ArchiveIndex />
    </>
  )
}
