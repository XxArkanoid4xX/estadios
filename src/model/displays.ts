import * as T from 'three'
import { shellRadius } from '../navigation/entrances.ts'
import { at, location } from './layout.ts'
import { Batch, texture } from './geometry.ts'

export const displayPositions = [
  { end: 'norte', t: 0.625 },
  { end: 'sur', t: 0.375 },
] as const

export const displaySize = { width: 7.68, height: 4.8 }

export function displayPose(end: (typeof displayPositions)[number]['end']) {
  const t = displayPositions.find((screen) => screen.end === end)!.t
  const r = shellRadius(end, t) - 4.15
  const point = location(end, t, r, 15.55)
  return { t, r, point, yaw: point.angle + Math.PI }
}

export function stadiumDisplays(
  content: Partial<Record<(typeof displayPositions)[number]['end'], string>> = {},
) {
  const group = new T.Group()
  const casing = new Batch()
  const { width, height } = displaySize
  for (const { end } of displayPositions) {
    const { t, r, point, yaw } = displayPose(end)
    const pos = (x: number, y: number, z: number): [number, number, number] => [
      point.x + x * Math.cos(yaw) + z * Math.sin(yaw),
      point.y + y,
      point.z - x * Math.sin(yaw) + z * Math.cos(yaw),
    ]
    casing.box(pos(0, 0, -0.35), width + 0.28, height + 0.27, 0.62, '#252d35', yaw)
    for (const rail of [-1, 1]) {
      casing.box(pos(0, rail * (height / 2 + 0.055), -0.035), width + 0.28, 0.11, 0.18, '#4b535a', yaw)
      casing.box(pos(rail * (width / 2 + 0.065), 0, -0.035), 0.13, height, 0.17, '#454e57', yaw)
      const x = rail * 3.05
      casing.beam(pos(x, -2.25, -0.75), pos(x, 2.9, -0.75), 0.19, '#83949f')
      casing.box(pos(x, 2.41, -0.47), 0.43, 0.24, 0.74, '#656e76', yaw)
      casing.box(pos(x, -2.16, -0.47), 0.43, 0.24, 0.74, '#656e76', yaw)
      const bay = t + rail / 24
      const joint = at(end, bay, shellRadius(end, bay) - 0.7, 19.75)
      casing.beam(pos(x, 2.9, -0.75), joint, 0.18, '#99a9b7')
      casing.beam(pos(x, -1.85, -0.79), at(end, bay, r + 3.45, 16.85), 0.12, '#778d9b')
    }
    casing.beam(pos(-3.4, 2.9, -0.75), pos(3.4, 2.9, -0.75), 0.17, '#9babba')

    const message = content[end]
    const map = texture(384, 240, (ctx) => {
      const { width, height } = ctx.canvas
      ctx.fillStyle = '#1a1d23'
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = '#30323a'
      for (let x = 0; x < width; x += 4) for (let y = 0; y < height; y += 4) ctx.fillRect(x, y, 2, 2)
      if (message) {
        ctx.font = '600 34px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#cbeaff'
        ctx.fillText(message, width / 2, 132, width - 42)
      }
    })
    const face = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshLambertMaterial({ map }))
    face.rotation.y = yaw
    face.position.set(...pos(0, 0, 0.015))
    face.receiveShadow = true
    group.add(face)
  }
  const mount = casing.mesh()
  mount.castShadow = mount.receiveShadow = true
  group.add(mount)
  return { group, mount }
}
