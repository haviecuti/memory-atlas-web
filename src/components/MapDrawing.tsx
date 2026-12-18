import { geoPath } from 'd3-geo'
import { MAP_H, MAP_W, mapPaths, projection } from '../lib/geo'

const sphere = geoPath(projection)({ type: 'Sphere' }) ?? ''

/** The engraved base map: sea, coastal ripples, land, borders and graticule. Shared by hero and atlas. */
export default function MapDrawing({ ripples = true }: { ripples?: boolean }) {
  return (
    <g>
      <rect width={MAP_W} height={MAP_H} fill="transparent" />
      <path d={sphere} className="map-ocean" />
      <path d={mapPaths.graticule} className="map-graticule" />
      {ripples && (
        <g aria-hidden="true">
          <path d={mapPaths.land} className="map-ripple" strokeWidth={16} strokeOpacity={0.05} />
          <path d={mapPaths.land} className="map-ripple" strokeWidth={10} strokeOpacity={0.07} />
          <path d={mapPaths.land} className="map-ripple" strokeWidth={5} strokeOpacity={0.1} />
        </g>
      )}
      <path d={mapPaths.land} className="map-land" />
      <path d={mapPaths.borders} className="map-borders" />
      <path d={sphere} className="map-sphere" />
    </g>
  )
}
