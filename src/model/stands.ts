import * as T from 'three'
import { sectors, type Sector } from '../data/inventory'
import {
  aisleHalf,
  at,
  floor,
  inner,
  step,
  rise,
  portalOffset,
  portalHalf,
  rowWidth,
  location,
} from './layout'
import { Batch, label } from './geometry'
import { portalHalfWidth, portalT } from '../navigation/entrances'

export function stand(id: Sector) {
  const { rows, blocks } = sectors[id],
    batch = new Batch(),
    rails = new Batch(),
    group = new T.Group()
  const count = blocks * 6,
    mid = rows / 2
  function band(t: number, u: number, r: number, y: number, r2: number, y2: number, c: string) {
    batch.quad(at(id, t, r, y), at(id, u, r, y), at(id, u, r2, y2), at(id, t, r2, y2), c)
  }
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count
    band(t, u, inner, 0, inner, 1.55, '#bcc4cf')
    band(t, u, inner - 0.4, 1.55, inner, 1.55, '#eeeeed')
    for (let k = 0; k < rows; k++) {
      const r = inner + step * k,
        y = floor(k + 1)
      band(t, u, r, y, r + step, y, '#778398')
      band(t, u, r + step, y, r + step, y + rise, '#596a80')
    }
    const r = inner + step * rows,
      y = floor(rows + 1)
    const support = id === 'pacifico' ? r - 3.6 : r + 1.6
    const supportHeight = Math.min(y, floor(1 + Math.floor((support - inner) / step)))
    band(t, u, r, y, r + 1.6, y, '#64768c')
    const opening = portalT(id)
    const wallSpans = [
      [t, Math.min(u, opening - portalHalfWidth)],
      [Math.max(t, opening + portalHalfWidth), u],
    ]
    for (const [a, b] of wallSpans)
      if (b > a) {
        band(a, b, support, supportHeight, support, 0, '#364050')
        band(a, b, r + 1.35, y, r + 1.35, y + 1.2, '#183765')
      }
    for (const h of [1.86, 2.32])
      rails.beam(at(id, t, inner - 0.18, h), at(id, u, inner - 0.18, h), 0.037, '#8796a1')
    rails.beam(at(id, t, inner - 0.18, 1.4), at(id, t, inner - 0.18, 2.32), 0.042, '#b0c0d2')
    if (i === 0 || i === count - 1) {
      const f = i === 0 ? 0 : 1
      batch.quad(
        at(id, f, inner, 0),
        at(id, f, inner, 1.55),
        at(id, f, r + 1.6, y),
        at(id, f, r + 1.6, 0),
        '#667687',
      )
    }
  }
  for (let b = 0; b <= blocks; b++) {
    const t = b / blocks,
      half = aisleHalf / blocks
    for (let k = 0; k < rows * 2; k++) {
      const r = inner + k * 0.5 * step,
        h = floor(k * 0.5 + 1) + 0.025
      band(t - half, t + half, r, h, r + step * 0.5, h, '#f6c242')
      band(t - half, t + half, r + step * 0.5, h, r + step * 0.5, h + rise * 0.5, '#db9a29')
    }
    if ((b % 2 || id === 'andes') && b < blocks) {
      const f = t + portalOffset / blocks,
        r = inner + step * (mid - 1),
        y = floor(mid)
      const { angle } = location(id, f, r, y)
      const w = (2 * portalHalf * rowWidth(id, r + 1.45)) / blocks
      batch.box(at(id, f, r + 1.45, y + 0.79), w, 1.63, 3, '#0b1829', angle)
      batch.box(at(id, f, r + 1.45, y + 1.65), w + 0.13, 0.14, 3.1, '#1a417f', angle)
      for (const dir of [-1, 1]) {
        const a = f + (dir * portalHalf) / blocks
        batch.beam(at(id, a, r, y + 1.72), at(id, a, r + 3, y + 1.72), 0.105, '#bdccda')
        batch.beam(at(id, a, r, y), at(id, a, r, y + 1.72), 0.105, '#bdccda')
      }
      batch.box(at(id, f, r - 0.1, y + 1.55), w, 0.36, 0.14, '#167cca', angle)
    }
  }
  const main = batch.mesh()
  main.receiveShadow = true
  main.castShadow = true
  const handrails = rails.mesh()
  handrails.castShadow = true
  group.add(main, handrails)
  if (id === 'pacifico') {
    const booth = new Batch()
    booth.box([-72.7, 18.7, 0], 6.4, 3.9, 42, '#152637')
    booth.box([-69.42, 18.7, 0], 0.2, 2.9, 41.7, '#44749b')
    booth.box([-72.35, 20.7, 0], 7.2, 0.26, 42.6, '#cad9df')
    for (let z = -20; z <= 20; z += 2) booth.box([-69.28, 18.7, z], 0.14, 3, 0.095, '#142230')
    const cabins = booth.mesh()
    cabins.castShadow = true
    cabins.receiveShadow = true
    group.add(
      cabins,
      label('CALVO  Y  BASCUÑÁN    •    ANTOFAGASTA', 34, 1.25, [-69.27, 16.95, 0], Math.PI / 2),
    )
  }
  return group
}
