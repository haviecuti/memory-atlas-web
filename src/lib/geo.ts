import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature, merge, mesh } from 'topojson-client'
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'

export const MAP_W = 1200
export const MAP_H = 620

const topo = world as unknown as Topology<{ countries: GeometryCollection }>
const ANTARCTICA = '010'
const kept = topo.objects.countries.geometries.filter((g) => g.id !== ANTARCTICA) as (Polygon | MultiPolygon)[]
const land = merge(topo, kept)
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b)

export const projection = geoNaturalEarth1().fitExtent(
  [
    [12, 12],
    [MAP_W - 12, MAP_H - 12],
  ],
  feature(topo, { type: 'GeometryCollection', geometries: kept }),
)

const path = geoPath(projection)

/** Pre-computed SVG paths, shared by every map on the site. */
export const mapPaths = {
  land: path(land) ?? '',
  borders: path(borders) ?? '',
  graticule: path(geoGraticule10()) ?? '',
}

export const project = (lon: number, lat: number): [number, number] => projection([lon, lat]) ?? [0, 0]

export type RegionId = 'world' | 'europe' | 'americas' | 'asia'

const regionBoxes: Record<RegionId, [number, number, number, number] | null> = {
  world: null,
  europe: [-12, 36, 30, 58],
  americas: [-128, -36, -34, 52],
  asia: [60, -38, 156, 45],
}

export interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

/** The SVG viewBox that frames a region, kept at the map's aspect ratio. */
export function regionViewBox(id: RegionId): ViewBox {
  const box = regionBoxes[id]
  if (!box) return { x: 0, y: 0, w: MAP_W, h: MAP_H }
  const [w0, s0, e0, n0] = box
  const corners = [project(w0, n0), project(e0, n0), project(w0, s0), project(e0, s0)]
  const xs = corners.map((c) => c[0])
  const ys = corners.map((c) => c[1])
  let x = Math.min(...xs)
  let y = Math.min(...ys)
  let w = Math.max(...xs) - x
  let h = Math.max(...ys) - y
  const ratio = MAP_W / MAP_H
  if (w / h > ratio) {
    const nh = w / ratio
    y -= (nh - h) / 2
    h = nh
  } else {
    const nw = h * ratio
    x -= (nw - w) / 2
    w = nw
  }
  return { x, y, w, h }
}

/** Which zoomable region a point falls in; null for places outside the three regions. */
export function regionOf(lon: number, lat: number): Exclude<RegionId, 'world'> | null {
  if (lon < -30) return 'americas'
  if (lon < 45 && lat >= 34) return 'europe'
  if (lon >= 45) return 'asia'
  return null
}

/** Where each region's label sits on the world view. */
export const regionLabels: { id: Exclude<RegionId, 'world'>; label: string; lon: number; lat: number }[] = [
  { id: 'americas', label: 'Americas', lon: -98, lat: 8 },
  { id: 'europe', label: 'Europe', lon: 12, lat: 64 },
  { id: 'asia', label: 'Asia & Oceania', lon: 112, lat: 14 },
]
