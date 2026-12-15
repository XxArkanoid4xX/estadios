import { seatsPerBlock, sectors, type Seat, type Sector } from '../data/inventory.ts'
export type Point = [number, number, number]
export const straight = 42,
  inner = 50,
  step = 0.78,
  rise = 0.415
const bend = 0.35
const arc = Math.PI - 2 * bend
export const side = (id: Sector) => id === 'pacifico' || id === 'andes'
export const aisleHalf = 0.057
export const portalOffset = 0.146
export const portalHalf = 0.082
export const chairWidth = 0.42
export function floor(row: number) {
  return 1.55 + (row - 1) * rise
}
export function radius(row: number) {
  return inner + (row - 0.5) * step
}

// Axes follow the stadium footprint: +x toward Andes and +z toward the south stand.
export function location(id: Sector, t: number, r: number, y: number) {
  const sign = id === 'andes' || id === 'sur' ? 1 : -1
  if (side(id)) {
    const d = (2 * t - 1) * (straight + bend * r)
    const a = Math.max(0, Math.abs(d) - straight) / r
    const z = a === 0 ? d : Math.sign(d) * (straight + Math.sin(a) * r)
    return {
      x: sign * Math.cos(a) * r,
      z,
      y,
      angle: Math.atan2(sign * Math.cos(a), Math.sign(d) * Math.sin(a)),
    }
  }
  const a = arc * (t - 0.5)
  return {
    x: r * Math.sin(a),
    z: sign * (straight + r * Math.cos(a)),
    y,
    angle: Math.atan2(Math.sin(a), sign * Math.cos(a)),
  }
}
export function at(id: Sector, t: number, r: number, y: number): Point {
  const { x, z } = location(id, t, r, y)
  return [x, y, z]
}
export function rowWidth(id: Sector, r: number) {
  return side(id) ? 2 * (straight + bend * r) : arc * r
}
export function seatT(seat: Seat) {
  const n = seatsPerBlock(seat.sector, seat.row)
  const j = (seat.number - 1) % n
  return (seat.block - 1 + 0.065 + (0.87 * (j + 0.5)) / n) / sectors[seat.sector].blocks
}

// Clear the façade columns and canopy posts on the two top Pacifico treads.
// Offsets are radial and along the tread, in centimetres. Mirror the north half.
type SeatOffset = readonly [radial: number, lateral: number]
const upperPacificoOffsets = new Map<number, Map<number, SeatOffset>>([
  [35, new Map([
    [1, [-21, 8]], [2, [-3, 4]],
    [14, [-27, -4]], [15, [18, -8]], [16, [-27, -32]], [17, [18, -56]],
    [18, [-27, -80]], [19, [-27, 44]], [20, [18, 20]], [21, [-27, 8]],
    [35, [-6, 0]],
  ])],
  [36, new Map([
    [17, [18, 0]], [18, [-27, -16]], [19, [18, -36]], [20, [18, 8]],
    [21, [-6, 4]], [22, [0, 4]],
    [33, [-27, -4]], [34, [18, -12]], [35, [-27, -32]], [36, [18, -52]], [37, [-6, 0]],
    [52, [-21, -4]], [53, [-21, -4]], [69, [-21, -4]], [70, [-21, -4]],
    [107, [-21, 0]], [108, [-21, 0]], [123, [-21, 0]], [124, [-21, 0]], [125, [-21, 0]],
  ])],
])

export function seatPosition(seat: Seat) {
  let t = seatT(seat), r = radius(seat.row)
  const offsets = seat.sector === 'pacifico' ? upperPacificoOffsets.get(seat.row) : undefined
  if (offsets) {
    const reflected = seatsPerBlock('pacifico', seat.row) * sectors.pacifico.blocks + 1 - seat.number
    const north = seat.number <= reflected
    const offset = offsets.get(north ? seat.number : reflected)
    if (offset) {
      r += offset[0] / 100
      t += (north ? 1 : -1) * offset[1] / (100 * rowWidth('pacifico', r))
    }
  }
  return location(seat.sector, t, r, floor(seat.row))
}
export function eye(seat: Seat): Point {
  const { x, y, z } = seatPosition(seat)
  return [x, y + 1.2, z]
}
