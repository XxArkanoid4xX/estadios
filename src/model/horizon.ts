import { Batch } from './geometry'
import { hash } from '../data/inventory'
import type { Point } from './layout'

// Layered desert skyline visible only at spectator level.
export function horizon() {
  const land = new Batch()
  for (let l = 0; l < 3; l++) {
    const pt = (i: number, base = false): Point => {
      const a = (i / 180) * Math.PI,
        r = 510 + l * 130
      const h =
        (0.73 + 0.17 * Math.sin(7 * a + l) + 0.1 * Math.cos(16 * a) + 0.075 * hash(i)) * (100 + 38 * l)
      return [Math.sin(a) * r, base ? -12 : h * Math.max(0, Math.sin(a) + 0.38), Math.cos(a) * r]
    }
    for (let i = 0; i < 360; i++) {
      const tones = [
        ['#bb9171', '#c7a689', '#a98068'],
        ['#ba9a87', '#c9a98a', '#b1907c'],
        ['#b7abc0', '#bab0ba', '#baa7aa'],
      ][l]
      const n = Math.floor(hash(i + l) * 3)
      land.tri(pt(i, true), pt(i + 1), pt(i), tones[n])
      land.tri(pt(i, true), pt(i + 1, true), pt(i + 1), tones[(n + 1) % 3])
    }
  }
  for (let i = 0; i < 310; i++) {
    const a = (i / 155) * Math.PI,
      h = 10 + Math.pow(hash(i), 4) * 71,
      r = 244 + hash(i + 7) * 116
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    land.box([x, h / 2, z], 10, h, 11, i % 2 ? '#dacdc1' : '#b5bfcb', a)
    if (h > 45) for (let k = 30; k < h; k += 3.5) land.box([x, k, z], 10.1, 1.65, 11.1, '#87939d', a)
  }
  return land.mesh(false)
}
