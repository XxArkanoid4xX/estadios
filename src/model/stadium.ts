import * as T from 'three'
import { field } from './field'
import { shell } from './shell'
import { stand } from './stands'
import { makeChairs } from './seats'
import { sectorIds, type Inventory, type Sector, type Seat } from '../data/inventory'
import { stadiumLighting } from './floodlights'
import { buildCirculation } from './circulation'

export function buildStadium(scene: T.Scene, inventory: Inventory) {
  const { group, bays, structure, lenses } = shell()
  const circulation = buildCirculation()
  scene.add(group, field(), circulation)
  const stands = sectorIds.map((id) => {
    const structure = stand(id),
      chairs = makeChairs(id, inventory[id])
    scene.add(structure, chairs.mesh)
    return { id, structure, chairs }
  })
  const lighting = stadiumLighting(scene)
  const occluders = [
    structure,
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
    if (!first) return
    if (first.id !== active) return { sector: first.id }
    const { mesh, seats } = stands.find((s) => s.id === active)!.chairs
    const seatHit = ray.intersectObject(mesh, false)[0]
    return { sector: active, seat: seatHit ? seats[seatHit.instanceId!] : undefined }
  }
  function color(active?: Sector, chosen?: Seat, hover?: Sector, hot?: Seat) {
    stands.forEach(({ chairs }) => chairs.mark(active, chosen, hover, hot))
  }
  function dispose() {
    lighting.dispose()
    scene.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.map?.dispose()
        obj.material.dispose()
      }
    })
  }
  return { pick, color, bays, lighting, lenses, occluders, circulation, dispose }
}
