# Memory Atlas — An Atlas of Human Memories

React + TypeScript + Tailwind CSS v4 + Framer Motion + Lucide. Map drawn with d3-geo (Natural Earth projection).

```
pnpm install
pnpm dev        # http://localhost:5174
pnpm build
```

## Content

- `src/data/memories.ts` — 18 historical memories. Summary, background and facts are documented (each links to its Wikipedia article). They are context for the works.
- `src/data/graphic.ts` — adapter that turns the group brief **The Graphic Memory Atlas / 平面记忆图集** (`src/data/graphic/works.js`, `cities.js`) into 28 archive records. Notes stay in the original Chinese.
- `src/data/threads.ts` — what joins two works on the desk, read from the brief (designer, city, dates, theme tags). To add an argued link (influence, a teacher, a quotation), write it in `groupThreads` with its source.
- `src/data/taxonomy.ts` — periods, categories, themes.

## Images

- Historical photographs load from Wikimedia Commons (credit, licence and file page on each record).
- Group images live in `public/images/graphic/`.
- To replace or add a photo: put the file in `public/images/` and set `src: '/images/name.jpg'`. Leave `src` out to show a placeholder plate.

## Structure

- `src/components/` — Hero, AtlasSection, WorldMap, MapDrawing, TimeExplorer, FeaturedMemories, ArchiveIndex, MemoryCard, ArchivalImage, Ornaments, SiteChrome
- `src/pages/` — HomePage, MemoryPage (`/memory/:id`), NotFound
- `src/lib/` — types, map geometry
