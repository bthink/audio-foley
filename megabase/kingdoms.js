import * as T from './three.module.min.js'
import { settlement } from './territory.js'

const tau = 2 * Math.PI
const { sin, cos } = Math
const oak = 0x71442d, plaster = 0xffe6b1, stone = 0xc3b9a1, gold = 0xffc247
const shapes = {
  box: new T.BoxGeometry(),
  disk: new T.CylinderGeometry(1, 1, 1, 32),
  spire: new T.ConeGeometry(1, 1, 8),
  rock: new T.DodecahedronGeometry(1),
  light: new T.BoxGeometry(),
}
const matte = new T.MeshLambertMaterial({ flatShading: true })
const bright = new T.MeshBasicMaterial()
const transform = new T.Object3D(), paint = new T.Color()

// Reuse instance buffers for moving figures as well as static scenery.
function batch(parent, capacity = 0) {
  const meshes = new Map()
  function put(shape, color, x, y, z, w, h, d = w, yaw = 0, roll = 0) {
    let mesh = meshes.get(shape)
    if (!mesh) {
      mesh = new T.InstancedMesh(shapes[shape], shape === 'light' ? bright : matte, capacity || 512)
      mesh.count = 0
      mesh.castShadow = mesh.receiveShadow = shape !== 'light'
      mesh.frustumCulled = !capacity
      meshes.set(shape, mesh)
      parent.add(mesh)
    }
    transform.position.set(x, y, z)
    transform.rotation.set(0, yaw, roll, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    mesh.setMatrixAt(mesh.count, transform.matrix)
    mesh.setColorAt(mesh.count++, paint.setHex(color))
  }
  return {
    put,
    begin() { for (const mesh of meshes.values()) mesh.count = 0 },
    end() {
      for (const mesh of meshes.values()) {
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
    },
  }
}

export function continent(parent, sun, sky) {
  batch(parent).put('box', 0x83a957, 0, -.11, 0, 1200, .2, 1200)
  return time => {
    const day = .5 + .5 * cos(time * tau / 240000)
    sun.intensity = .18 + 2.2 * day
    sky.intensity = .65 + 1.15 * day
    sky.color.setRGB(.38 + .62 * day, .52 + .46 * day, 1)
  }
}

export function caravan(parent, a, b, tint) {
  const road = new T.Group(), wagon = new T.Group()
  parent.add(road)
  road.position.copy(a)
  road.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
  const length = a.distanceTo(b)
  const { put } = batch(road, 8)
  put('box', 0xd7ae72, 0, .038, length / 2, .45, .012, length - 6.5)
  road.add(wagon)
  const add = batch(wagon, 8).put
  add('box', oak, 0, .17, 0, .31, .12, .48)
  add('box', tint, 0, .32, 0, .3, .2, .42)
  add('rock', plaster, 0, .42, 0, .17, .11, .26)
  for (const x of [-.17, .17]) for (const z of [-.15, .15]) add('rock', 0x412f29, x, .13, z, .045, .12, .12)
  return (time, i) => {
    const t = time / 4400 + i * 2
    wagon.position.set(0, .04 + .012 * sin(t * 43), length / 2 + (length / 2 - 3.32) * cos(t))
    wagon.rotation.y = sin(t) > 0 ? Math.PI : 0
  }
}

const lands = [
  [0x9aba54, 0xc54c29, 0x387845], [0xd5e6db, 0x416687, 0x226458],
  [0xe3bd74, 0x139792, 0x728839], [0x669952, 0x275958, 0x185745],
  [0x979981, 0x843740, 0x44583e], [0xaccc79, 0x3664aa, 0x58823a],
]

export function kingdom(parent, tint, seed, colors, random, clear) {
  const [grass, roof, pine] = lands[(seed ^ (seed >>> 8)) % lands.length]
  const terrain = batch(parent).put
  const buildings = new T.Group()
  parent.add(buildings)
  const moving = batch(parent, 160)
  const rnd = random(seed)
  terrain('disk', grass, 0, 0, 0, 4.65, .05)
  terrain('disk', 0xdab379, 0, .026, 0, 2.76, .02)
  terrain('disk', grass, 0, .035, 0, 2.29, .012)
  terrain('box', 0xdab379, 0, .044, 1.95, .53, .012, 3.6)
  for (let i = 0; i < 54; i++) {
    const a = rnd() * tau, r = 3.65 + rnd() * .91
    const x = r * sin(a), z = r * cos(a), h = .46 + rnd() * .84
    if (z > 0 && Math.abs(x) < 1.65) continue
    if (i % 5 === 0) terrain('rock', stone, x, .11, z, .24, .26, .21)
    else {
      terrain('box', oak, x, .19, z, .09, .38)
      for (let j = 0; j < 2; j++) terrain('spire', j ? pine : 0x326443, x, h * (.52 + j * .28), z, h * (.29 - j * .06), h * .7)
    }
  }
  terrain('box', 0x9e6637, 1.02, .04, 3.62, 1.05, .035, .91)

  let finished, progress, site, height, warning = false, agent = tint
  let rush = 0, clock = 0, previous = 0
  const started = {}
  function build() {
    clear(buildings)
    const add = batch(buildings).put
    const level = Math.floor(finished / 7)
    height = .68 + level * .31
    add('disk', level < 2 ? oak : stone, 0, height / 2, 0, .66, height)
    add('spire', roof, 0, height + .42, 0, .83, .91)
    add('box', oak, 0, height + 1, 0, .045, .82)
    add('box', oak, 0, .29, .65, .32, .56, .09)
    for (let i = 0; i < 8; i++) {
      const a = i * tau / 8
      add('light', gold, .645 * sin(a), height - .16, .645 * cos(a), .11, .18, .04, a)
      if (i % 2 && level >= 2) {
        const x = .76 * sin(a), z = .76 * cos(a)
        add('disk', stone, x, height * .38, z, .21, height * .76)
        add('spire', roof, x, height * .76 + .25, z, .28, .56)
      }
    }
    // Alternate upgrades around the square. Leave the southern approach open.
    for (let i = 0; i < 10; i++) {
      const a = (1 + (i * 3) % 10) * tau / 11
      const x = 1.69 * sin(a), z = 1.69 * cos(a)
      const floors = Math.ceil((finished - i) / 10)
      if (i === finished % 10) site = { x, z, y: floors ? .52 + floors * .22 + (i % 3) * .075 : 0 }
      if (!floors) continue
      const h = .21 + floors * .22 + (i % 3) * .075
      add('box', floors > 1 ? plaster : 0xc69156, x, h / 2, z, .61, h, .55)
      for (const side of [-1, 1]) {
        add('box', i % 3 ? roof : 0x9f542d, x + side * .18, h + .13, z, .49, .08, .7, 0, -side * .68)
        add('box', oak, x + side * .28, h / 2, z + .28, .056, h, .05)
        add('light', gold, x + side * .16, h - .14, z + .28, .105, .13, .02)
      }
      add('box', oak, x, .17, z + .28, .14, .31, .04)
      add('box', stone, x + .19, h + .22, z - .12, .11, .45)
    }
    for (let i = 0; i < Math.min(31, finished - 10); i++) {
      const a = (1 + i * 13 % 31) * tau / 32
      const x = 3.05 * sin(a), z = 3.05 * cos(a)
      const h = level >= 3 ? .49 : .32
      add('box', level >= 3 ? stone : oak, x, h / 2, z, .62, h, .16, a)
      add('box', level >= 3 ? stone : oak, x, h, z, .22, .21, .19, a)
      if (i % 6 === 0) {
        add('disk', stone, x, .46, z, .23, .92)
        add('spire', roof, x, 1.15, z, .31, .57)
      }
    }
    if (level >= 3) {
      for (const side of [-1, 1]) {
        add('disk', stone, side * .47, .6, 3.04, .22, 1.2)
        add('spire', roof, side * .47, 1.48, 3.04, .31, .62)
      }
      add('box', stone, 0, 1, 3.04, .93, .26, .29)
      add('box', tint, 0, 1, 3.2, .22, .32, .04)
    }
    add('disk', plaster, -1, .41, 3.55, .28, .82)
    add('spire', roof, -1, 1, 3.55, .4, .45)
  }
  function animate(time, reduced) {
    const dt = Math.min(100, time - previous) / 1000
    previous = time
    if (!reduced) clock += dt * (time < rush ? 1.85 : 1)
    const t = clock + seed % 43
    const age = kind => reduced ? Infinity : (time - (started[kind] ?? -Infinity)) / 1000
    const put = moving.put
    moving.begin()
    const banner = warning ? 0xff2020 : time < rush ? agent : tint
    for (let i = 0; i < 6; i++) {
      put('light', banner, .05 + i * .09, height + 1.25, .055 * sin(t * 5 - i), .097, .29, .046)
    }
    for (const side of [-1, 1]) {
      put('box', oak, side * .4, .45, 3.32, .075, .87)
      put('light', warning ? 0xff2020 : gold, side * .4, .87, 3.32, .14, .2 + .055 * sin(t * 10), .14)
    }
    if (warning) {
      put('light', 0xff2020, 0, height + 1.96, 0, .18, .51)
      put('light', 0xff2020, 0, height + 1.56, 0, .18, .14)
    }
    for (let i = 0; i < 4; i++) {
      const a = t * 1.4 + i * tau / 4
      put('box', plaster, -1 + .34 * cos(a), .81 + .34 * sin(a), 3.87, .64, .1, .05, 0, a)
    }
    // Stagger the rows so a farmer works across the field at harvest.
    const season = t % 28
    for (let i = 0; i < 12; i++) {
      const growth = Math.min(1, ((season + 7 - i * .5) % 28) / 17)
      const crop = growth < .5 ? 0x70973b : growth < .83 ? 0xb9bf43 : gold
      put('box', crop, .58 + i * .08, .07 + growth * .12, 3.62, .068, .025 + growth * .24, .85)
    }
    const harvesting = season >= 21 && season < 27
    const farmX = harvesting ? .58 + (season - 21) * .16 : .58 - 1.45 * Math.abs(sin((season + 1) * Math.PI / 22))
    person(farmX, .04, 4.13, plaster, t * 7)
    if (season < 10) put('box', gold, farmX, .5, 4.13, .22, .15, .23)
    const { x, y, z } = site
    const deck = y + .09 + progress * .45
    put('box', oak, x, deck, z, .84, .06, .82)
    for (const dx of [-.36, .36]) for (const dz of [-.35, .35]) {
      put('box', 0xd59953, x + dx, deck / 2 + .08, z + dz, .055, deck + .16)
    }
    for (let i = 0; i < 4; i++) {
      const load = (t / 4 + i * .25) % 1
      put('box', 0xc98b46, x - .33, .09 + load * deck, z + .39, .21, .075, .12)
    }
    if (!y) put('box', plaster, x, deck / 2, z, .6, deck, .55)
    function person(px, py, pz, color, phase) {
      const bob = .018 * Math.abs(sin(phase))
      put('box', color, px, py + .18 + bob, pz, .15, .16, .14)
      put('rock', 0xffca93, px, py + .31 + bob, pz, .079, .083)
      put('spire', color, px, py + .4 + bob, pz, .115, .12)
      for (const side of [-1, 1]) put('box', oak, px + .044 * side, py + .07, pz + .045 * side * sin(phase), .06, .13)
    }
    person(x, deck, z, time < rush ? agent : tint, t * 6)
    put('box', oak, x + .16, deck + .32, z, .065, .38, .06, 0, sin(t * 6))
    const sparks = age('build')
    if (sparks < 2) for (let i = 0; i < 12; i++) {
      const f = (sparks * 2 + i / 12) % 1
      put('light', gold, x + f * .6 * sin(i * 4), deck + .7 * sin(f * Math.PI), z + f * .6 * cos(i * 4), .065, .075)
    }
    const population = Math.min(16, 3 + Math.floor(finished / 3))
    for (let i = 0; i < population; i++) {
      const a = t * (i % 2 ? .33 : -.27) + i * 2.4
      const r = i % 2 ? 2.41 : 2.65
      const px = r * sin(a), pz = r * cos(a)
      person(px, .045, pz, [tint, roof, plaster, pine][i % 4], t * 9 + i)
      if (i % 3 === 0) put('box', gold, px, .49, pz, .21, .12, .17, a)
    }
    // Deliveries also run when the project is idle.
    const delivery = age('tool-post')
    const f = delivery < 3 ? delivery / 3 : (t % 9) / 9
    const r = 3.68 - 2.74 * sin(f * Math.PI)
    person(0, .06, r, delivery < 3 ? agent : oak, t * 10)
    if (f < .5) put('box', oak, 0, .5, r, .34, .15, .22)
    for (const kind of ['start', 'complete']) {
      const p = age(kind) / 3
      if (p >= 1) continue
      const a = (kind === 'start' ? p : 1 - p) * tau
      const px = 2.52 * sin(a), pz = 2.52 * cos(a)
      put('box', oak, px, .27, pz, .47, .24, .21, a)
      person(px, .34, pz, agent, t * 12)
    }
    if (age('tool-pre') < 2) {
      const a = age('tool-pre') * Math.PI
      for (let i = 0; i < 9; i++) put('light', agent, 2.5 * sin(a - i * .08), .55, 2.5 * cos(a - i * .08), .1, .1)
    }
    const celebration = Math.min(age('complete'), age('upgrade'))
    if (celebration < 3) for (let i = 0; i < 16; i++) {
      const a = tau * i / 16, radius = .75 + celebration * .65
      put('light', i % 2 ? agent : gold, radius * sin(a), height + sin(celebration * Math.PI / 3), radius * cos(a), .085, .14, .05, a, t * 4)
    }
    const flight = t % 21
    if (flight < 9) for (let i = 0; i < 5; i++) {
      for (const side of [-1, 1]) put('box', plaster, flight - 4.5 - i * .37, 2.8 + .23 * cos(t + i), i * .42 + side * .11, .26, .04, .09, Math.PI / 2, side * sin(t * 9))
    }
    moving.end()
  }
  return {
    animate, top: () => height + (warning ? 2.2 : 1.42),
    setWarning(value) { warning = value },
    grow(modules) {
      const next = settlement(modules)
      progress = next.progress
      if (finished === next.finished) return
      if (finished !== undefined) started.upgrade = previous
      finished = next.finished
      build()
    },
    trigger(event, time) {
      agent = colors[event.source] ?? tint
      started[event.kind] = time
      rush = time + 3500
    },
  }
}
