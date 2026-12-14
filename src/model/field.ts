import * as T from 'three'
import { Batch, texture, label } from './geometry'
import { straight } from './layout'

function paintTrack(c: CanvasRenderingContext2D) {
  c.translate(1024, 2048)
  c.scale(20, 20)
  const oval = (r: number) => {
    c.beginPath()
    c.arc(0, -straight, r, Math.PI, 2 * Math.PI)
    c.arc(0, straight, r, 0, Math.PI)
    c.closePath()
  }
  oval(51)
  c.fillStyle = '#344758'
  c.fill()
  oval(49.8)
  c.fillStyle = '#b3554c'
  c.fill()
  for (let i = 8; i >= 0; i--) {
    oval(37.2 + 1.22 * i)
    c.fillStyle = i === 0 ? '#af5147' : i % 2 ? '#bd5146' : '#c45549'
    c.fill()
    c.lineWidth = i === 0 ? 0.16 : 0.085
    c.strokeStyle = '#ffded0'
    c.stroke()
  }
  for (const dir of [0, Math.PI]) {
    c.save()
    c.rotate(dir)
    c.fillStyle = '#ffe7e1'
    c.fillRect(37.2, 38, 9.76, 0.12)
    for (let j = 0; j < 8; j++) {
      c.save()
      c.translate(0, -42)
      c.rotate(-j * 0.122)
      c.fillRect(37.2 + 1.22 * j, 0, 1.22, 0.1)
      c.restore()
      c.font = 'bold .85px Arial'
      c.fillText(String(j + 1), 37.55 + j * 1.22, 39.1)
    }
    for (let i = 0; i < 4; i++) c.fillRect(-31, -65 + i * 1.22, 62, 0.08)
    c.fillStyle = '#d2ac7c'
    c.fillRect(-32, -66, 7, 6)
    c.fillRect(25, -66, 7, 6)
    c.restore()
  }
  // Alternating mowing direction and irregular grain at turf scale.
  c.fillStyle = '#387d44'
  c.fillRect(-36, -57, 72, 114)
  for (let i = 0; i < 18; i++) {
    c.fillStyle = i % 2 ? '#56a653' : '#44964b'
    c.fillRect(-34.75, -52.5 + (i * 105) / 18, 69.5, 105 / 18 + 0.01)
  }
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? '#163d1010' : '#daff9409'
    c.fillRect(-34 + (i * 68) / 12, -52.5, 68 / 12, 105)
  }
  const pix = c.getImageData(0, 0, 2048, 4096)
  let seed = 10
  for (let i = 0; i < pix.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const n = (seed >>> 27) - 16
    for (let k = 0; k < 3; k++) pix.data[i + k] += n
  }
  c.putImageData(pix, 0, 0)
  c.strokeStyle = c.fillStyle = '#faffec'
  c.lineWidth = 0.217
  const circle = (x: number, z: number, r: number, a = 0, b = 2 * Math.PI) => {
    c.beginPath()
    c.arc(x, z, r, a, b)
    c.stroke()
  }
  c.strokeRect(-34, -52.5, 68, 105)
  c.fillRect(-34, -0.08, 68, 0.16)
  circle(0, 0, 9.15)
  circle(0, 0, 0.16)
  c.fill()
  for (let i = 0; i < 2; i++) {
    c.rotate(Math.PI)
    c.strokeRect(-20.16, -52.5, 40.32, 16.5)
    c.strokeRect(-9.16, -52.5, 18.32, 5.5)
    circle(0, -41.5, 0.14)
    c.fill()
    const a = Math.asin(5.5 / 9.15)
    circle(0, -41.5, 9.15, a, Math.PI - a)
    circle(-34, -52.5, 1, 0, Math.PI / 2)
    circle(34, -52.5, 1, Math.PI / 2, Math.PI)
  }
  const edge = c.createRadialGradient(0, 0, 12, 0, 0, 51)
  edge.addColorStop(0, 'rgba(9,26,51,0)')
  edge.addColorStop(0.87, 'rgba(9,26,51,.06)')
  edge.addColorStop(1, 'rgba(9,26,51,.52)')
  oval(51)
  c.clip()
  c.scale(1, 1.85)
  c.fillStyle = edge
  c.fillRect(-52, -56, 104, 112)
}

export function field() {
  const group = new T.Group(),
    g = new Batch()
  const map = texture(2048, 4096, paintTrack)
  const plane = new T.Mesh(
    new T.PlaneGeometry(102.4, 204.8),
    new T.MeshLambertMaterial({ map, alphaTest: 0.5 }),
  )
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  group.add(plane)
  const white = '#ffffff'
  for (const s of [-1, 1]) {
    const z = 52.5 * s
    for (const x of [-3.66, 3.66]) {
      g.beam([x, 0, z], [x, 2.5, z], 0.077, white, 8)
      g.beam([x, 0, z + s * 2.2], [x, 2.44, z + s * 1.6], 0.043, white)
      for (let i = 0; i < 15; i++) {
        const y = i * 0.17
        g.beam([x, y, z], [x, y, z + s * (2.2 - y * 0.245)], 0.014, white)
      }
      for (let i = 1; i <= 10; i++)
        g.beam([x, 0, z + s * i * 0.2], [x, 2.44, z + s * i * 0.145], 0.014, white)
    }
    g.beam([-3.66, 2.44, z], [3.66, 2.44, z], 0.08, white, 8)
    for (let i = 0; i <= 44; i++) {
      const x = (i * 7.32) / 44 - 3.66
      g.beam([x, 0, z + s * 2.2], [x, 2.44, z + 1.6 * s], 0.014, white)
      g.beam([x, 2.44, z], [x, 2.44, z + 1.6 * s], 0.014, white)
    }
    for (let i = 0; i <= 15; i++) {
      const y = (2.44 * i) / 15,
        back = z + s * (2.2 - y * 0.245)
      g.beam([-3.66, y, back], [3.66, y, back], 0.013, white)
    }
    for (let i = 1; i <= 10; i++)
      g.beam([-3.66, 2.44, z + i * 0.16 * s], [3.66, 2.44, z + i * 0.16 * s], 0.013, white)
    for (const x of [-34, 34]) {
      g.beam([x, 0, z], [x, 1.6, z], 0.033, white)
      g.tri([x, 1.6, z], [x + 0.49, 1.42, z], [x, 1.23, z], '#ffe100')
    }
    for (const x of [36.6, -36.6]) {
      for (let i = -2; i <= 2; i++)
        if (s === 1)
          group.add(
            label(
              i % 2 ? 'ANTOFAGASTA' : 'ESTADIO REGIONAL  3D',
              13.7,
              0.82,
              [x, 0.48, i * 14],
              (-Math.sign(x) * Math.PI) / 2,
              i % 2 ? '#1077b4' : '#102450',
            ),
          )
    }
    // Benches alongside the technical area
    g.box([-39, 0.46, 13 * s], 0.18, 0.9, 10, '#183e68')
    group.add(label('A N T O F A G A S T A', 9.8, 0.77, [-39.11, 0.48, 13 * s], -Math.PI / 2))
    for (let j = -5; j <= 5; j += 2) {
      g.box([-39, 1.04, 13 * s + j], 0.08, 2.08, 0.075, '#a2b5c9')
      g.beam([-39, 1.32, 13 * s + j], [-37.34, 2.03, 13 * s + j], 0.055, '#c6d4dc')
    }
    g.box([-38.2, 2.08, 13 * s], 1.8, 0.12, 10, '#4c9ec6')
    for (let j = -7; j <= 7; j++) g.box([-38.4, 0.53, 13 * s + j * 0.62], 0.5, 0.6, 0.5, '#184b9e')
  }
  const goals = g.mesh()
  goals.castShadow = true
  group.add(goals)
  return group
}
