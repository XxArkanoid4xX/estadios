import { Group } from 'three'
import { sectorIds, type Sector } from '../data/inventory'
import { at, rowWidth } from './layout'
import {
  backRadius,
  entranceStairs,
  plazaHeight,
  plazaRadius,
  portalLevel,
  portalT,
  shellRadius,
} from '../navigation/entrances'
import { Batch } from './geometry'

function entranceStructure(sector: Sector, concrete: Batch, rails: Batch) {
  const center = portalT(sector)
  const atSide = (side: number, r: number, y: number, width = 1.55) =>
    at(sector, center + (side * width) / rowWidth(sector, r), r, y)
  const flight = entranceStairs(sector)
  const platform = (start: number, end: number, y: number, rise: number, color: string) => {
    concrete.quad(
      atSide(-1, start, y),
      atSide(1, start, y),
      atSide(1, end, y),
      atSide(-1, end, y),
      color,
    )
    if (rise)
      concrete.quad(
        atSide(-1, end, y),
        atSide(1, end, y),
        atSide(1, end, y + rise),
        atSide(-1, end, y + rise),
        '#77859a',
      )
  }
  for (let i = 1; i < flight.length; i++) {
    const a = flight[i - 1],
      b = flight[i]
    platform(a.radius, b.radius, a.height, b.height - a.height, i % 4 === 0 ? '#a7b6c2' : '#9aa9ba')
    for (const side of [-1, 1]) {
      if (i % 6 === 1)
        rails.beam(
          atSide(side, a.radius, a.height),
          atSide(side, a.radius, a.height + 0.87),
          0.041,
          '#aebdca',
        )
      rails.beam(
        atSide(side, a.radius, a.height + 0.89),
        atSide(side, b.radius, b.height + 0.89),
        0.035,
        '#aebdca',
      )
    }
  }
  const top = flight.at(-1)!,
    back = backRadius(sector) + 0.7,
    y = portalLevel(sector)
  platform(top.radius, back, y, 0, '#a9b9c6')
  for (const side of [-1, 1]) {
    rails.beam(atSide(side, top.radius, y + 0.89), atSide(side, back, y + 0.89), 0.048, '#abbccd')
    rails.beam(atSide(side, back, y), atSide(side, back, y + 0.89), 0.048, '#abbccd')
    for (const r of [top.radius, Math.max(back, top.radius - 6)]) {
      rails.beam(atSide(side, r, plazaHeight), atSide(side, r, y - 0.045), 0.17, '#62728a')
    }
  }
}

export function buildCirculation() {
  const group = new Group(),
    plaza = new Batch(),
    concrete = new Batch(),
    rails = new Batch()
  for (const sector of sectorIds) {
    for (let i = 0; i < 64; i++) {
      const t = i / 64,
        u = (i + 1) / 64
      const innerT = shellRadius(sector, t) - 0.75,
        innerU = shellRadius(sector, u) - 0.75
      plaza.quad(
        at(sector, t, innerT, plazaHeight - 0.02),
        at(sector, u, innerU, plazaHeight - 0.02),
        at(sector, u, plazaRadius - 4, plazaHeight - 0.02),
        at(sector, t, plazaRadius - 4, plazaHeight - 0.02),
        i % 3 === 0 ? '#686e74' : '#6b7177',
      )
      plaza.quad(
        at(sector, t, plazaRadius - 4, plazaHeight),
        at(sector, u, plazaRadius - 4, plazaHeight),
        at(sector, u, plazaRadius + 3.4, plazaHeight),
        at(sector, t, plazaRadius + 3.4, plazaHeight),
        i % 4 === 0 ? '#858c94' : '#898f95',
      )
    }
    const t = portalT(sector)
    plaza.quad(
      at(sector, t - 0.024, plazaRadius + 3.4, plazaHeight),
      at(sector, t + 0.024, plazaRadius + 3.4, plazaHeight),
      at(sector, t + 0.024, plazaRadius + 6.2, plazaHeight),
      at(sector, t - 0.024, plazaRadius + 6.2, plazaHeight),
      '#898f95',
    )
    entranceStructure(sector, concrete, rails)
  }
  const platform = concrete.mesh(),
    floor = plaza.mesh()
  platform.castShadow = true
  platform.receiveShadow = true
  floor.receiveShadow = true
  group.add(platform, rails.mesh())
  group.visible = false
  return { steps: group, plaza: floor }
}
