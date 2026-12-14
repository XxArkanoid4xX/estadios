import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { demo, makeInventory, passage, sectorIds, sectors } from '../src/data/inventory.ts'
import { searchInventory } from '../src/data/seatSearch.ts'
import {
  aisleHalf,
  chairWidth,
  portalHalf,
  portalOffset,
  radius,
  rowWidth,
  seatPosition,
  seatT,
} from '../src/model/layout.ts'
import { displayPose, displayPositions, displaySize } from '../src/model/displays.ts'
import { rankEntrances } from '../src/navigation/route.ts'
import { Rig, initial } from '../src/view/camera.ts'

const inventory = makeInventory()
const search = searchInventory(inventory)

test('el buscador resuelve el inventario con campos, código o nombre con acentos', () => {
  for (const sector of sectorIds) {
    const seat = inventory[sector][4][6]
    assert.equal(search.find(sector, ' 05', String(seat.number)), seat)
    assert.equal(search.findCode(seat.id.toLowerCase()), seat)
    assert.equal(
      search.findCode(`${sectors[sector].name.toUpperCase()}   FILA 05 ASIENTO ${seat.number}`),
      seat,
    )
    const matches = search.suggestCode(seat.id.slice(0, -1))
    assert.ok(matches.includes(seat))
    assert.ok(matches.length <= 7)
  }
  assert.equal(search.findCode('P-18-181'), undefined)
  assert.equal(search.findCode('N-02-001 extra'), undefined)
  assert.equal(search.find('sur', '1', '999'), undefined)
  assert.equal(search.find('sur', '1e1', '2'), undefined)
})

test('las butacas agotadas se pueden consultar y el ticketing rechaza su confirmación', async () => {
  const seat = inventory.andes[0].find((place) => !place.available)!
  assert.equal(search.findCode(seat.id), seat)
  await assert.rejects(demo.confirm(seat.id))
  await assert.rejects(demo.confirm('N-0-1'))
  await demo.confirm(inventory.sur[0].find((place) => place.available)!.id)
})

test('la localización centra la cámara en la butaca elegida desde las cuatro tribunas', () => {
  for (const sector of sectorIds) {
    const seat = inventory[sector].at(-1)!.at(-5)!
    const rig = new Rig()
    rig.resize(384, 480)
    rig.set({ ...initial, sector, seat, row: seat.row, block: seat.block, focused: true })
    rig.frame(rig.start + 1000)
    const { x, y, z } = seatPosition(seat)
    const chair = new Vector3(x, y + 0.45, z)
    assert.ok(rig.camera.position.distanceTo(chair) < 8)
    const projected = chair.project(rig.camera)
    assert.ok(Math.hypot(projected.x, projected.y) < 1e-6)
  }
})

test('la separación respeta el ancho de las butacas y deja libres pasillos y túneles', () => {
  for (const sector of sectorIds)
    for (const row of inventory[sector]) {
      for (const [index, seat] of row.entries()) {
        const width = rowWidth(sector, radius(seat.row)) / sectors[sector].blocks
        const fraction = seatT(seat) * sectors[sector].blocks - seat.block + 1
        assert.ok(Math.min(fraction, 1 - fraction) * width - aisleHalf * width > chairWidth / 2, seat.id)
        if (passage(sector, seat.row, seat.block))
          assert.ok((fraction - portalOffset - portalHalf) * width > chairWidth / 2, seat.id)
        if (index && row[index - 1].block === seat.block) {
          const previous = seatPosition(row[index - 1]),
            next = seatPosition(seat)
          assert.ok(Math.hypot(next.x - previous.x, next.z - previous.z) > chairWidth, seat.id)
        }
      }
    }
})

test('la recomendación ordena accesos por longitud y señala si faltan rutas sin escaleras', () => {
  for (const sector of sectorIds) {
    const seat = inventory[sector][3][0]
    const options = rankEntrances(seat)
    assert.equal(options.length, 4)
    assert.equal(options[0].entry, sector)
    for (const [i, option] of options.entries()) {
      if (i) assert.ok(option.route.length >= options[i - 1].route.length)
      assert.match(option.route.steps.at(-1)!.text, new RegExp(sectors[sector].name))
    }
    assert.deepEqual(rankEntrances(seat, true), [])
  }
})

test('hay una pantalla en cada extremo, orientada a la cancha y bajo la cota superior', () => {
  assert.equal(displayPositions.length, 2)
  for (const { end } of displayPositions) {
    const { point, yaw } = displayPose(end)
    assert.ok(end === 'norte' ? point.z < -90 : point.z > 90)
    assert.ok(point.y + displaySize.height / 2 < 19.75)
    assert.ok(point.x * Math.sin(yaw) + point.z * Math.cos(yaw) < 0)
  }
})
