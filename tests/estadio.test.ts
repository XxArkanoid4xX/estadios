import test from 'node:test'
import assert from 'node:assert/strict'
import { makeInventory, sectorIds, sectors } from '../src/data/inventory.ts'
import { eye, seatPosition } from '../src/model/layout.ts'
import { Rig, initial } from '../src/view/camera.ts'
const inventory = makeInventory()
test('la cámara viaja al asiento, gira sin trasladarse y vuelve a su órbita', () => {
  for (const [width, height] of [[1440, 650], [390, 570]]) {
    const rig = new Rig()
    rig.resize(width, height)
    rig.frame(performance.now())
    rig.rotate(62, 20)
    rig.dolly(1.16)
    rig.frame(performance.now())
    const origin = rig.camera.position.clone()
    for (const sector of sectorIds) {
      const seat = inventory[sector][4][2]
      rig.set({ ...initial, sector, seat, inside: true })
      rig.resize(width, height + 30)
      assert.ok(rig.frame(rig.start + 200))
      rig.frame(rig.start + 900)
      const position = rig.camera.position.clone()
      const angle = rig.camera.quaternion.clone()
      assert.ok(position.distanceTo(position.clone().fromArray(eye(seat))) < 1e-6)
      rig.rotate(104, 46)
      rig.dolly(1.2)
      rig.frame(performance.now())
      assert.ok(rig.camera.position.distanceTo(position) < 1e-6)
      assert.ok(angle.angleTo(rig.camera.quaternion) > 0.1)
      rig.set(initial)
      rig.resize(width, height)
      rig.frame(rig.start + 900)
      assert.ok(origin.distanceTo(rig.camera.position) < 1e-6)
    }
  }
})
test('los sectores tienen identificadores y posiciones de cámara únicos', () => {
  const ids = new Set<string>(),
    points = new Set<string>()
  for (const sector of sectorIds)
    for (const seat of inventory[sector].flat()) {
      const pos = eye(seat)
        .map((n) => n.toFixed(3))
        .join('/')
      assert.ok(!ids.has(seat.id))
      assert.ok(!points.has(pos))
      ids.add(seat.id)
      points.add(pos)
      assert.ok(seat.price > 0)
      assert.equal(seat.sector, sector)
      assert.ok(eye(seat).every(Number.isFinite))
    }
  assert.equal(points.size, 20422)
})
test('los extremos y las tribunas respetan los ejes de la cancha', () => {
  for (const sector of sectorIds)
    for (const seat of inventory[sector].flat()) {
      const { x, z, y } = seatPosition(seat)
      assert.ok(y > 0)
      if (sector === 'andes') assert.ok(x > 45)
      if (sector === 'pacifico') assert.ok(x < -45)
      if (sector === 'norte') assert.ok(z < -55)
      if (sector === 'sur') assert.ok(z > 55)
    }
})
test('todos los bloques ofrecen localidades y la disponibilidad se conserva', () => {
  const copy = makeInventory()
  for (const id of sectorIds) {
    assert.deepEqual(copy[id], inventory[id])
    for (const row of inventory[id]) {
      for (let block = 1; block <= sectors[id].blocks; block++)
        assert.ok(row.some((s) => s.available && s.block === block))
    }
    assert.ok(inventory[id].flat().some((s) => !s.available))
  }
})
test('cambiar de asiento desplaza la mirada y cambiar de fila eleva los ojos', () => {
  for (const id of sectorIds) {
    const rows = inventory[id]
    assert.notDeepEqual(eye(rows[0][0]), eye(rows[0][1]))
    assert.ok(eye(rows.at(-1)![0])[1] > eye(rows[0][0])[1])
  }
})
