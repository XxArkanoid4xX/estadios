import { Color, HemisphereLight, DirectionalLight, Scene, SpotLight, Vector3 } from 'three'
import type { Point } from './layout'
import type { SunReading } from '../solar/position'

export const fixturePositions: Point[] = [
  [-70, 40, -83],
  [70, 40, -83],
  [-70, 40, 83],
  [70, 40, 83],
]
const skyDay = new Color('#dceeff'),
  skyNight = new Color('#131e3a'),
  skyDusk = new Color('#db9a76')
const neutral = new Vector3(90, 155, -72)

export function stadiumLighting(scene: Scene) {
  const lowResolution = globalThis.matchMedia?.('(max-width: 760px)').matches
  const sun = new DirectionalLight(0xfff5e6, 2.08)
  sun.position.copy(neutral)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -143,
    right: 143,
    bottom: -143,
    top: 143,
    near: 10,
    far: 445,
  })
  sun.shadow.mapSize.setScalar(lowResolution ? 1024 : 2048)
  sun.shadow.normalBias = 0.14
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 3

  const ambient = new HemisphereLight(0xf5fbff, 0x849aca, 1.85)
  const wash = new HemisphereLight(0xb8d6ff, 0x425986, 0)
  const lamps = fixturePositions.map(([x, y, z], i) => {
    const light = new SpotLight(0xe6efff, 0, 235, i === 0 || i === 3 ? 0.56 : 0.66, 0.78, 1.3)
    light.position.set(x, y, z)
    light.target.position.set(x * 0.22, 0, z * 0.31)
    // Two opposing towers provide shadows. The other two fill the field.
    light.castShadow = i === 0 || i === 3
    light.shadow.mapSize.setScalar(lowResolution ? 512 : 1024)
    light.shadow.camera.near = 6
    light.shadow.camera.far = 162
    light.shadow.autoUpdate = false
    light.shadow.bias = -0.00035
    light.shadow.normalBias = 0.16
    scene.add(light, light.target)
    return light
  })
  scene.add(sun, ambient, wash)
  let lastPower = -1

  function apply(reading: SunReading, enabled: boolean, power: number) {
    const daylight = enabled ? reading.daylight : 1
    const sunUp = !enabled || reading.altitude > 0
    if (enabled) sun.position.set(...reading.direction).multiplyScalar(217)
    else sun.position.copy(neutral)
    sun.intensity = enabled ? 2.95 * reading.direct : 2.08
    sun.color.set(enabled && reading.altitude < 18 ? '#ffd3a4' : '#fff6e9')
    sun.visible = sunUp
    ambient.intensity = enabled ? 0.19 + 1.14 * daylight : 1.85
    wash.intensity = 1.12 * power
    for (const lamp of lamps) {
      lamp.visible = power > 0.005
      lamp.intensity = (lamp.castShadow ? 620 : 455) * power
      // Fixture shadow geometry only changes when the lamps are activated.
      if (power > 0.005 && lastPower <= 0.005) lamp.shadow.needsUpdate = true
    }
    lastPower = power
    sun.shadow.needsUpdate = sunUp
    const sky = skyNight.clone().lerp(skyDay, daylight)
    if (enabled) sky.lerp(skyDusk, Math.max(0, 1 - Math.abs(reading.altitude - 2) / 13) * 0.59)
    return { sky, daylight }
  }
  return {
    apply,
    refreshGeometry() {
      for (const lamp of lamps) if (lamp.visible) lamp.shadow.needsUpdate = true
    },
    dispose() {
      sun.shadow.dispose()
      lamps.forEach((l) => l.shadow.dispose())
    },
  }
}
