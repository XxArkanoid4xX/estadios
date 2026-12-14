import test from 'node:test'
import assert from 'node:assert/strict'
import { makeInventory, sectorIds, sectors } from '../src/data/inventory.ts'
import { entranceMarkers, entranceStairs, backRadius, portalLevel } from '../src/navigation/entrances.ts'
import { addNode, connect, graph, shortestPath, distance } from '../src/navigation/graph.ts'
import { findRoute, pointAlong } from '../src/navigation/route.ts'
import { floor, seatPosition } from '../src/model/layout.ts'

test('los cuatro accesos llegan a los cuatro sectores y a asientos de varias alturas', () => {
  const inventory = makeInventory(),
    markers = entranceMarkers()
  for (const { key, point } of markers)
    for (const sector of sectorIds) {
      const { rows } = sectors[sector]
      for (const row of [1, Math.floor(rows / 2), rows]) {
        const seat = inventory[sector][row - 1].filter((s) => s.block === 2).at(-1)!
        const route = findRoute(key, seat)!
        const start = route.points[0],
          last = route.points.at(-1)!
        assert.ok(distance(start, point) < 1e-6)
        assert.ok(Math.hypot(last[0] - seatPosition(seat).x, last[2] - seatPosition(seat).z) < 0.25)
        assert.ok(Math.abs(last[1] - floor(seat.row)) < 1e-6)
        assert.ok(route.steps.some((s) => s.kind === 'gate'))
        assert.equal(route.steps.filter((s) => s.kind === 'stairs').length, 2)
        assert.equal(route.steps.at(-1)!.kind, 'seat')
        assert.ok(route.points.every(([x, , z]) => Math.abs(x) > 34 || Math.abs(z) > 52.5))
        assert.deepEqual(pointAlong(route.points, route.length + 1), last)
        assert.equal(findRoute(key, seat, true), undefined)
      }
    }
})
test('los tramos de escalera se unen al pasillo superior y tienen contrahuellas menores a 21 cm', () => {
  for (const sector of sectorIds) {
    const steps = entranceStairs(sector)
    assert.ok(steps.at(-1)!.radius > backRadius(sector))
    assert.equal(steps.at(-1)!.height, portalLevel(sector))
    for (const [i, step] of steps.entries())
      if (i) {
        const rise = step.height - steps[i - 1].height
        assert.ok(rise > 0 && rise <= 0.21)
      }
  }
})

test('Dijkstra elige el recorrido más corto y admite una rampa si está representada', () => {
  const network = graph()
  addNode(network, 'outside', [0, 0, 0])
  addNode(network, 'ramp', [2, 1, 0])
  addNode(network, 'inside', [0, 2, 0])
  connect(network, 'outside', 'inside', 'stairs')
  connect(network, 'outside', 'ramp', 'ramp')
  connect(network, 'ramp', 'inside', 'concourse')
  assert.deepEqual(
    shortestPath(network, 'outside', 'inside')?.map((s) => s.kind),
    ['stairs'],
  )
  assert.deepEqual(
    shortestPath(network, 'outside', 'inside', true)?.map((s) => s.kind),
    ['ramp', 'concourse'],
  )
})
