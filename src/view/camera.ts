import * as T from 'three'
import { at, eye, floor, location, radius, seatPosition } from '../model/layout.ts'
import { sectors, type Sector, type Seat } from '../data/inventory.ts'

export interface View {
  sector?: Sector
  block: number
  row: number
  seat?: Seat
  inside: boolean
  fullRoof: boolean
  aerial: boolean
  focused?: boolean
  navigation?: boolean
}
export const initial: View = { block: 1, row: 1, inside: false, fullRoof: false, aerial: false }
export const homeYaw = 1.22
const homeTilt = 0.565
export const clamp = T.MathUtils.clamp
export function perspective(seat: Seat) {
  const point = new T.Vector3(...eye(seat))
  return {
    point,
    yaw: Math.atan2(point.x, point.z),
    pitch: Math.atan2(point.y - 1, Math.hypot(point.x, point.z)),
  }
}
export class Rig {
  camera = new T.PerspectiveCamera(32, 1, 0.12, 1800)
  orbit = { yaw: homeYaw, tilt: homeTilt, zoom: 1 }
  view: View = initial
  angles = { x: 0, y: 0 }
  zoom = 1
  portrait = false
  width = 0
  height = 0
  destination = new T.PerspectiveCamera()
  from = new T.PerspectiveCamera()
  start = 0
  duration = 0
  set(view: View, reset = false) {
    const prev = this.view
    const moved =
      prev.sector !== view.sector ||
      prev.block !== view.block ||
      prev.row !== view.row ||
      prev.inside !== view.inside ||
      prev.focused !== view.focused ||
      prev.seat !== view.seat
    if (prev.aerial !== view.aerial || reset) {
      this.orbit = { yaw: homeYaw, tilt: view.aerial ? Math.PI / 2 - 0.001 : homeTilt, zoom: 1 }
    }
    if (moved || reset) {
      this.angles = { x: 0, y: 0 }
      this.zoom = 1
    }
    this.view = view
    this.calculate()
    this.from.copy(this.camera)
    this.start = performance.now()
    this.duration =
      this.from.position.lengthSq() === 0 ||
      (view === prev && !reset) ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 0
        : prev.inside !== view.inside
          ? 850
          : prev.sector !== view.sector
            ? 700
            : 460
  }
  resize(w: number, h: number) {
    this.width = w
    this.height = h
    this.camera.aspect = w / h
    this.destination.aspect = w / h
    this.calculate()
    // Resizing the footer during navigation must not cancel an active flight.
  }
  rotate(dx: number, dy: number) {
    if (this.view.inside || this.view.sector) {
      const sign = this.view.inside ? 1 : -1
      this.angles.x = clamp(
        this.angles.x + sign * dx * 0.0055,
        this.view.inside ? -Infinity : -0.75,
        this.view.inside ? Infinity : 0.75,
      )
      this.angles.y = clamp(this.angles.y + dy * 0.005, -0.65, 0.75)
    } else {
      this.orbit.yaw -= dx * 0.006
      this.orbit.tilt = clamp(this.orbit.tilt + dy * 0.005, 0.12, Math.PI * 0.5 - 0.001)
    }
    this.duration = 0
    this.calculate()
  }
  dolly(ratio: number) {
    if (this.view.sector) this.zoom = clamp(this.zoom * ratio, 0.72, 2.4)
    else this.orbit.zoom = clamp(this.orbit.zoom * ratio, 0.72, 3.4)
    this.duration = 0
    this.calculate()
  }
  calculate() {
    const dest = this.destination,
      { sector, inside, seat, block, row } = this.view
    const ratio = this.width / this.height
    dest.fov = 32
    if (inside && seat) {
      const { point, yaw, pitch } = perspective(seat)
      dest.position.copy(point)
      dest.rotation.set(clamp(-pitch + this.angles.y, -1.4, 1.4), yaw + this.angles.x, 0, 'YXZ')
      dest.fov = clamp((ratio < 1 ? 86 : 66) / this.zoom, 28, 100)
    } else if (sector) {
      const focused = this.view.focused && seat?.sector === sector
      const p = focused
        ? seatPosition(seat)
        : location(sector, (block - 0.5) / sectors[sector].blocks, radius(row), floor(row))
      p.y += 0.45
      const direction = p.angle + Math.PI + this.angles.x
      const dist = (focused ? Math.max(5.2, 4 / ratio) : Math.max(17, 14 / ratio)) / this.zoom
      const pitch = clamp(0.61 + this.angles.y, 0.18, 1.32)
      dest.position
        .setFromSphericalCoords(dist, Math.PI / 2 - pitch, direction)
        .add(new T.Vector3(p.x, p.y, p.z))
      dest.lookAt(p.x, p.y, p.z)
      dest.fov = 49
    } else {
      const { zoom } = this.orbit
      this.portrait = ratio < 0.9
      const yaw = this.heading()
      const tilt = Math.min(Math.PI * 0.5 - 0.001, this.orbit.tilt + (this.portrait ? 0.32 : 0))
      // Fit projected bounds for landscape and portrait canvases.
      const endOn = Math.abs(Math.cos(yaw))
      const across = Math.abs(Math.sin(yaw))
      const fit = Math.max(
        ((this.portrait ? 193 : 204) + 94 * across) / ratio,
        (171 + 82 * endOn) * Math.sin(tilt) + 48 * Math.cos(tilt) + 25,
        146,
      )
      const distance =
        (fit * (this.view.navigation ? 1.28 : 1)) / (2 * Math.tan((Math.PI * dest.fov) / 360)) / zoom
      dest.position.setFromSphericalCoords(distance, Math.PI / 2 - tilt, yaw)
      dest.position.y += 1
      dest.lookAt(0, 1, 0)
    }
  }
  heading() {
    return this.orbit.yaw - (this.portrait ? 1.01 : 0)
  }
  frame(time: number) {
    const t = this.duration ? clamp((time - this.start) / this.duration, 0, 1) : 1
    const k = t * t * (3 - 2 * t)
    const c = this.camera,
      d = this.destination
    c.position.lerpVectors(this.from.position, d.position, k)
    c.quaternion.slerpQuaternions(this.from.quaternion, d.quaternion, k)
    c.fov = T.MathUtils.lerp(this.from.fov, d.fov, k)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    return t < 1
  }
  anchor(id: Sector) {
    return new T.Vector3(...at(id, 0.5, 63, 12)).project(this.camera)
  }
}
