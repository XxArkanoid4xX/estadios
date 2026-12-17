import { Raycaster, Vector3, type Object3D } from 'three'
import type { Seat } from '../data/inventory'
import { eye, seatPosition } from '../model/layout.ts'
import type { SunReading } from './position'

export type ExposureState = 'direct' | 'shade' | 'partial' | 'unknown'
export type Incidence = 'De frente' | 'Por la derecha' | 'Por la izquierda' | 'Por detrás' | 'Sobre la cabeza'
export type Exposure = { state: ExposureState; index: number; lit: number; lowSun: boolean; incidence?: Incidence }

export function seatIncidence([x, , z]: readonly number[], { direction, altitude }: SunReading): Incidence {
  if (altitude > 80) return 'Sobre la cabeza'
  const [east, , south] = direction
  const relative = Math.atan2(z * east - x * south, -x * east - z * south)
  if (Math.abs(relative) <= Math.PI / 4) return 'De frente'
  if (Math.abs(relative) >= 3 * Math.PI / 4) return 'Por detrás'
  return relative > 0 ? 'Por la derecha' : 'Por la izquierda'
}
export const exposureNames: Record<ExposureState, string> = {
  direct: 'Sol directo',
  shade: 'Sombra',
  partial: 'Exposición parcial',
  unknown: 'Sin información suficiente',
}

export function seatExposure(seat: Seat, sun: SunReading, occluders: Object3D[]): Exposure {
  if (!occluders.length) return { state: 'unknown', index: 0, lit: 0, lowSun: false }
  if (sun.altitude <= 0) return { state: 'shade', index: 0, lit: 0, lowSun: true }

  const direction = new Vector3(...sun.direction)
  const { angle } = seatPosition(seat)
  const lateral = new Vector3(Math.cos(angle), 0, -Math.sin(angle))
  const origin = new Vector3(...eye(seat))
  const ray = new Raycaster(origin, direction, 0.05, 380)
  const samples = [
    [0, 0],
    [-0.19, 0],
    [0.19, 0],
    [-0.1, -0.22],
    [0.1, 0.17],
  ]
  let lit = 0
  for (const [side, height] of samples) {
    ray.ray.origin.copy(origin).addScaledVector(lateral, side).addScaledVector(direction, 0.04)
    ray.ray.origin.y += height
    if (!ray.intersectObjects(occluders, false).length) lit++
  }
  return {
    state: lit === 0 ? 'shade' : lit === samples.length ? 'direct' : 'partial',
    index: Math.round((100 * sun.direct * lit) / samples.length),
    incidence: lit ? seatIncidence(eye(seat), sun) : undefined,
    lit,
    lowSun: false,
  }
}
