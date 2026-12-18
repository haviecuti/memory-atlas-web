/*
 * The atlas globe: a phosphor-lit earth that answers the four scroll panels.
 *   P 0–1  every record glows on the globe
 *   P 2    pillars rise over the ten cities, one storey per work
 *   P 3    threads (designer or theme, from the brief) arc between cities
 *   P 4    a time sweep lights the works in order, 1891 to 1996
 * P is the scroll position in viewports past the top of the panels, set from outside.
 */
import * as THREE from 'three'
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import type { Memory } from './types'
import { strongPartners } from '../data/threads'

const R = 1
const AMBER = '#ffb005'
const EMBER = '#ff8a3d'
const RED = '#fa3d1d'

const smooth = (x: number) => x * x * (3 - 2 * x)
const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b)
const ramp = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)))

export function toVec(lat: number, lon: number, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

/** Equirectangular phosphor map drawn with the same world data as the flat atlas. */
function earthTexture() {
  const W = 2048
  const H = 1024
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const projection = geoEquirectangular().fitSize([W, H], { type: 'Sphere' })
  const path = geoPath(projection, ctx)
  const topo = world as unknown as Topology<{ countries: GeometryCollection }>
  const land = feature(topo, topo.objects.countries)

  ctx.fillStyle = '#0c0807'
  ctx.fillRect(0, 0, W, H)
  ctx.beginPath()
  path(geoGraticule10())
  ctx.strokeStyle = 'rgba(255,138,61,0.10)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.beginPath()
  path(land)
  ctx.fillStyle = '#3a1d0a'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,176,5,0.75)'
  ctx.lineWidth = 1.6
  ctx.stroke()
  // fine scanlines baked into the glass
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** A great-circle arc lifted off the surface. */
function arcPoints(a: THREE.Vector3, b: THREE.Vector3, n = 64) {
  const angle = a.angleTo(b)
  const lift = 0.08 + angle * 0.22
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const v = new THREE.Vector3().copy(a).lerp(b, t).normalize()
    // slerp-ish: renormalise the chord, then lift
    v.multiplyScalar(R + Math.sin(Math.PI * t) * lift)
    pts.push(v)
  }
  return pts
}

interface Keyframe {
  p: number
  lon: number
  lat: number
  y: number
  scale: number
}

const KEYS: Keyframe[] = [
  { p: 0, lon: -35, lat: 22, y: 0, scale: 0.92 },
  { p: 1, lon: -20, lat: 28, y: 0, scale: 1 },
  { p: 2, lon: 6, lat: 42, y: 0, scale: 1.04 },
  { p: 3, lon: -38, lat: 34, y: 0, scale: 1 },
  { p: 3.35, lon: -60, lat: 24, y: 0, scale: 0.98 },
  { p: 4.3, lon: 125, lat: 22, y: 0, scale: 0.98 },
  { p: 4.8, lon: 150, lat: 18, y: 0.25, scale: 0.94 },
]

function sample(p: number) {
  if (p <= KEYS[0].p) return KEYS[0]
  for (let i = 1; i < KEYS.length; i++) {
    const a = KEYS[i - 1]
    const b = KEYS[i]
    if (p <= b.p) {
      const t = smooth((p - a.p) / (b.p - a.p))
      return { p, lon: a.lon + (b.lon - a.lon) * t, lat: a.lat + (b.lat - a.lat) * t, y: a.y + (b.y - a.y) * t, scale: a.scale + (b.scale - a.scale) * t }
    }
  }
  return KEYS[KEYS.length - 1]
}


/** City-to-city threads: pairs of works in different cities sharing a designer or a theme of the brief. */
export function cityPairs(works: Memory[]) {
  const seen = new Set<string>()
  const pairs: [Memory, Memory][] = []
  for (const w of works) {
    for (const o of strongPartners(w, works)) {
      if (o.place === w.place) continue
      const key = [w.place, o.place].sort().join('|')
      if (seen.has(key)) continue
      seen.add(key)
      pairs.push([w, o])
    }
  }
  return pairs
}

/** First and last year of a set of works. */
export function yearSpan(works: Memory[]) {
  return [Math.min(...works.map((w) => w.year)), Math.max(...works.map((w) => w.yearEnd ?? w.year))] as const
}

export class AtlasGlobe {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  private tilt = new THREE.Group()
  private spin = new THREE.Group()
  private markers: { mesh: THREE.Mesh; memory: Memory }[] = []
  private pillars: { mesh: THREE.Mesh; normal: THREE.Vector3; h: number }[] = []
  private arcs: { line: THREE.Line; count: number; delay: number }[] = []
  private target = 0
  private state = { lon: KEYS[0].lon, lat: KEYS[0].lat, y: 0, scale: KEYS[0].scale, pillars: 0, arcs: 0, sweep: 0, p: 0 }
  private raf = 0
  private last = performance.now()
  private running = false
  private reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private lastYear = 0
  private from = 0
  private to = 0
  onYear?: (year: number | null) => void

  constructor(private canvas: HTMLCanvasElement, memories: Memory[]) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05

    this.camera.position.set(0, 0.25, 4.4)
    this.camera.lookAt(0, 0, 0)
    this.scene.add(this.tilt)
    this.tilt.add(this.spin)

    // lights: warm key, ember rim
    const key = new THREE.DirectionalLight('#ffe1c4', 1.6)
    key.position.set(-2, 2.4, 3)
    const rim = new THREE.DirectionalLight(EMBER, 2.4)
    rim.position.set(2.6, 1, -2)
    this.scene.add(key, rim, new THREE.AmbientLight('#6b3a20', 0.8))

    // earth
    const tex = earthTexture()
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(R, 96, 64),
      new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.85, metalness: 0 }),
    )
    this.spin.add(earth)

    // atmosphere: a soft ember fresnel shell
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.12, 64, 48),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: { c: { value: new THREE.Color(EMBER) } },
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i * 0.7; }',
      }),
    )
    this.tilt.add(atmo)

    // markers
    const dot = new THREE.SphereGeometry(1, 12, 10)
    for (const m of memories) {
      const graphic = m.collection === 'graphic'
      const mesh = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: graphic ? AMBER : RED, transparent: true, toneMapped: false }))
      mesh.position.copy(toVec(m.lat, m.lon, R * 1.004))
      mesh.scale.setScalar(graphic ? 0.016 : 0.012)
      this.spin.add(mesh)
      this.markers.push({ mesh, memory: m })
    }

    // pillars: one per city of the brief, a storey per work
    const works = memories.filter((m) => m.collection === 'graphic')
    const cities = new Map<string, Memory[]>()
    works.forEach((w) => cities.set(w.place, [...(cities.get(w.place) ?? []), w]))
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true)
    for (const group of cities.values()) {
      const normal = toVec(group[0].lat, group[0].lon).normalize()
      const mesh = new THREE.Mesh(
        cyl,
        new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.85, toneMapped: false, side: THREE.DoubleSide }),
      )
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal)
      mesh.visible = false
      this.spin.add(mesh)
      this.pillars.push({ mesh, normal, h: 0.09 * group.length })
    }

    // arcs: one per pair of cities joined by a designer or theme thread
    cityPairs(works).forEach(([w, o], k) => {
      const pts = arcPoints(toVec(w.lat, w.lon), toVec(o.lat, o.lon))
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      geo.setDrawRange(0, 0)
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.85, toneMapped: false }))
      this.spin.add(line)
      this.arcs.push({ line, count: pts.length, delay: (k % 12) * 0.05 })
    })
    ;[this.from, this.to] = yearSpan(works)
    this.state.sweep = this.from

    this.resize()
  }

  setProgress(p: number) {
    this.target = p
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // keep the globe inside narrow canvases
    this.camera.position.z = w / h < 0.85 ? 6.4 : w / h > 1.6 ? 4.6 : 5.4
    this.camera.updateProjectionMatrix()
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    const frame = (now: number) => {
      this.tick(now)
      if (this.running) this.raf = requestAnimationFrame(frame)
    }
    this.raf = requestAnimationFrame(frame)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  private tick(now: number) {
    const dt = Math.min(now - this.last, 64)
    this.last = now
    const k = 1 - (1 - 0.085) ** (dt / 16.7)
    const s = this.state
    s.p += (this.target - s.p) * k
    const key = sample(s.p)
    s.lon += (key.lon - s.lon) * k
    s.lat += (key.lat - s.lat) * k
    s.y += (key.y - s.y) * k
    s.scale += (key.scale - s.scale) * k
    const pillarsTarget = ramp(s.p, 1.45, 2.1) * (1 - ramp(s.p, 2.6, 3.1))
    const arcsTarget = ramp(s.p, 2.35, 3.0)
    s.pillars += (pillarsTarget - s.pillars) * k * 1.3
    s.arcs += (arcsTarget - s.arcs) * k * 1.3
    s.sweep = this.from + (this.to - this.from) * ramp(s.p, 3.35, 4.3)

    const t = now / 1000
    const float = this.reduce ? 0 : 1
    // a slow drift so the globe never looks frozen
    const drift = this.reduce ? 0 : Math.sin(t * 0.25) * 4
    this.spin.rotation.y = (-(s.lon + 90 + drift) * Math.PI) / 180
    this.tilt.rotation.x = (s.lat * Math.PI) / 180 * 0.85
    this.tilt.rotation.z = 0.012 * Math.sin(0.9 * t) * float
    this.tilt.position.y = s.y + 0.012 * Math.sin(1.4 * t) * float
    this.tilt.scale.setScalar(s.scale)

    // markers: during the time sweep, works light up in order
    const sweeping = s.p > 3.3
    for (const { mesh, memory } of this.markers) {
      const mat = mesh.material as THREE.MeshBasicMaterial
      const graphic = memory.collection === 'graphic'
      if (sweeping && graphic) {
        const on = memory.year <= s.sweep
        const fresh = on && s.sweep - memory.year < 6
        mat.opacity = on ? 1 : 0.18
        mesh.scale.setScalar(fresh ? 0.03 : 0.016)
      } else {
        mat.opacity = graphic ? 1 : sweeping ? 0.25 : 0.8
        mesh.scale.setScalar(graphic ? 0.016 : 0.012)
      }
    }

    for (const pl of this.pillars) {
      const h = pl.h * s.pillars
      pl.mesh.visible = h > 0.002
      pl.mesh.scale.set(0.018, Math.max(h, 0.0001), 0.018)
      pl.mesh.position.copy(pl.normal).multiplyScalar(R + h / 2)
    }

    for (const a of this.arcs) {
      const f = clamp((s.arcs - a.delay) / (1 - 0.55))
      a.line.geometry.setDrawRange(0, Math.floor(a.count * f) + (f > 0 ? 1 : 0))
      ;(a.line.material as THREE.LineBasicMaterial).opacity = 0.85 * (1 - ramp(s.p, 3.4, 3.9) * 0.75)
    }

    const year = sweeping && s.p < 4.5 ? Math.round(s.sweep) : null
    if (year !== this.lastYear) {
      this.lastYear = year ?? 0
      this.onYear?.(year)
    }

    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.stop()
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      mesh.geometry?.dispose()
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else mat?.dispose()
    })
    this.renderer.dispose()
  }
}
