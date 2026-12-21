# The Graphic Memory Atlas / 平面记忆图集

20世纪全球平面设计坐标。An interactive world map of 28 works of 20th-century graphic design, set beside 18 documented historical events from the cities where the works were made. EN / 中文.

## Links

- Website (no VPN needed in mainland China): https://graphic-memory-atlas.pages.dev
- Website (mirror): https://memory-atlas.graphic-memory-atlas-2026.workers.dev
- Source code: https://github.com/haviecuti/memory-atlas-web

## Run it locally

Needs Node.js 20+ and pnpm.

```
pnpm install
pnpm dev        # http://localhost:5174
pnpm build      # static site in dist/
pnpm build:single   # ONE html file (dist-single/graphic-memory-atlas.html) that opens from disk, offline
```

## Deploy (Cloudflare)

```
pnpm build
pnpm dlx wrangler@4 deploy                                                    # Workers, from wrangler.jsonc
pnpm dlx wrangler@4 pages deploy dist --project-name graphic-memory-atlas --branch main   # Pages
```

## Stack

React 19 + TypeScript, Vite, Tailwind CSS v4, Framer Motion, d3-geo + world-atlas (2D map), three.js (3D globe), Lenis (smooth scroll), Lucide icons.

## Content

- `src/data/graphic/works.js`, `cities.js`, `themes.js`: the group's research brief (28 works, 10 cities, 7 themes), kept in the original Chinese.
- `src/data/graphic.ts`: turns the brief into archive records.
- `src/data/memories.ts`: 18 historical events. Summary, background and facts are documented history; each links to its Wikipedia article.
- `src/data/memoriesZh.ts`: Chinese titles and places for the events.
- `src/data/threads.ts`: what links two works (same designer, city, theme or period), read from the brief.
- `src/lib/i18n.tsx`: the EN / 中文 switch.

## Images

- `public/images/graphic/`: the group's images of the 28 works.
- `public/images/memories/`: photographs of the events, 960px copies of Wikimedia Commons files. Credit, licence and the Commons page are shown on each record.

## Structure

- `src/components/`: Hero, AtlasDive (3D globe), AtlasSection + WorldMap (map), TimeExplorer, PlateReel, ArchiveIndex, SiteChrome and smaller parts
- `src/pages/`: HomePage, MemoryPage (`/memory/:id`), NotFound
- `src/lib/`: types, map geometry, globe, i18n, smooth scroll
