import * as T from './three.module.min.js'

const tau = Math.PI * 2
const ivory = 0xfff1cc, stone = 0xd7bba2, deep = 0x25445b, timber = 0x834c38
const walls = [0xff7151, 0xffb637, 0x65ceba, 0xffefcf, 0x559aca, 0xf69084]
const tiles = [0xc44432, 0xe15d35, 0x475976]
const plaster = new T.MeshLambertMaterial({ flatShading: true })
const water = new T.MeshBasicMaterial({ color: 0x53c6ce, transparent: true, opacity: .76 })
const sparkle = new T.MeshBasicMaterial({ transparent: true, opacity: .48 })

function wedge() {
  const shape = new T.Shape()
  shape.moveTo(-.5, 0)
  shape.lineTo(.5, 0)
  shape.lineTo(0, 1)
  shape.closePath()
  return new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5)
}

const box = new T.BoxGeometry()
const roof = wedge()
const round = new T.CylinderGeometry(1, 1, 1, 24)
const pyramid = new T.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4)
const spire = new T.ConeGeometry(1, 1, 8)
const leaf = new T.IcosahedronGeometry(1, 1)

// Build in facade coordinates. Batch the entire waterfront by geometry.
function assembly(parent, material = plaster) {
  const batches = new Map()
  function frame(angle = 0, radius = 0) {
    const s = Math.sin(angle), c = Math.cos(angle)
    return (shape, color, x, y, z, w, h, d = w, turn = 0) => {
      const matrix = new T.Matrix4().makeRotationY(angle + turn)
      matrix.scale(new T.Vector3(w, h, d))
      matrix.setPosition(c * x + s * (radius + z), y, c * (radius + z) - s * x)
      if (!batches.has(shape)) batches.set(shape, [])
      batches.get(shape).push([matrix, new T.Color(color)])
    }
  }
  function mount() {
    for (const [geometry, items] of batches) {
      const mesh = new T.InstancedMesh(geometry, material, items.length)
      mesh.castShadow = mesh.receiveShadow = material === plaster
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      parent.add(mesh)
    }
  }
  return { frame, mount }
}

export function sea(parent, rnd) {
  const surface = new T.Mesh(box, water)
  surface.scale.set(1800, .1, 1800)
  surface.position.y = -.05
  surface.renderOrder = -1
  parent.add(surface)
  const ripples = assembly(parent, sparkle)
  const add = ripples.frame()
  for (let i = 0; i < 1600; i++) {
    const x = rnd() * 80 - 40, z = rnd() * 80 - 40
    add(box, i % 4 ? 0xc3fffb : 0x259dab, x, .012, z, .08 + rnd() ** 3 * .65, .006, .032, .56)
  }
  ripples.mount()
  return time => {
    sparkle.opacity = .42 + Math.sin(time * .0016) * .12
    parent.position.x = Math.sin(time * .0006) * .32
  }
}

function house(add, color, tile, floors, width) {
  const eaves = .44 + floors * .79
  add(box, color, 0, (.4 + eaves) / 2, 0, width, eaves - .4, 1.24)
  add(box, stone, 0, .48, 0, width + .04, .16, 1.28)
  add(box, ivory, 0, eaves, 0, width + .08, .11, 1.32)
  add(roof, color, 0, eaves, 0, width, .59, 1.24)
  add(roof, tile, 0, eaves + .05, 0, width + .18, .66, 1.43)
  add(roof, color, 0, eaves + .05, .716, width - .04, .54, .012)
  add(box, deep, 0, eaves + .21, .729, .14, .16, .025)
  add(box, ivory, -.31, eaves + .48, -.35, .19, .72, .19)
  add(box, tile, -.31, eaves + .86, -.35, .24, .1, .24)
  for (let floor = 0; floor < floors; floor++) {
    const y = .88 + floor * .79
    for (const side of [-1, 1]) {
      const x = side * width * .235
      const door = !floor && side === -1
      add(box, ivory, x, y - (door ? .12 : 0), .63, .34, door ? .71 : .46, .06)
      add(box, door ? timber : deep, x, y - (door ? .14 : 0), .666, .23, door ? .65 : .35, .035)
      if (!door) add(box, ivory, x, y - .23, .68, .39, .07, .15)
      add(box, deep, side * width / 2, y, .21, .035, .33, .2)
    }
    if (floor === 1) {
      add(box, ivory, 0, y - .32, .77, width * .89, .09, .38)
      for (let j = -3; j <= 3; j++) add(box, deep, j * width * .13, y - .17, .94, .035, .27, .035)
      add(box, deep, 0, y - .03, .94, width * .84, .04, .04)
    }
  }
}

function waterfront(parent, count, level, seed, tint) {
  const { frame, mount } = assembly(parent)
  const add = frame()
  const radius = 1.95 + count * .15
  add(round, 0x328fa4, 0, .018, 0, radius + .26, .03)
  add(round, 0x92e6df, 0, .041, 0, radius + .09, .02)
  add(round, 0x897570, 0, .2, 0, radius, .36)
  add(round, ivory, 0, .38, 0, radius + .05, .1)
  const heading = .56 + Math.sin(seed) * .43
  const quay = frame(heading, radius)
  for (let i = 0; i < 9; i++) quay(box, timber, 0, .27, i * .125, .8, .12, .114)
  for (const sign of [-1, 1]) {
    for (const z of [.2, .95]) quay(round, timber, sign * .37, .25, z, .063, .5)
  }
  // Fill the rear crescent first, leaving a gap for the landing.
  const lots = count <= 5 ? 7 : count <= 8 ? 10 : 13
  for (let i = 0; i < lots; i++) {
    const slot = (i % 2 ? -1 : 1) * Math.ceil(i / 2)
    const plot = frame(heading + Math.PI + slot * tau / lots, radius - 1.08)
    if (i < count) {
      const floors = 1 + (seed + i * 7) % 3 + Number(level > 2 && i % 3 === 0)
      house(plot, i % 4 ? walls[(seed + i * 5) % walls.length] : tint,
        tiles[(seed + i) % 3], floors, 1.25)
    } else {
      plot(round, timber, 0, .76, 0, .065, .74)
      plot(leaf, i % 2 ? 0x47996a : 0x83ba53, 0, 1.37, 0, .32, .65 + .25 * Math.sin(i), .32)
    }
  }
  const height = 2.95 + level * .63
  const square = seed % 3 === 1
  const lighthouse = seed % 3 === 2
  const shaft = square ? box : round
  const width = square ? 1.18 : .61
  add(shaft, ivory, 0, height / 2 + .2, 0, width, height - .4)
  if (lighthouse) {
    for (let y = .95; y < height - 1.25; y += 1.25) add(round, 0xe14b37, 0, y, 0, .62, .52)
  }
  add(shaft, lighthouse ? deep : tint, 0, height - .56, 0, width * 1.035, .9)
  add(shaft, stone, 0, height - 1.06, 0, width * 1.1, .14)
  const sides = square ? 4 : 8
  for (let i = 0; i < sides; i++) {
    const face = frame(i * tau / sides, .63)
    for (const x of square ? [-.22, .22] : [0]) {
      face(box, lighthouse ? 0xffdc70 : deep, x, height - .54, 0, .23, .47, .05)
    }
    if (square) {
      for (let y = 1; y < height - 1.5; y += .87) face(box, deep, 0, y, -.04, .16, .37, .04)
    }
  }
  add(shaft, ivory, 0, height, 0, width * 1.16, .19)
  add(square ? pyramid : spire, lighthouse ? deep : tiles[seed % 2], 0, height + .6, 0, square ? 1.08 : .85, 1.2)
  add(round, timber, 0, height + 1.45, 0, .032, .78)
  mount()
  return { radius, height }
}

export function town(group, tint, seed, rnd, agents) {
  const land = new T.Group(), boat = new T.Group()
  const reflection = new T.Group()
  reflection.scale.y = -.48
  group.add(reflection)
  group.add(land, boat)
  const craft = assembly(boat)
  const add = craft.frame()
  add(leaf, timber, 0, .09, 0, .53, .16, .22)
  add(box, deep, 0, .63, 0, .035, 1.1, .035)
  add(roof, ivory, -.18, .31, 0, .41, .83, .035)
  add(roof, tint, .21, .31, 0, .34, .6, .035)
  craft.mount()
  const flag = new T.InstancedMesh(box, plaster, 1)
  flag.setMatrixAt(0, new T.Matrix4().makeScale(.62, .32, .06).setPosition(.31, 0, 0))
  group.add(flag)
  let radius, height, stage, until = 0, attention = false
  function paint(color) {
    flag.setColorAt(0, new T.Color(color))
    flag.instanceColor.needsUpdate = true
  }
  paint(tint)
  function grow(modules) {
    const count = Math.min(12, 2 + Math.floor(Math.sqrt(modules / 2)))
    const level = Math.min(6, Math.floor(Math.log2(1 + modules / 10)))
    const key = count + ':' + level
    if (stage === key) return
    stage = key
    for (const mesh of land.children) mesh.dispose()
    land.clear()
    const layout = waterfront(land, count, level, seed, tint)
    // A compressed mirror below the translucent sea shares the instance buffers.
    for (const mesh of reflection.children) mesh.dispose()
    reflection.clear()
    for (const mesh of land.children) {
      const mirror = new T.InstancedMesh(mesh.geometry, plaster, 0)
      mirror.instanceMatrix = mesh.instanceMatrix
      mirror.instanceColor = mesh.instanceColor
      mirror.count = mesh.count
      reflection.add(mirror)
    }
    radius = layout.radius
    height = layout.height
    flag.position.y = height + 1.65
  }
  function trigger(event, now) {
    if (attention && now < until && event.kind !== 'attention') return
    attention = event.kind === 'attention'
    until = now + (attention ? 4000 : 2000)
    paint(attention ? 0xff2424 : agents[event.source])
  }
  const phase = rnd() * tau
  function animate(now, reduced) {
    const t = reduced ? 0 : now / 1000
    const a = phase + t * .13
    const distance = radius + 1.38
    reflection.position.x = .055 * Math.sin(t * 2.7 + phase)
    boat.position.set(distance * Math.sin(a), .04 + .04 * Math.sin(2 * t), distance * Math.cos(a))
    boat.rotation.set(0, a, .065 * Math.sin(t * 2.4))
    if (until && (now >= until || reduced)) {
      until = 0
      paint(tint)
    }
    flag.scale.setScalar(until ? 1.65 + .32 * Math.sin(8 * t) : 1)
    flag.rotation.y = .56 + .22 * Math.sin(t * 3)
  }
  return { grow, animate, trigger, top: () => height + 1.94 }
}
