import { kingdom, continent, caravan } from './kingdoms.js'
import { constructionCount } from './territory.js'
import * as T from './three.module.min.js'
import { cavern, formation } from './cave.js'
import { countryside, depot, junction } from './railway.js'
import { town, sea } from './towns.js'
import { space, station } from './orbit.js'
import { grove, tree } from './forest.js'
import { clouds, island } from './archipelago.js'

const agentColors = { codex: 0x51efff, claude: 0xff9751 }
const projectColors = [0xb69aff, 0xb9ed67, 0xff80c2, 0x7fa8ff, 0x5aedb3, 0xffdd70]
const steel = 0x384f68, dark = 0x0e1c2b, silver = 0x8faec5, ink = 0x030916
const ice = 0xd7faff, amber = 0xffb36b
const tau = Math.PI * 2
const cube = new T.BoxGeometry()
const metal = new T.MeshLambertMaterial()
const lamp = new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.7, 1.7) })
const vector = new T.Vector3()
const matrix = new T.Matrix4()

// A fixed seed keeps the silhouette and placement stable across launches.
function random(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
}

// Batch all metal and all self-lit surfaces into two draw calls per assembly.
function parts() {
  const batches = [[], []]
  function add(batch) {
    return (x, y, z, w, h, d, color, angle = 0) => {
      batches[batch].push([x, y, z, w, h, d, color, angle])
    }
  }
  function mount(parent) {
    batches.forEach((items, i) => {
      if (!items.length) return
      const mesh = new T.InstancedMesh(cube, i ? lamp : metal, items.length)
      items.forEach(([x, y, z, w, h, d, color, angle], index) => {
        matrix.makeRotationY(angle).scale(vector.set(w, h, d)).setPosition(x, y, z)
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, new T.Color(color))
      })
      parent.add(mesh)
    })
  }
  return { box: add(0), light: add(1), mount }
}

function softSpot() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [radius, alpha] of [[0, 1], [.07, .65], [.22, .25], [.5, .08], [1, 0]]) {
    g.addColorStop(radius, 'rgba(255,255,255,' + alpha + ')')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
const spot = softSpot()

function glow(parent, x, y, z, color, size, opacity) {
  const sprite = new T.Sprite(new T.SpriteMaterial({
    map: spot, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending,
  }))
  sprite.scale.setScalar(size)
  sprite.position.set(x, y, z)
  parent.add(sprite)
  return sprite
}

function clear(group) {
  group.traverse(child => {
    if (child.isInstancedMesh) child.dispose()
    if (child.isSprite) child.material.dispose()
  })
  group.clear()
}

// Lower service levels between the project towers and the distant skyline.
function foundation(scene) {
  const { box, light, mount } = parts()
  const rnd = random(732)
  box(0, -1.6, 0, 180, 1, 180, ink)
  for (let i = -19; i <= 19; i++) {
    const p = i * 3.2
    for (let j = -19; j <= 19; j++) {
      const q = j * 3.2
      const distance = Math.hypot(p, q)
      const h = distance > 26 ? 1 + rnd() ** 3 * 9 : rnd() ** 2 * .92
      const w = 1.3 + rnd() * 1.62
      const d = 1.4 + rnd() * 1.52
      box(p, h / 2 - 1.1, q, w, h, d, rnd() < .5 ? 0x0d1828 : 0x132339)
      box(p, h - 1.1, q, w * .69, .18, d * .72, dark)
      if (distance < 26) {
        for (let k = 0; k < 4; k++) {
          const x = p + (rnd() - .5) * w * .7
          const z = q + (rnd() - .5) * d * .7
          box(x, h - .95, z, .1 + rnd() * .6, .18 + rnd() * .38, .56, rnd() < .6 ? ink : 0x243249)
          if (rnd() < .56) light(x, h - .67, z, .05, .035, .05 + rnd() * .31, rnd() < .35 ? amber : 0x467c9c)
        }
      } else {
        for (let k = 0; k < h * 1.6; k++) {
          const y = rnd() * h - 1
          const color = rnd() < .22 ? 0xed995d : 0x659bc6
          light(p + rnd() - .5, y, q + d / 2, .14 + rnd() * .5, .072, .04, color)
          light(p + w / 2, y, q + rnd() - .5, .04, .072, .22, color)
        }
      }
    }
    if (i % 3 === 0) {
      box(p - 1.6, -.18, 0, .3, .28, 90, dark)
      box(0, -.2, p - 1.6, 90, .28, .3, dark)
      light(p - 1.6, -.03, 0, .043, .035, 90, 0x397498)
      light(0, -.04, p - 1.6, 90, .035, .045, 0x397498)
    }
  }
  mount(scene)

  // Narrow headlight trails along the recessed service tracks.
  const traffic = new T.InstancedMesh(cube, lamp, 180)
  traffic.frustumCulled = false
  scene.add(traffic)
  const lanes = Array.from({ length: 30 }, (_, i) => {
    const color = new T.Color(i % 3 ? 0x90dfff : amber)
    for (let j = 0; j < 6; j++) traffic.setColorAt(i * 6 + j, color.clone().multiplyScalar(1 - j / 6))
    return { offset: (i % 5 - 2) * 9.6 - 1.6, phase: rnd() * 60, speed: (rnd() + .6) * (i % 2 ? 1 : -1) }
  })
  return time => {
    lanes.forEach(({ offset, phase, speed }, i) => {
      for (let j = 0; j < 6; j++) {
        const p = ((phase + time * .002 * Math.abs(speed)) % 60 - 30 - j * .135) * Math.sign(speed)
        const along = i % 4 < 2
        matrix.makeScale(along ? .13 : .062, .08, along ? .062 : .13)
        matrix.setPosition(along ? p : offset, .09, along ? offset : p)
        traffic.setMatrixAt(i * 6 + j, matrix)
      }
    })
    traffic.instanceMatrix.needsUpdate = true
  }
}

function deck(group, tint, seed) {
  const { box, light, mount } = parts()
  const rnd = random(seed)
  box(0, .18, 0, 5.85, 1.05, 5.85, ink)
  box(0, .38, 0, 6, .18, 6, steel)
  light(0, .64, 0, 5.9, .06, 5.9, tint)
  box(0, .79, 0, 6.15, .16, 6.15, silver)
  box(0, .96, 0, 5.8, .2, 5.8, dark)
  box(0, 1.08, 0, 4.65, .21, 4.65, steel)
  for (const sign of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const h = .32 + rnd() * .98
      box(i, .93 + h / 2, sign * 2.45, .92, h, .75, i % 2 ? dark : steel)
      box(sign * 2.45, .93 + h / 2, i, .75, h, .91, i % 2 ? steel : dark)
      for (let j = -2; j <= 2; j++) {
        box(i + j * .15, h + .96, sign * 2.46, .09, .09, .5, ink)
        light(sign * 2.84, h + .62, i + j * .13, .04, .13, .05, j ? amber : ice)
      }
      light(i, .8 + h, sign * 2.84, .6, .06, .04, i ? ice : tint)
      box(i, .4, sign * 3, .26, .77, .23, dark)
    }
    for (const side of [-1, 1]) {
      const x = sign * 2.59, z = side * 2.59
      box(x, 1.48, z, .61, 1.6, .61, steel)
      light(x, 2.29, z, .52, .12, .52, tint)
      box(x, 2.46, z, .43, .22, .43, dark)
      glow(group, x, 2.3, z, tint, 2.6, .55)
    }
  }
  mount(group)
}

// A tower is made from alternating machinery, lit office bands and braces.
function tower(parts, x, z, size, height, tint, seed, main) {
  const { box, light } = parts
  const rnd = random(seed)
  const base = 1.18
  const count = Math.max(2, Math.floor(height / (main ? .72 : .49)))
  const step = height / count
  box(x, base + height / 2, z, size * .82, height, size * .82, ink)
  for (let i = 0; i < count; i++) {
    const y = base + i * step
    const width = size * (i % 4 === 0 ? 1.065 : .97)
    box(x, y, z, width, .095, width, i % 4 === 0 ? silver : steel)
    box(x, y + step * .64, z, size * .93, step * .55, size * .93, i % 3 === 1 ? steel : dark)
    if (i % 4 === 0) light(x, y + .09, z, width * .98, .055, width * .98, tint)
    if (main && i % 5 === 3) {
      box(x, y, z, size * 1.21, .22, size * 1.21, ink)
      light(x, y + .02, z, size * 1.23, .046, size * 1.23, tint)
      box(x, y + .14, z, size * 1.19, .06, size * 1.19, silver)
    }
    for (const sign of [-1, 1]) {
      const offset = size * .47 * sign
      const windows = main ? 11 : 5
      for (let j = 0; j < windows; j++) {
        const shift = (j / windows - .45) * size * .9
        const color = rnd() > .5 ? (rnd() > .55 ? tint : ice) : amber
        const w = size * .52 / windows
        if (rnd() < .69) light(x + shift, y + step * .27, z + offset, w, .069, .05, color)
        if (rnd() < .69) light(x + offset, y + step * .27, z + shift, .05, .069, w, color)
      }
      if (main) {
        for (let j = -1; j <= 1; j++) {
          const offset = sign * size * .481
          const c = rnd() < .52 ? steel : 0x60819b
          box(x + j * .55, y + step * .72, z + offset, .49, step * .42, .12, c)
          box(x + offset, y + step * .72, z + j * .55, .12, step * .42, .49, c)
        }
      }
    }
  }
  for (const sign of [-1, 1]) {
    for (const side of [-1, 1]) {
      const a = x + sign * .44 * size, b = z + side * .44 * size
      box(a, base + height / 2, b, size * .17, height + .21, size * .17, steel)
      light(a + sign * size * .09, base + height / 2, b, .035, height, .055, tint)
      if (main) {
        box(a, base + height * .59, b, .54, height * .88, .54, dark)
        box(a, base + height * .63, b + side * .25, .38, height * .77, .1, silver)
        light(a, base + height * .62, b + side * .31, .068, height * .74, .035, tint)
        light(a + sign * .28, base + height * .62, b, .035, height * .74, .068, tint)
      }
    }
  }
  const top = base + height
  box(x, top, z, size, .22, size, steel)
  light(x, top + .16, z, size * .9, .1, size * .9, tint)
  box(x, top + .28, z, size * .82, .18, size * .82, dark)
  for (let j = 0; j < (main ? 11 : 4); j++) {
    const a = x + (rnd() - .5) * size * .65
    const b = z + (rnd() - .5) * size * .65
    const h = rnd() * (main ? .65 : .26)
    box(a, top + .36 + h / 2, b, .18, h, .18, silver)
  }
  if (main) {
    // Conduits, relay mast and a project-specific rooftop.
    box(x, top + .68, z, .65, .71, .65, steel)
    light(x, top + 1.05, z, .56, .055, .56, tint)
    box(x, top + 1.18, z, .35, .22, .35, dark)
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2
      const px = x + Math.cos(a) * 1.37, pz = z + Math.sin(a) * 1.37
      const h = height * (.36 + .44 * rnd())
      box(px, base + h / 2, pz, .42, h, .41, dark)
      for (let n = 0; n < h; n += .28) {
        box(px, base + n, pz, .46, .084, .45, n < 1 ? steel : silver)
      }
      light(px, base + h, pz, .42, .12, .42, tint)
      if (seed % 3 === 1 || (seed % 3 === 2 && i % 2)) {
        const dx = x + Math.sign(Math.cos(a + .6)) * .96, dz = z + Math.sign(Math.sin(a + .6)) * .96
        box(dx, top + .68, dz, .16, 1.3, .16, steel)
        light(dx, top + 1.36, dz, .08, .11, .08, amber)
      }
    }
  }
  const mast = main ? 1.75 : .75
  box(x, top + mast * .5, z, .075, mast, .075, silver)
  light(x, top + mast, z, .092, .15, .092, main ? ice : 0xff6653)
}

// Four corner towers support each new ring of elevated walkways.
function perimeter({ box, light }, modules, tint) {
  const count = constructionCount(modules, 40)
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  for (let i = 0; i < count; i++) {
    const tier = Math.floor(i / 8)
    const base = 2.57 + tier * 1.38
    const side = i % 4
    const [sx, sz] = corners[side]
    const x = sx * 2.59, z = sz * 2.59
    if (i % 8 < 4) {
      box(x, base + .69, z, .74, 1.38, .74, steel)
      for (const y of [.29, .67, 1.05]) {
        box(x, base + y, z, .78, .23, .78, ink)
        light(x, base + y, z, .8, .075, .8, tier % 2 ? ice : tint)
      }
      box(x, base + 1.32, z, .88, .12, .88, silver)
    } else {
      const px = side % 2 ? x : 0, pz = side % 2 ? 0 : z
      const angle = side % 2 * Math.PI / 2
      box(px, base + 1.13, pz, 4.46, .21, .46, dark, angle)
      light(px, base + 1.19, pz, 4.46, .055, .49, tint, angle)
      box(px, base + 1.27, pz, 4.46, .08, .42, silver, angle)
    }
  }
}

function skyline(group, tint, modules, seed) {
  const body = parts()
  perimeter(body, modules, tint)
  const height = 3.35 + Math.log2(1 + modules / 4) * .81
  tower(body, 0, 0, 2.44, height, tint, seed, true)
  const rnd = random(seed)
  for (let i = 0; i < 8; i++) {
    const angle = i * tau / 8
    const x = Math.round(Math.cos(angle)) * 1.7
    const z = Math.round(Math.sin(angle)) * 1.7
    const h = height * (.15 + rnd() * .43) + .28 * Math.log2(1 + modules / 60)
    if (modules + 2 >= i * 3) tower(body, x, z, .8 + rnd() * .32, h, tint, seed + i, false)
  }
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const x = i * 1.12, z = j * 1.12
      const strip = glow(group, x * 1.3, height * .64 + 1.1, z * 1.3, tint, 1, .53)
      strip.scale.set(1.25, height * 1.5, 1)
      glow(group, 2.4 * i, .6, 3.1 * j, tint, 3.6, .65)
    }
  }
  if (seed % 3 === 0) {
    for (let i = 0; i < 40; i++) {
      const a = i * tau / 40
      const x = Math.sin(a) * 1.1, z = Math.cos(a) * 1.1
      body.box(x, height + 2.35, z, .19, .1, .085, steel, a)
      if (i % 5) body.light(x, height + 2.41, z, .14, .032, .09, tint, a)
    }
  }
  body.mount(group)
  glow(group, 0, height + 2.98, 0, tint, 2.7, .97)
  glow(group, 0, height + 1.88, 0, tint, 5.6, .48)
  return height + 2.98
}

function bridge(group, a, b, color) {
  const dx = a.x - b.x, dz = a.z - b.z
  const length = Math.hypot(dx, dz)
  const angle = Math.atan2(-dz, dx)
  const { box, light, mount } = parts()
  const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2
  box(x, .94, z, length, .32, .94, steel, angle)
  box(x, 1.11, z, length, .06, .83, ink, angle)
  for (const offset of [-.36, 0, .36]) {
    light(x + offset * Math.sin(angle), 1.17, z + offset * Math.cos(angle),
      length, .045, .045, offset ? color : ice, angle)
  }
  mount(group)
  return glow(group, x, 1.32, z, color, 1.7, .85)
}

// Keep the first districts spread across the view. Later rings fill out
// the city without moving old districts as new projects appear.
const azimuth = .56
const upAxis = new T.Vector3(0, 1, 0)
function position(i) {
  if (!i) return new T.Vector3()
  let ring = 1
  while (i > 3 * ring * (ring + 1)) ring++
  const index = i - 3 * ring * (ring - 1) - 1
  const slot = ring === 1 ? [4, 1, 3, 0, 5, 2][index] : index
  const angle = slot * tau / (6 * ring) + azimuth - Math.PI / 3
  return new T.Vector3(10 * ring * Math.cos(angle), 0, -10 * ring * Math.sin(angle))
}

function district(root, labels, pos, id, index, tint, mode) {
  const group = new T.Group()
  group.position.copy(pos)
  root.add(group)
  const structure = new T.Group()
  const label = document.createElement('button')
  label.className = 'label'
  label.style.setProperty('--accent', '#' + tint.toString(16).padStart(6, '0'))
  labels.append(label)
  const seed = parseInt(id.slice(0, 7), 16) || (index + 1) * 7369
  function describe(project) {
    label.replaceChildren(document.createElement('i'), document.createTextNode(
      project.name.length > 23 ? project.name.slice(0, 21) + '…' : project.name))
    label.title = project.name + ' · Moduły: ' + project.modules
  }
  let modules, top, pulse
  if (['forest', 'orbit', 'railway', 'cave', 'kingdoms'].includes(mode)) {
    const model = mode === 'orbit'
      ? station(group, tint, seed, agentColors, parts, glow, clear)
      : mode === 'railway' ? depot(group, tint, seed, agentColors, parts, glow, random)
      : mode === 'cave' ? formation(group, tint, random(seed), agentColors, glow)
      : mode === 'kingdoms' ? kingdom(group, tint, seed, agentColors, random, clear)
      : tree(group, tint, seed, agentColors, random, glow, clear)
    return {
      pos, label, animate: model.animate, trigger: model.trigger, top: model.top,
      update(project, now, latest) {
        if (latest) model.setWarning(latest.kind === 'attention')
        if (modules === project.modules) return
        modules = project.modules
        describe(project)
        model.grow(modules)
      },
    }
  }
  if (mode === 'islands') {
    const land = island(group, tint, seed, random(seed), agentColors)
    return {
      pos: group.position, label, animate: land.animate, trigger: land.trigger, top: land.top, radius: land.radius,
      update(project, now) {
        if (modules === project.modules) return false
        modules = project.modules
        describe(project)
        const before = land.radius()
        land.grow(modules, now)
        return before !== land.radius()
      },
    }
  }
  if (mode === 'towns') {
    const land = town(group, tint, seed, random(seed), agentColors, index)
    return {
      pos, label, group, animate: land.animate, trigger: land.trigger, top: land.top,
      update(project) {
        describe(project)
        land.grow(project.modules)
      },
    }
  }
  const moving = new T.Group()
  const block = parts()
  // The frame slides around the mast and remains as the uppermost band.
  for (const side of [-1, 1]) {
    block.box(0, 0, side * 1.33, 2.86, .23, .2, steel)
    block.box(side * 1.33, 0, 0, .2, .23, 2.66, steel)
    block.light(0, -.13, side * 1.33, 2.86, .045, .18, ice)
    block.light(side * 1.33, -.13, 0, .18, .045, 2.66, ice)
    for (let j = -4; j <= 4; j++) {
      block.light(j * .31, .03, side * 1.44, .17, .11, .04, amber)
      block.light(side * 1.44, .03, j * .31, .04, .11, .17, amber)
    }
  }
  block.mount(moving)
  moving.visible = false
  group.add(structure, moving)
  const spark = new T.InstancedMesh(cube, lamp, 40)
  spark.frustumCulled = false
  spark.visible = false
  group.add(spark)

  function update(project) {
    if (modules === project.modules) return
    modules = project.modules
    clear(structure)
    deck(structure, tint, seed)
    top = skyline(structure, tint, modules, seed)
    if (!pulse) {
      moving.visible = modules > 0
      moving.position.y = top - 1.7
    }
    describe(project)
  }

  const flash = glow(group, 0, 0, 0, ice, 7, 0)
  const beam = glow(group, 0, 0, 0, ice, 3, 0)
  const ripple = new T.InstancedMesh(cube, lamp, 48)
  ripple.visible = ripple.frustumCulled = false
  group.add(ripple)
  let impact = -Infinity, pending
  function trigger(event, now) {
    // Short bursts can contain the next pre-tool hook before impact.
    // Preserve the landing, then show the newest event without building a backlog.
    if (pulse && now - pulse.start < 950 && event.kind !== 'attention') {
      if (event.kind !== 'tool-pre' || !pending) pending = event
      return
    }
    pending = null
    const color = event.kind === 'attention' ? 0xff4a39 : agentColors[event.source]
    beam.material.color.setHex(color)
    flash.material.color.setHex(color)
    if (event.kind === 'attention') impact = -Infinity
    pulse = { start: now, kind: event.kind, color }
  }
  function animate(now, reduced) {
    if (reduced) {
      pulse = pending = null
      impact = -Infinity
      moving.position.y = top - 1.7
      moving.rotation.y = flash.material.opacity = beam.material.opacity = 0
      spark.visible = ripple.visible = false
      return
    }
    if (!pulse) return
    if (pending && now - pulse.start >= 950) trigger(pending, now)
    const age = (now - pulse.start) / 1000
    const { kind } = pulse
    const build = !['tool-pre', 'attention'].includes(kind)
    const land = kind === 'complete' ? .92 : .66
    const t = Math.min(1, age / land)
    const after = age - land
    const y = top - 1.7
    beam.position.set(1.37, 1 + t * (y - 1), 1.37)
    beam.material.opacity = Math.sin(t * Math.PI)
    beam.scale.set(3, 3 + t * 5, 1)
    moving.visible = modules > 0
    moving.position.y = y + (build ? 3.2 * (1 - t ** 2) : 0)
    moving.rotation.y = build ? (1 - t) ** 2 * .42 : 0
    flash.position.y = y + .42
    flash.scale.setScalar(kind === 'complete' ? 14 : 9)
    flash.material.opacity = build ? (after < 0 ? 0 : 1.3 * Math.exp(-after * 4))
      : Math.max(0, 1 - age / 2) * (kind === 'attention' ? 1 + Math.cos(age * 11) : .45)
    if (build && after >= 0 && impact < pulse.start) {
      impact = pulse.start + land * 1000
      const color = new T.Color(pulse.color)
      for (let i = 0; i < ripple.count; i++) ripple.setColorAt(i, color)
      ripple.instanceColor.needsUpdate = true
    }
    const progress = (now - impact) / 900
    ripple.visible = progress < 1
    if (ripple.visible) {
      const radius = 1.55 + 2.6 * progress
      const size = .12 * (1 - progress)
      for (let i = 0; i < ripple.count; i++) {
        const a = tau * i / ripple.count
        matrix.makeRotationY(-a).scale(vector.set(size, size, radius * .1))
        matrix.setPosition(radius * Math.cos(a), y - progress ** 2 * (y - .55), radius * Math.sin(a))
        ripple.setMatrixAt(i, matrix)
      }
      ripple.instanceMatrix.needsUpdate = true
    }
    spark.visible = build && after >= 0 && after < .83
    if (spark.visible) {
      for (let i = 0; i < spark.count; i++) {
        const a = i * 2.4
        const r = 1.5 + after * (1.1 + (i % 7) * .48)
        const h = y + after * (1.5 + (i % 5) * .57) - 6 * after ** 2
        const s = .066 * (1 - after)
        matrix.makeScale(s, s * 2, s).setPosition(r * Math.cos(a), h, r * Math.sin(a))
        spark.setMatrixAt(i, matrix)
        spark.setColorAt(i, new T.Color(i % 3 ? amber : ice))
      }
      spark.instanceMatrix.needsUpdate = true
    }
    if (age > 2.4) {
      flash.material.opacity = beam.material.opacity = 0
      pulse = null
    }
  }
  return { pos, label, update, trigger, animate, top: () => top }
}

export function createWorld(canvas, labels) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const scene = new T.Scene()
  const night = new T.Color(0x0c1e35)
  scene.fog = new T.FogExp2(0x0c2036, .021)
  const sky = new T.HemisphereLight(0xcfe8ff, 0x5281ae, 1.6)
  scene.add(sky)
  const sun = new T.DirectionalLight(0xffe6ce, 2.25)
  sun.position.set(-4, 7, 3)
  scene.add(sun)
  const rim = new T.DirectionalLight(0x6bbaff, 2.7)
  rim.position.set(3, 2, -6)
  scene.add(rim)
  const perspective = new T.PerspectiveCamera(33, 1, .2, 1500)
  const isometric = new T.OrthographicCamera(-1, 1, 1, -1, .2, 1500)
  const span = 2 * Math.tan(perspective.fov * Math.PI / 360)
  let camera = perspective
  const root = new T.Group()
  scene.add(root)
  const environment = new T.Group()
  scene.add(environment)
  let traffic, mode, daylight
  function setWorld(value) {
    if (mode === value) return false
    mode = value
    const woodland = mode === 'forest'
    const railway = mode === 'railway'
    const kingdoms = mode === 'kingdoms'
    daylight = kingdoms || railway || mode === 'towns' || mode === 'islands'
    camera = woodland || kingdoms ? isometric : perspective
    sun.intensity = woodland ? 2.65 : 2.25
    const towns = mode === 'towns'
    renderer.shadowMap.enabled = sun.castShadow = towns || railway || kingdoms
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 95 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = .025
    sun.position.set(-4, 7, 3).multiplyScalar(5)
    clear(environment)
    scene.background = towns ? new T.Color(0x438791) : daylight ? null : woodland ? new T.Color(0x102e42) : night
    scene.fog.color.setHex(towns ? 0xb5e7ee : daylight ? 0xfff0df : woodland ? 0x17445b : 0x0c2036)
    sky.color.setHex(daylight ? 0xfffaff : 0xcfe8ff)
    sky.groundColor.setHex(daylight ? 0xc8a4c7 : woodland ? 0x529e9d : 0x5281ae)
    sky.intensity = daylight ? 1.95 : woodland ? 1.45 : 1.6
    rim.intensity = daylight ? .72 : 2.7
    traffic = mode === 'orbit' ? space(environment, random(732), parts, glow)
      : mode === 'cave' ? cavern(environment, random(732))
      : kingdoms ? continent(environment, sun, sky)
      : railway ? countryside(environment, random(732), parts)
      : woodland ? grove(environment, random(732), glow)
      : towns ? sea(environment, random(732)) : daylight ? clouds(environment, random(732)) : foundation(environment)
    reset()
    return true
  }
  const districts = new Map()
  const routes = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const target = new T.Vector3()
  const destination = new T.Vector3()
  let distance, fixedDistance, labelOrder = []
  let lockNextFrame = false
  let angle, elevation, zoom, auto = false, focus, drag
  let time = 0, last = 0, dirty = true

  function reset() {
    angle = mode === 'forest' ? Math.PI / 4 : azimuth
    elevation = ['railway', 'kingdoms'].includes(mode) ? .74 : ['orbit', 'cave'].includes(mode) ? .64 : mode === 'forest' ? Math.atan(Math.SQRT1_2) : mode === 'towns' ? .43 : daylight ? .56 : .49
    zoom = 1
    focus = null
    fixedDistance = undefined
    lockNextFrame = false
    distance = undefined
    dirty = true
  }
  function resize() {
    perspective.aspect = innerWidth / innerHeight
    perspective.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(4200000 / (innerWidth * innerHeight))))
    renderer.setSize(innerWidth, innerHeight)
    dirty = true
  }
  resize()
  window.addEventListener('resize', resize)
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, angle, elevation }
  }
  canvas.onpointermove = e => {
    if (!drag) return
    lockFraming()
    angle = drag.angle - (e.clientX - drag.x) * .006
    elevation = T.MathUtils.clamp(drag.elevation + (e.clientY - drag.y) * .005, .17, 1.32)
    dirty = true
  }
  canvas.onlostpointercapture = () => { drag = null }
  canvas.onwheel = e => {
    e.preventDefault()
    lockFraming()
    zoom = T.MathUtils.clamp(zoom * Math.exp(e.deltaY * .0012), .38, 2)
    dirty = true
  }

  function lockFraming() {
    if (lockNextFrame) return
    if (distance === undefined) lockNextFrame = true
    else if (fixedDistance === undefined) fixedDistance = distance / zoom
  }

  // Keep the original direction of each project. Move out along its ray
  // only as far as needed to clear the footprints of earlier projects.
  function arrangeIslands() {
    const placed = []
    for (const part of districts.values()) {
      const direction = position(placed.length).normalize()
      let distance = 0
      for (const other of placed) {
        const gap = part.radius() + other.radius() + 1.6
        const along = direction.dot(other.pos)
        const overlap = gap * gap - (other.pos.lengthSq() - along * along)
        if (overlap > 0) distance = Math.max(distance, along + Math.sqrt(overlap))
      }
      part.pos.copy(direction).multiplyScalar(distance)
      placed.push(part)
    }
    fixedDistance = undefined
  }

  function update(entries, events, replace, recent) {
    const active = recent.at(-1)?.project
    if (replace) {
      clear(root)
      labels.replaceChildren()
      districts.clear()
      routes.length = 0
      focus = null
      fixedDistance = undefined
      lockNextFrame = false
      zoom = 1
    }
    const latest = new Map()
    if (['forest', 'orbit', 'railway', 'cave', 'kingdoms'].includes(mode)) {
      for (const event of recent) latest.set(event.project, event)
    }
    let resized = false
    for (const { id, project, index } of entries) {
      if (!districts.has(id)) {
        const pos = position(districts.size)
        if (mode === 'towns') pos.multiplyScalar(1.16)
        if (mode === 'forest') pos.applyAxisAngle(upAxis, Math.PI / 4 - azimuth)
        const tint = projectColors[index % projectColors.length]
        let nearest
        for (const { pos: other } of districts.values()) {
          if (!nearest || pos.distanceTo(other) < pos.distanceTo(nearest)) nearest = other
        }
        if (nearest && mode === 'railway') junction(root, nearest, pos, parts)
        if (nearest && mode === 'kingdoms') routes.push({ travel: caravan(root, nearest, pos, tint) })
        if (nearest && mode === 'city') {
          const packet = bridge(root, nearest, pos, tint)
          routes.push({ packet, a: nearest, b: pos })
        }
        const part = district(root, labels, pos, id, index, tint, mode)
        part.label.onclick = () => {
          focus = focus === part ? null : part
          fixedDistance = undefined
          lockNextFrame = true
          zoom = 1
          dirty = true
        }
        districts.set(id, part)
      }
      if (districts.get(id).update(project, time, latest.get(id))) resized = true
    }
    if (mode === 'islands' && resized) arrangeIslands()
    // Give the latest activity first claim on label space in narrow views.
    labelOrder = [...districts].sort(([a], [b]) => Number(b === active) - Number(a === active))
    if (!reduced.matches) {
      for (const event of events) districts.get(event.project)?.trigger(event, time)
    }
    dirty = true
  }

  function draw(now) {
    if (document.hidden || (reduced.matches && !dirty && !auto)) return
    const elapsed = now - last
    if (!dirty && elapsed < 1000 / (auto || drag ? 30 : 24) - 1) return
    last = now
    time += Math.min(elapsed, 100)
    dirty = false
    if (auto && !drag) angle += Math.min(elapsed, 100) * .000045
    const blend = lockNextFrame || !distance || reduced.matches ? 1 : 1 - Math.exp(-elapsed / 230)
    if (fixedDistance === undefined) {
      let extent = 0, height = 0, radius = 0
      for (const d of districts.values()) {
        if (!focus || focus === d) {
          extent = Math.max(extent, focus ? 0 : d.pos.length())
          height = Math.max(height, d.top())
          radius = Math.max(radius, (focus ? 0 : d.pos.length()) + (mode === 'islands' ? d.radius() + .6 : 4.7))
        }
      }
      const depth = (mode === 'islands' ? radius - 4.9 : extent) * (1.05 + Math.sin(elevation) * .45)
      const margin = ['railway', 'kingdoms'].includes(mode) ? 7.6 + extent * .38 : mode === 'forest' ? 5 + height * .13 : mode === 'islands' ? 10 : mode === 'towns' && focus ? 5 : 6
      const view = Math.max(height + margin + depth, (radius * 2.23) / perspective.aspect)
      const desired = view * zoom / span
      distance = T.MathUtils.lerp(distance ?? desired, desired, blend)
      destination.set(focus?.pos.x ?? 0, height * (['railway', 'kingdoms'].includes(mode) ? .08 : mode === 'islands' ? .18 : mode === 'city' ? .36 : .43), focus?.pos.z ?? 0)
      target.lerp(destination, blend)
      if (lockNextFrame) {
        fixedDistance = distance / zoom
        lockNextFrame = false
      }
    } else {
      distance = fixedDistance * zoom
    }
    if (camera === isometric) {
      isometric.top = distance * span / 2
      isometric.bottom = -isometric.top
      isometric.right = isometric.top * perspective.aspect
      isometric.left = -isometric.right
      isometric.updateProjectionMatrix()
    }
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - elevation, angle).add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    scene.fog.density = mode === 'orbit' ? 0 : (mode === 'towns' ? .25 : daylight ? .39 : ['forest', 'cave'].includes(mode) ? .36 : .75) / (distance + 12)
    const bounds = []
    for (const [id, d] of labelOrder) {
      if (mode === 'towns') {
        d.group.visible = !focus || focus === d
        if (!d.group.visible) {
          d.label.hidden = true
          continue
        }
      }
      d.animate(time, reduced.matches)
      const point = vector.copy(d.pos)
      point.y = d.top()
      point.project(camera)
      const projectedX = Math.round((point.x + 1) * innerWidth / 2)
      const offset = Math.round((1 - point.y) * innerHeight / 2) - 49
      const y = focus === d ? Math.max(86, offset) : offset
      const w = Math.min(245, d.label.textContent.length * 9 + 34)
      const x = T.MathUtils.clamp(projectedX, w / 2 + 5, innerWidth - w / 2 - 5)
      const hidden = (focus && focus !== d) || point.z > 1 || y < 74 || y > innerHeight - 106 ||
        projectedX < 0 || projectedX > innerWidth ||
        bounds.some(b => Math.abs(x - b.x) < (w + b.w) / 2 && Math.abs(y - b.y) < (daylight ? 30 : 39))
      if (d.label.hidden !== Boolean(hidden)) d.label.hidden = Boolean(hidden)
      if (!hidden) {
        d.label.style.transform = 'translate(' + x + 'px,' + y + 'px) translateX(-50%)'
        bounds.push({ x, y, w })
      }
    }
    routes.forEach(({ packet, a, b, travel }, i) => {
      if (travel) return travel(reduced.matches ? 0 : time, i)
      packet.position.lerpVectors(a, b, (time / 3000 + i * .24) % 1)
      packet.position.y = 1.4
    })
    traffic(reduced.matches ? 0 : time, districts.size, camera, districts)
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(draw)
  return { update, reset, setWorld, rotate(value) { auto = value } }
}
