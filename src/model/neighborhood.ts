import { Group } from 'three'
import { Batch } from './geometry'

const roadLevel = -0.35
const frontages = [
  { side: -1, center: 123, width: 18, lanes: 4, lengths: [15, 24, 18, 25, 21, 17, 23], heights: [5, 8, 7, 6, 11, 5, 6] },
  { side: 1, center: 120, width: 11, lanes: 2, lengths: [13, 18, 21, 17, 24, 18, 16], heights: [4, 7, 5, 8, 7, 5, 4] },
] as const

export function neighborhood() {
  const group = new Group()
  const ground = new Batch()
  const buildings = new Batch()
  for (const { side, center, width, lanes, lengths, heights } of frontages) {
    const axis = side * center
    const curb = side * (center + width / 2)
    ground.box([axis, roadLevel, 0], width, 0.17, 232, '#4e5356')
    for (const edge of [-1, 1]) {
      ground.box([axis + edge * (width / 2 + 2.15), roadLevel + .06, 0], 4.25, .27, 232, '#ada89e')
    }
    ground.box([axis, roadLevel + .1, 0], .16, .025, 224, '#c4ac6a')
    for (let lane = 1; lane < lanes; lane++) {
      if (lane === lanes / 2) continue
      const x = axis + width * (lane / lanes - .5)
      for (let z = -106; z <= 107; z += 9) {
        ground.box([x, roadLevel + .1, z], .115, .025, 4.4, '#cbcac0')
      }
    }

    let start = -104
    for (const [index, length] of lengths.entries()) {
      const depth = index % 2 === 0 ? 15 : 12
      const height = heights[index]
      const x = curb + side * (5.4 + depth / 2)
      const z = start + length / 2
      const facade = curb + side * 5.4
      const color = ['#bcb4a4', '#c7bfaf', '#978f84', '#a4998d'][index % 4]
      ground.box([x, roadLevel - .01, z], depth + 3.8, .18, length + 5.2, '#a09688')
      buildings.box([x, roadLevel + height / 2, z], depth, height, length, color)
      buildings.box([x, roadLevel + height, z], depth + .42, .32, length + .42, '#817a71')
      for (let floor = 1.5; floor < height - .6; floor += 2.65) {
        for (let window = start + 2.3; window < start + length - 1.3; window += 3.45) {
          buildings.box([facade - side * .06, roadLevel + floor, window], .16, 1.12, 1.68, '#545b60')
        }
      }
      start += length + (index === 2 ? 17 : 4.5)
    }
  }

  const surface = ground.mesh()
  const volumes = buildings.mesh()
  surface.receiveShadow = true
  volumes.receiveShadow = true
  group.name = 'Angamos y Galleguillos Lorca, entorno referencial'
  group.add(surface, volumes)
  return { group, occluder: volumes }
}
