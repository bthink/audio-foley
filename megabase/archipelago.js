import * as T from './three.module.min.js'

const tau = Math.PI * 2
const stone = 0x72627a, cream = 0xffe6b5, wood = 0x733e38, slate = 0x304366
const turf = 0x94cb53, water = 0x48d9ec
const paint = new T.MeshLambertMaterial({ flatShading: true })
const shapes = {
  box: new T.BoxGeometry(),
  rock: new T.IcosahedronGeometry(1),
  puff: new T.IcosahedronGeometry(1, 1),
  cone: new T.ConeGeometry(1, 1, 8),
  drum: new T.CylinderGeometry(1, 1, 1, 12),
  cliff: new T.CylinderGeometry(1, .34, 1, 10),
}

// Share geometry across projects and batch stationary details by shape.
function model(parent, material = paint) {
  const batches = new Map()
  const transform = new T.Object3D()
  function add(shape, color, x, y, z, w, h, d = w, angle = 0) {
    if (!batches.has(shape)) batches.set(shape, [])
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.y = angle
    transform.updateMatrix()
    batches.get(shape).push([transform.matrix.clone(), new T.Color(color)])
  }
  function mount() {
    for (const [shape, items] of batches) {
      const mesh = new T.InstancedMesh(shapes[shape], material, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      parent.add(mesh)
    }
  }
  return { add, mount }
}

const haze = new T.MeshBasicMaterial({ transparent: true, opacity: .43, depthWrite: false })

export function clouds(group, rnd) {
  const { add, mount } = model(group, haze)
  for (let i = 0; i < 55; i++) {
    const a = i * 2.4, r = 9 + rnd() * 65
    const x = r * Math.cos(a), z = r * Math.sin(a)
    const y = -14 + rnd() * 8
    for (let j = -3; j <= 3; j++) {
      const size = (4 - Math.abs(j)) * (.5 + rnd() * .5)
      add('puff', 0xfffaf7, x + j * 1.8, y, z + rnd(), size * 1.34, size * .62, size)
    }
  }
  mount()
  return time => { group.rotation.y = time * .000009 }
}

function airship(group, color) {
  const { add, mount } = model(group)
  add('puff', cream, 0, 0, 0, .87, .4, .4)
  for (const sign of [-1, 1]) {
    add('puff', color, sign * .37, 0, 0, .28, .395, .395)
    add('box', wood, sign * .2, -.4, 0, .04, .33, .05)
  }
  add('box', wood, 0, -.55, 0, .56, .19, .27)
  add('box', color, -.77, .12, 0, .28, .38, .08)
  mount()
}

export function island(group, tint, seed, rnd, agents) {
  const land = new T.Group(), sails = new T.Group(), ship = new T.Group()
  group.add(land, ship)

  airship(ship, tint)
  const { add, mount } = model(land)
  const roof = [0xdf5541, 0x327599, 0x9c4564, 0x287a76][seed % 4]
  add('cliff', stone, 0, -.65, 0, 3.55, 2.8)
  add('drum', 0x629142, 0, .79, 0, 3.64, .37)
  add('drum', turf, 0, .99, 0, 3.69, .14)
  for (let i = 0; i < 28; i++) {
    const a = tau * i / 28
    const r = 2.7 + rnd() * .54
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    const h = .65 + rnd() * 1.24
    add('rock', [stone, 0x957888, 0x544e68][i % 3], x, .69 - h, z, .84, h, .84, a)
    if (z > 0 && Math.abs(x) < .85) continue
    add('rock', i % 3 ? 0x77ae42 : turf, x, .89, z, .73, .32, .76)
    const size = .32 + rnd() * .64
    add('drum', wood, x, 1.26, z, .065, .56)
    if (i % 4) {
      add('cone', i % 2 ? 0x16745a : 0x398952, x, 1.34 + size * .65, z, size * .48, size * 1.6)
      add('cone', 0x54a75d, x, 1.34 + size, z, size * .37, size * 1.18)
    } else add('rock', tint, x, 1.62, z, .44, .53)
  }
  // A spring feeds the cascade over the open edge of the meadow.
  add('puff', water, 0, 1.06, 2.55, .81, .08, 1.04)
  add('box', water, 0, 1.07, 3.36, .86, .12, 1.21)
  for (let i = -3; i <= 3; i++) {
    const h = 3.6 + rnd() * 1.86
    add('box', i % 3 ? water : 0xc3ffff, i * .13, 1.12 - h / 2, 3.91, .136, h, .17)
    add('rock', 0xe6ffff, i * .14, 1.11, 3.93, .12, .09)
  }
  for (let i = 0; i < 45; i++) {
    const a = rnd() * tau, r = 2.42 + rnd() * .5
    if (Math.sin(a) > .92) continue
    add('rock', i % 2 ? cream : 0xff985b, Math.cos(a) * r, 1.11, Math.sin(a) * r, .075, .1)
  }
  mount()

  const windmill = new T.Group()
  land.add(windmill)
  const mill = model(windmill)
  mill.add('drum', cream, -1.6, 1.84, .64, .47, 1.6)
  mill.add('cone', roof, -1.6, 2.98, .64, .64, .78)
  mill.mount()
  windmill.add(sails)
  sails.position.set(-1.6, 2.51, 1.21)
  const blades = model(sails)
  blades.add('box', wood, 0, 0, 0, .07, 2.28, .08)
  blades.add('box', wood, 0, 0, 0, 2.28, .07, .08)
  for (const side of [-1, 1]) {
    blades.add('box', cream, side * .11, side * .75, 0, .21, .74, .05)
    blades.add('box', cream, side * .75, -side * .11, 0, .74, .21, .05)
  }
  blades.add('rock', roof, 0, 0, .05, .16, .16)
  blades.mount()

  const levels = []
  function building(threshold, x, z, radius, height, castle) {
    const part = new T.Group()
    land.add(part)
    levels.push({ part, threshold })
    part.position.set(x, 1.05, z)
    const { add, mount } = model(part)
    add('drum', 0x739c45, .09, .016, -.08, radius * 1.3, .024)
    add('drum', cream, 0, height / 2, 0, radius, height)
    add('drum', wood, 0, .1, 0, radius * 1.04, .2)
    add('drum', slate, 0, height, 0, radius * 1.14, .14)
    add('cone', castle ? slate : roof, 0, height + radius, 0, radius * 1.28, radius * 2)
    add('box', wood, 0, .29, radius, .25, .58, .08)
    for (let y = height - .34; y > .48; y -= .68) {
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6
        add('box', slate, radius * Math.sin(a), y, radius * Math.cos(a), .15, .29, .06, a)
      }
    }
    mount()
  }
  building(0, 0, -.43, .81, 1.63, false)
  building(5, 1.63, .98, .48, .98, false)
  building(14, -1.54, -1.42, .48, 1.16, false)
  building(35, 1.62, -1.31, .56, 1.54, false)
  building(60, -.75, -.13, .43, 3.19, true)
  building(100, .78, -.21, .45, 3.53, true)
  building(220, .13, -1.36, .69, 4.12, true)

  const flag = new T.Group()
  land.add(flag)
  const banner = model(flag)
  banner.add('box', wood, 0, .45, 0, .05, 1.16, .05)
  banner.add('box', tint, .42, .8, 0, .82, .42, .06)
  banner.mount()

  const smoke = new T.InstancedMesh(shapes.puff, paint, 7)
  const drops = new T.InstancedMesh(shapes.rock, paint, 20)
  smoke.frustumCulled = drops.frustumCulled = false
  smoke.visible = false
  land.add(smoke, drops)
  const matrix = new T.Matrix4()
  let top, start = -Infinity, attention
  function grow(modules) {
    const growth = Math.log2(1 + modules / 5)
    land.scale.setScalar(.68 + .46 * growth / (growth + 4))
    windmill.visible = modules >= 10
    for (const { part, threshold } of levels) part.visible = modules >= threshold
    const keep = levels.at(-1).part
    keep.scale.y = 1 + Math.max(0, growth - 5.5) * .075
    flag.position.set(0, 4.3, -.43)
    if (modules >= 60) flag.position.set(-.75, 5.1, -.13)
    if (modules >= 100) flag.position.set(.78, 5.48, -.21)
    if (keep.visible) flag.position.set(.13, 1.05 + 5.5 * keep.scale.y, -1.36)
    top = (flag.position.y + 1.1) * land.scale.y
  }
  function trigger(event, now) {
    if (attention && now - start < 2000 && event.kind !== 'attention') return
    start = now
    attention = event.kind === 'attention'
    const color = new T.Color(attention ? 0xff3322 : agents[event.source])
    for (let i = 0; i < smoke.count; i++) smoke.setColorAt(i, color)
    smoke.instanceColor.needsUpdate = true
  }
  function animate(now, reduced) {
    const t = reduced ? 0 : now / 1000, age = (now - start) / 1000
    land.position.y = .16 * Math.sin(t * .75 + seed)
    sails.rotation.z = seed - t * .61
    const a = t * .23 + seed
    ship.rotation.y = a
    ship.position.set(4.32 * Math.sin(a), top * .69 + .3 * Math.sin(t), 4.32 * Math.cos(a))
    for (let i = 0; i < drops.count; i++) {
      const k = (t + i * .37) % 1
      const s = .08 * (1 - k)
      drops.setMatrixAt(i, matrix.makeScale(s, s * 3, s).setPosition(
        .48 * Math.cos(i * 5), 1 - k * k * 6, 4.05 + k * .36))
    }
    drops.instanceMatrix.needsUpdate = true
    smoke.visible = !reduced && age < (attention ? 4 : 2)
    if (!smoke.visible) return
    for (let i = 0; i < smoke.count; i++) {
      const k = (age + i / smoke.count) % 1
      const s = (.12 + k * .28) * Math.sin(k * Math.PI)
      smoke.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(
        flag.position.x + k * k * 1.8, flag.position.y + 1 + k * 2.3, flag.position.z))
    }
    smoke.instanceMatrix.needsUpdate = true
  }
  return { grow, animate, trigger, top: () => top }
}
