import { passage, sectors, sectorIds, type Seat, type Sector } from '../data/inventory.ts'
import { at, floor, inner, seatT, step, type Point } from '../model/layout.ts'
import {
  arcPoints,
  backRadius,
  entrances,
  entranceStairs,
  plazaHeight,
  plazaRadius,
  portalLevel,
  portalT,
} from './entrances.ts'
import {
  addNode,
  connect,
  distance,
  graph,
  lengthOf,
  shortestPath,
  type Graph,
  type Edge,
} from './graph.ts'

function exterior(net: Graph, sector: Sector) {
  const t = portalT(sector),
    ring = (i: number) => sector + ':ring:' + i
  const slots = [0, t, 1]
  slots.forEach((u, i) => {
    addNode(net, ring(i), at(sector, u, plazaRadius, plazaHeight))
    if (i > 0)
      connect(
        net,
        ring(i - 1),
        ring(i),
        'plaza',
        arcPoints(sector, slots[i - 1], u, plazaRadius, plazaHeight),
      )
  })
  const entry = addNode(net, sector + ':entry', at(sector, t, plazaRadius + 5, plazaHeight))
  connect(net, entry, ring(1), 'plaza')
  const stairs = entranceStairs(sector)
  const landing = addNode(net, sector + ':landing', at(sector, t, stairs[0].radius, plazaHeight))
  connect(net, ring(1), landing, 'gate')
  const outer = stairs[stairs.length - 1]
  const bridge = addNode(net, sector + ':bridge', at(sector, t, outer.radius, outer.height))
  connect(
    net,
    landing,
    bridge,
    'stairs',
    stairs.map((loc) => at(sector, t, loc.radius, loc.height)),
  )
  const portal = addNode(
    net,
    sector + ':portal',
    at(sector, t, backRadius(sector) + 0.8, portalLevel(sector)),
  )
  connect(net, bridge, portal, 'concourse')
}

export function routeGraph(seat: Seat): Graph {
  const net = graph(),
    id = seat.sector,
    s = sectors[id]
  sectorIds.forEach((sector) => exterior(net, sector))
  connect(net, 'andes:ring:0', 'norte:ring:2', 'plaza')
  connect(net, 'andes:ring:2', 'sur:ring:2', 'plaza')
  connect(net, 'pacifico:ring:2', 'sur:ring:0', 'plaza')
  connect(net, 'pacifico:ring:0', 'norte:ring:0', 'plaza')

  const access = portalT(id),
    rear = backRadius(id) + 0.8,
    height = portalLevel(id)
  // The row is approached from either aisle. The portal occupies its left margin on affected rows.
  const hasPortal = passage(id, seat.row, seat.block)
  const aisles = hasPortal ? [seat.block] : [seat.block - 1, seat.block]
  const r = inner + (seat.row - 1) * step + 0.09,
    y = floor(seat.row)
  const targetT = seatT(seat)
  const destination = addNode(net, 'destination', at(id, targetT, r + 0.14, y))
  for (const aisle of aisles) {
    const t = aisle / s.blocks
    const upper = addNode(net, 'upper:' + aisle, at(id, t, rear, height))
    connect(net, id + ':portal', upper, 'concourse', arcPoints(id, access, t, rear, height))
    const row = addNode(net, 'row:' + aisle, at(id, t, r, y))
    const descent: Point[] = [net.nodes.get(upper)!.point]
    for (let index = s.rows * 2; index >= (seat.row - 1) * 2; index--) {
      const stepR = inner + index * step * 0.5 + 0.065
      if (index === s.rows * 2) descent.push(at(id, t, backRadius(id) + 0.04, height))
      else if (stepR > r) descent.push(at(id, t, stepR, floor(index * 0.5 + 1) + 0.026))
    }
    descent.push(net.nodes.get(row)!.point)
    connect(net, upper, row, 'stairs', descent)
    const place = addNode(net, 'place:' + aisle, at(id, targetT, r, y))
    connect(net, row, place, 'row', arcPoints(id, t, targetT, r, y))
    connect(net, place, destination, 'seat')
  }
  return net
}

const copy = {
  plaza: { name: 'Explanada exterior', icon: 'walk' },
  gate: { name: 'Punto de ingreso', icon: 'gate' },
  stairs: { name: 'Escaleras', icon: 'stairs' },
  ramp: { name: 'Rampa', icon: 'ramp' },
  concourse: { name: 'Pasillo de distribución', icon: 'walk' },
  row: { name: 'Fila', icon: 'walk' },
  seat: { name: 'Butaca', icon: 'seat' },
} as const

function instruction(edge: Edge, entry: Sector, seat: Seat) {
  const rise = edge.points.at(-1)![1] - edge.points[0][1]
  const movement = rise > 0 ? 'Sube' : 'Baja'
  if (edge.kind === 'stairs')
    return (
      movement +
      ' por la escalera ' +
      (rise > 0 ? 'hasta el pasillo superior.' : 'hasta la fila ' + seat.row + '.')
    )
  if (edge.kind === 'gate')
    return 'Ubica el punto de ingreso indicado para ' + sectors[seat.sector].name + '.'
  if (edge.kind === 'row')
    return 'Avanza por la fila ' + seat.row + ' hasta la localidad ' + seat.number + '.'
  if (edge.kind === 'seat') return 'Llegaste a tu butaca en ' + sectors[seat.sector].name + '.'
  if (edge.kind === 'concourse')
    return 'Sigue el pasillo superior hacia ' + sectors[seat.sector].name + '.'
  if (edge.from === entry + ':entry')
    return 'Comienza en ' + entrances[entry].name + ' y sigue la explanada.'
  return 'Continúa por el paseo perimetral hacia ' + sectors[seat.sector].name + '.'
}

export function findRoute(entry: Sector, seat: Seat, avoidStairs = false, net = routeGraph(seat)) {
  const edges = shortestPath(net, entry + ':entry', 'destination', avoidStairs)
  if (!edges) return
  // Merge repeated consecutive passages into a single instruction and camera segment.
  const merged: Edge[] = []
  for (const edge of edges) {
    const last = merged.at(-1)
    if (last?.kind === edge.kind) {
      last.points.push(...edge.points.slice(1))
      last.length += edge.length
      last.to = edge.to
    } else merged.push({ ...edge, points: [...edge.points] })
  }
  const steps = merged.map((edge) => ({
    ...edge,
    ...copy[edge.kind],
    text: instruction(edge, entry, seat),
    change: edge.points.at(-1)![1] - edge.points[0][1],
  }))
  const points = steps.flatMap((segment, index) => (index ? segment.points.slice(1) : segment.points))
  return { steps, points, length: lengthOf(points) }
}
export type SeatRoute = NonNullable<ReturnType<typeof findRoute>>
export function rankEntrances(seat: Seat, avoidStairs = false) {
  const net = routeGraph(seat)
  return sectorIds
    .flatMap((entry) => {
      const route = findRoute(entry, seat, avoidStairs, net)
      return route ? [{ entry, route }] : []
    })
    .sort((a, b) => a.route.length - b.route.length)
}

export function pointAlong(points: Point[], offset: number): Point {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      length = distance(a, b)
    if (length > 0 && offset <= length) {
      const t = Math.max(0, offset / length)
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    }
    offset -= length
  }
  return points.at(-1)!
}
