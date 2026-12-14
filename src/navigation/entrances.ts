import { sectorIds, sectors, type Sector } from '../data/inventory.ts'
import { at, floor, inner, location, step, type Point } from '../model/layout.ts'

export const plazaRadius = 108
export const plazaHeight = -0.23
export const portalHalfWidth = 0.016
export const entrances = {
  pacifico: {
    id: 'O',
    name: 'Frente Av. Angamos',
    detail: 'Poniente · ingreso referencial',
    portalBay: 10,
    shellBays: 15,
    reference: 'frente',
  },
  andes: {
    id: 'E',
    name: 'Frente Galleguillos Lorca',
    detail: 'Oriente · ingreso referencial',
    portalBay: 7,
    shellBays: 15,
    reference: 'frente',
  },
  norte: {
    id: 'N',
    name: 'Explanada norte',
    detail: 'Norte · punto de ingreso estimado',
    portalBay: 5,
    shellBays: 12,
    reference: 'explanada',
  },
  sur: {
    id: 'S',
    name: 'Acceso sur',
    detail: 'Sur · acceso documentado, posición estimada',
    portalBay: 7,
    shellBays: 12,
    reference: 'acceso',
  },
} as const

export function portalT(sector: Sector) {
  const { portalBay, shellBays } = entrances[sector]
  return (portalBay + 0.5) / shellBays
}
export function shellRadius(sector: Sector, t: number) {
  const { angle } = location(sector, t, 80, 0)
  return 80 - 11 * Math.pow(Math.abs(Math.cos(angle)), 2)
}
export function backRadius(sector: Sector) {
  return inner + sectors[sector].rows * step
}
export function portalLevel(sector: Sector) {
  return floor(sectors[sector].rows + 1)
}
export function entranceMarkers() {
  return sectorIds.map((sector) => ({
    key: sector,
    ...entrances[sector],
    point: at(sector, portalT(sector), plazaRadius + 5, plazaHeight),
  }))
}

export function entranceStairs(sector: Sector) {
  const t = portalT(sector)
  const start = plazaRadius - 1.5,
    end = Math.max(shellRadius(sector, t) + 1.6, backRadius(sector) + 2.1)
  const steps = Math.ceil((portalLevel(sector) - plazaHeight) / 0.205)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const f = i / steps
    return {
      radius: start + (end - start) * f,
      height: plazaHeight + (portalLevel(sector) - plazaHeight) * f,
    }
  })
}

export function arcPoints(sector: Sector, from: number, to: number, r: number, y: number): Point[] {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) * 64))
  return Array.from({ length: count + 1 }, (_, i) => at(sector, from + ((to - from) * i) / count, r, y))
}
