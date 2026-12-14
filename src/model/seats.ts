import * as T from 'three'
import { hash, sectors, type Sector, type Seat } from '../data/inventory'
import { chairWidth, seatPosition, seatT } from './layout'
import { Batch } from './geometry'

export function chairGeometry() {
  const b = new Batch()
  const white = '#ffffff'
  // Folded shell with bevelled upper corners and a recessed lower edge
  b.quad([-0.23, 0.39, 0.15], [0.23, 0.39, 0.15], [0.23, 0.425, -0.24], [-0.23, 0.425, -0.24], white)
  b.quad(
    [-0.23, 0.425, -0.24],
    [0.23, 0.425, -0.24],
    [0.22, 0.34, -0.22],
    [-0.22, 0.34, -0.22],
    '#bbc8d8',
  )
  b.quad([-0.22, 0.35, 0.15], [0.22, 0.35, 0.15], [0.23, 0.785, 0.235], [-0.23, 0.785, 0.235], white)
  b.quad([-0.23, 0.785, 0.235], [0.23, 0.785, 0.235], [0.18, 0.85, 0.236], [-0.18, 0.85, 0.236], white)
  b.quad([-0.18, 0.85, 0.236], [0.18, 0.85, 0.236], [0.18, 0.85, 0.193], [-0.18, 0.85, 0.193], '#e6f2ff')
  for (const s of [-1, 1]) {
    b.quad(
      [s * 0.22, 0.35, 0.15],
      [s * 0.23, 0.785, 0.235],
      [s * 0.23, 0.785, 0.19],
      [s * 0.22, 0.35, 0.09],
      '#b3c4d9',
    )
  }
  b.box([0, 0.195, 0.08], 0.18, 0.39, 0.08, '#344761')
  return b.geometry().scale(chairWidth / 0.46, 1, 1)
}
function paint(s: Seat) {
  const y = s.row / sectors[s.sector].rows
  const v = hash(s.row * 1000 + s.number),
    t = seatT(s)
  if (s.sector === 'andes') {
    const x = (Math.abs(t - 0.5) - 0.205) * 10
    const h = (y - 0.46) * 3.2 + x * 0.38
    const d = x * x + h * h
    if (d < 0.82) return h > 0.04 && h < 0.16 && Math.abs(x + 0.18) < 0.26 ? '#121e34' : '#f4fafb'
    if (d < 1.08) return '#172d47'
  }
  if (Math.abs(y - 0.52) < 0.086 && v < 0.61) return v < 0.21 ? '#cd3940' : '#122744'
  if (y + v * 0.31 < 0.59) return '#e5f5ff'
  if (y + v * 0.27 < 0.86) return '#28a6e9'
  return v > 0.48 ? '#1052ad' : '#1572c8'
}

export function makeChairs(id: Sector, rows: Seat[][], geometry: T.BufferGeometry) {
  const seats = rows.flat()
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    seats.length,
  )
  const obj = new T.Object3D()
  const original = seats.map((s, i) => {
    const { x, y, z, angle } = seatPosition(s)
    obj.position.set(x, y, z)
    obj.rotation.y = angle
    obj.updateMatrix()
    mesh.setMatrixAt(i, obj.matrix)
    return new T.Color(paint(s)).multiplyScalar(0.8 + 0.2 * hash(i))
  })
  mesh.receiveShadow = true
  const selectedColor = new T.Color('#fbb73f'),
    unavailable = new T.Color('#54647c')
  const hotColor = new T.Color('#ffffff'),
    available = new T.Color('#18d3ff')
  const glowing = original.map((c) => c.clone().lerp(new T.Color('#22ceff'), 0.58))
  const indices = new Map(seats.map((seat, i) => [seat.id, i]))
  let previous: { mode: string; selected?: number; pointed?: number } | undefined
  function mark(active?: Sector, chosen?: Seat, hover?: Sector, hot?: Seat) {
    const mode = active === id ? 'active' : hover === id ? 'hover' : 'normal'
    const selected = chosen?.sector === id ? indices.get(chosen.id) : undefined
    const pointed = mode === 'active' && hot ? indices.get(hot.id) : undefined
    function paintIndex(i: number) {
      if (i === selected) mesh.setColorAt(i, selectedColor)
      else if (mode === 'active')
        mesh.setColorAt(i, seats[i].available ? (i === pointed ? hotColor : available) : unavailable)
      else mesh.setColorAt(i, mode === 'hover' ? glowing[i] : original[i])
    }
    if (previous?.mode !== mode) {
      mesh.instanceColor?.clearUpdateRanges()
      seats.forEach((_, i) => paintIndex(i))
      mesh.instanceColor!.addUpdateRange(0, seats.length * 3)
    } else {
      if (previous.selected === selected && previous.pointed === pointed) return
      const changed = new Set([previous.selected, previous.pointed, selected, pointed])
      for (const index of changed) {
        if (index === undefined) continue
        paintIndex(index)
        mesh.instanceColor!.addUpdateRange(index * 3, 3)
      }
    }
    previous = { mode, selected, pointed }
    mesh.instanceColor!.needsUpdate = true
  }
  mark()
  return { mesh, mark, seats }
}
