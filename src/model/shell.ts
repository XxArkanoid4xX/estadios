import * as T from 'three'
import { Batch, label } from './geometry'
import { at, type Point, side } from './layout'
import { hash, sectorIds, type Sector } from '../data/inventory'
import { entrances, shellRadius } from '../navigation/entrances'
import { fixturePositions } from './floodlights'

function frame(id: Sector, t: number, inset: number, height: number): Point {
  return at(id, t, shellRadius(id, t) - inset, height)
}
function mix(a: Point, b: Point, v: number): Point {
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]
}
const steel = '#bbc9d6'
export function shell() {
  const solid = new Batch(),
    lamps = new Batch(),
    trim = new Batch(),
    group = new T.Group()
  const bays: { part: ReturnType<Batch['mesh']>; dir: T.Vector3 }[] = []
  const glass = ['#0d2f73', '#1556a9', '#167eca', '#39bcf2', '#0b2651', '#3062b4', '#abc0d6']
  for (const id of sectorIds) {
    const count = side(id) ? 15 : 12
    for (let i = 0; i < count; i++) {
      const t = i / count,
        u = (i + 1) / count,
        roof = new Batch()
      const a = (d: number, h: number) => frame(id, t, d, h)
      const b = (d: number, h: number) => frame(id, u, d, h)
      const open = i === entrances[id].portalBay
      // Concrete superstructure, concourse and perimeter skin
      solid.quad(a(0, -0.5), b(0, -0.5), b(0, -1.3), a(0, -1.3), '#1a304b')
      solid.quad(a(0, -0.5), b(0, -0.5), b(12, -0.5), a(12, -0.5), '#424f66')
      solid.quad(a(-0.6, -0.5), b(-0.6, -0.5), b(-0.6, -1.8), a(-0.6, -1.8), '#162943')
      solid.beam(a(0, -0.35), b(0, -0.35), 0.16, '#90a5bc')
      if (!open) {
        solid.quad(a(6, 0), b(6, 0), b(6, 12), a(6, 12), '#142237')
        solid.quad(a(2, 8.5), b(2, 8.5), b(8, 8.5), a(8, 8.5), '#26374b')
        solid.beam(a(1, 4), b(1, 4), 0.32, '#91a4b7')
        solid.beam(a(1, 7.6), b(1, 7.6), 0.26, '#4c5e73')
        for (let j = 1; j < 6; j++) {
          const x = j / 6
          solid.beam(mix(a(4, 0), b(4, 0), x), mix(a(4, 8.5), b(4, 8.5), x), 0.12, '#7891a7')
        }
        if (i % 3 === 1) {
          solid.quad(a(3, 1.3), b(3, 1.3), b(3, 3.9), a(3, 3.9), '#3068a4')
          solid.beam(a(3, 3.8), b(3, 3.8), 0.1, '#dfe8e9')
        }
        solid.beam(a(1, 9), b(1, 9), 0.74, '#adb4ba')
        if (i % 3 === 1) {
          for (let k = 0; k < 12; k++)
            solid.beam(
              mix(a(-6 + k * 0.56, k * 0.19 - 0.44), b(-6 + k * 0.56, k * 0.19 - 0.44), 0.18),
              mix(a(-6 + k * 0.56, k * 0.19 - 0.44), b(-6 + k * 0.56, k * 0.19 - 0.44), 0.82),
              0.26,
              '#c4ced6',
            )
        }
        for (let k = 0; k < 3; k++) {
          const y = 9.6 + k * 2.42
          for (let j = 0; j < 8; j++) {
            const f = j / 8,
              g = f + 0.119,
              c = glass[Math.floor(hash(i * 34 + k * 8 + j) * glass.length)]
            const pt = (v: number, h: number) => mix(a(-(h - 10) * 0.13, h), b(-(h - 10) * 0.13, h), v)
            solid.quad(pt(f, y), pt(g, y), pt(g, y + 2.35), pt(f, y + 2.35), c)
            solid.beam(pt(g, y), pt(g, y + 2.42), 0.061, steel)
          }
          solid.beam(a(-k * 0.32, y), b(-k * 0.32, y), 0.098, steel)
        }
        solid.beam(a(-0.93, 16.9), b(-0.93, 16.9), 0.21, steel)
        trim.beam(a(0.04, 9.55), b(0.04, 9.55), 0.105, '#75dbff')
      }
      solid.beam(a(2, -0.65), a(2, 16), 1.05, '#b7bbbd')
      if (!open) solid.beam(a(2, 5), a(8, 10), 0.68, '#86919b')
      // Twin chords with triangular bracing and peaked membrane panels
      const depth = side(id) ? 25 : 19
      const edge = (v: number, d: number) => {
        const y = 20.4 + 3.25 * d + 0.7 * Math.sin(Math.PI * d)
        const point = mix(a(depth * d, y), b(depth * d, y), v)
        point[1] -= (1 - Math.abs(2 * v - 1)) * (2.35 - 1.45 * d)
        return point
      }
      for (let j = 0; j < 6; j++)
        for (let k = 0; k < 5; k++) {
          const v = j / 6,
            w = (j + 1) / 6,
            d = k / 5,
            e = (k + 1) / 5
          roof.quad(edge(v, d), edge(w, d), edge(w, e), edge(v, e), j < 3 ? '#cdd6e1' : '#f6f6f4')
          if (j === 3) roof.beam(edge(v, d), edge(v, e), 0.056, '#9faebc')
          if (k === 0) roof.beam(edge(v, d), edge(w, d), 0.11, steel)
          if (k === 4) roof.beam(edge(v, e), edge(w, e), 0.092, steel)
        }
      const lower = (d: number) => a(depth * d, 17 + d * 6.05)
      roof.beam(a(depth - 1, 22.85), b(depth - 1, 22.85), 0.18, '#45566a')
      for (let n = 0; n < 9; n++) {
        const m = (n + 0.5) / 9
        roof.beam(
          mix(a(depth, 23.9), b(depth, 23.9), m),
          mix(a(depth, 24.34), b(depth, 24.34), m),
          0.18,
          '#c9d5db',
        )
      }
      roof.beam(a(2, 16), a(2, 20.4), 0.36, steel)
      roof.beam(lower(0), lower(1), 0.18, steel)
      for (let j = 0; j < 8; j++) {
        const d = j / 8,
          e = d + 0.125
        roof.beam(edge(0, d), edge(0, e), 0.135, '#a5b5c7')
        roof.beam(lower(d), edge(0, (e + d) * 0.5), 0.09, steel)
        roof.beam(edge(0, (e + d) * 0.5), lower(e), 0.09, steel)
      }
      roof.beam(a(depth, 23.05), b(depth, 23.05), 0.13, steel)
      roof.beam(a(depth, 23.8), b(depth, 23.8), 0.11, steel)
      for (let j = 0; j < 8; j++) {
        roof.beam(
          mix(a(depth, 23.1), b(depth, 23.1), j / 8),
          mix(a(depth, 23.8), b(depth, 23.8), (j + 0.5) / 8),
          0.06,
          steel,
        )
        roof.beam(
          mix(a(depth, 23.8), b(depth, 23.8), (j + 0.5) / 8),
          mix(a(depth, 23.1), b(depth, 23.1), (j + 1) / 8),
          0.06,
          steel,
        )
      }
      const part = roof.mesh()
      part.castShadow = true
      group.add(part)
      const pos = frame(id, (i + 0.5) / count, 0, 0)
      bays.push({ part, dir: new T.Vector3(...pos).normalize() })
    }
  }
  for (const [X, , Z] of fixturePositions) {
    const yaw = Math.atan2(X, Z)
    solid.beam([X, 0, Z], [X, 39, Z], 0.63, '#ced6df', 8)
    solid.box([X, 40, Z], 9.9, 4.9, 0.68, '#344a67', yaw)
    for (let j = -4; j <= 4; j++)
      for (let k = 0; k < 4; k++) {
        const dx = j * 1.07
        lamps.box(
          [
            X + dx * Math.cos(yaw) - 0.45 * Math.sin(yaw),
            38.3 + k * 1.12,
            Z - dx * Math.sin(yaw) - 0.45 * Math.cos(yaw),
          ],
          0.84,
          0.86,
          0.22,
          '#f9ffff',
          yaw,
        )
      }
  }
  solid.box([0, 12, 105], 15, 6, 1, '#15203b')
  group.add(label('0     :     0', 13, 4.6, [0, 12, 104.46], Math.PI, '#132d4e'))
  const structure = solid.mesh()
  structure.castShadow = true
  structure.receiveShadow = true
  const lenses = lamps.mesh(false)
  group.add(structure, lenses, trim.mesh(false))
  return { group, bays, structure, lenses }
}
