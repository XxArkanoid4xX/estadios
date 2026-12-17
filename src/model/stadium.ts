import * as T from 'three'
import { field } from './field'
import { shell } from './shell'
import { stand } from './stands'
import { chairGeometry, makeChairs } from './seats'
import { stadiumDisplays } from './displays'
import { sectorIds, type Inventory, type Sector, type Seat } from '../data/inventory'
import { stadiumLighting } from './floodlights'
import { buildCirculation } from './circulation'
import { neighborhood } from './neighborhood'

export function buildStadium(scene: T.Scene, inventory: Inventory) {
  const { group, bays, structure, lenses } = shell()
  const { steps: circulation, plaza } = buildCirculation()
  const displays = stadiumDisplays()
  const chair = chairGeometry()
  const surroundings = neighborhood()
  scene.add(group, field(), circulation, plaza, displays.group, surroundings.group)
  const stands = sectorIds.map((id) => {
    const structure = stand(id),
      chairs = makeChairs(id, inventory[id], chair)
    scene.add(structure, chairs.mesh)
    return { id, structure, chairs }
  })
  const lighting = stadiumLighting(scene)
  const occluders = [
    structure,
    displays.mount,
    surroundings.occluder,
    ...bays.map(({ part }) => part),
    ...stands.flatMap(({ structure }) =>
      structure.children.filter((obj) => obj instanceof T.Mesh && obj.castShadow),
    ),
  ]
  scene.updateMatrixWorld(true)
  const ray = new T.Raycaster()
  function pick(camera: T.Camera, ndc: T.Vector2, active?: Sector) {
    ray.setFromCamera(ndc, camera)
    const hits = stands
      .map(({ id, structure }) => ({ id, hit: ray.intersectObject(structure.children[0], false)[0] }))
      .filter((x) => x.hit)
      .sort((a, b) => a.hit.distance - b.hit.distance)
    const first = hits[0]
    if (active) {
      const { mesh, seats } = stands.find((s) => s.id === active)!.chairs
      const seatHit = ray.intersectObject(mesh, false)[0]
      if (seatHit && (!first || seatHit.distance < first.hit.distance))
        return { sector: active, seat: seats[seatHit.instanceId!] }
    }
    if (first) return { sector: first.id }
  }
  function color(active?: Sector, chosen?: Seat, hover?: Sector, hot?: Seat) {
    stands.forEach(({ chairs }) => chairs.mark(active, chosen, hover, hot))
  }
  function dispose() {
    lighting.dispose()
    const geometries = new Set<T.BufferGeometry>()
    const materials = new Set<T.Material>()
    const textures = new Set<T.Texture>()
    scene.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      if (obj instanceof T.Mesh) {
        geometries.add(obj.geometry)
        for (const material of [obj.material].flat()) {
          materials.add(material)
          if (material.map) textures.add(material.map)
        }
      }
    })
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
    textures.forEach((texture) => texture.dispose())
  }
  return { pick, color, bays, lighting, lenses, occluders, circulation, dispose }
}
