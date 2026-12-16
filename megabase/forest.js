import { constructionCount } from './territory.js'
import * as T from './three.module.min.js'

const tau = 2 * Math.PI
const up = new T.Vector3(0, 1, 0)
const point = (x, y, z) => new T.Vector3(x, y, z)
const radial = (angle, distance, y) => point(Math.cos(angle) * distance, y, Math.sin(angle) * distance)
const moss = new T.IcosahedronGeometry(1)
const leaf = new T.OctahedronGeometry(1)
const wood = new T.CylinderGeometry(.76, 1, 1, 8)
const fir = new T.ConeGeometry(1, 1, 8)
const shaded = new T.MeshLambertMaterial({ flatShading: true })
const luminous = new T.MeshBasicMaterial()

// Keep one draw call per geometry and material, including the individual leaves.
function nursery(parent) {
  const batches = new Map()
  const transform = new T.Object3D()
  function plant(shape, color, pos, width, height, depth, axis = up, material = shaded) {
    if (!batches.has(material)) batches.set(material, new Map())
    const meshes = batches.get(material)
    if (!meshes.has(shape)) meshes.set(shape, [])
    transform.position.copy(pos)
    transform.scale.set(width, height, depth)
    transform.quaternion.setFromUnitVectors(up, axis)
    transform.updateMatrix()
    meshes.get(shape).push([transform.matrix.clone(), new T.Color(color)])
  }
  function limb(a, b, r, color, material) {
    const direction = b.clone().sub(a)
    const length = direction.length()
    plant(wood, color, a.clone().lerp(b, .5), r, length + r * .26, r, direction.normalize(), material)
  }
  function finish() {
    for (const [material, meshes] of batches) {
      for (const [shape, parts] of meshes) {
        const mesh = new T.InstancedMesh(shape, material, parts.length)
        parts.forEach(([matrix, color], i) => {
          mesh.setMatrixAt(i, matrix)
          mesh.setColorAt(i, color)
        })
        parent.add(mesh)
      }
    }
  }
  return { plant, limb, finish }
}

function rosette(plant, base, size, angle, color) {
  for (let j = 0; j < 7; j++) {
    const axis = radial(angle + j * 2.4, .87, .4 + j * .15).normalize()
    plant(leaf, j % 3 ? 0x167969 : 0x43b69a, base.clone().addScaledVector(axis, size * .5),
      size * .14, size * .64, size * .095, axis)
  }
  plant(moss, color, base.clone().add(point(0, size * .94, 0)), size * .16, size * .27, size * .16, up, luminous)
}

export function grove(group, rnd, glow) {
  const { plant, finish } = nursery(group)
  plant(wood, 0x072127, point(0, -1.08, 0), 240, 2, 240)
  for (let i = 0; i < 1450; i++) {
    const angle = rnd() * tau, distance = 55 * Math.sqrt(rnd())
    const pos = radial(angle, distance, -.16)
    const r = .4 + rnd() * 1.8
    plant(moss, [0x0c3935, 0x103036, 0x092e32][i % 3], pos, r, .18 + rnd() * .24, r * .87)
    if (i % 3 === 0) rosette(plant, pos, .4 + rnd() * .5, angle, i % 2 ? 0x5cffee : 0xb7e880)
  }
  // Small patches of grass, stones and scattered luminous pollen.
  for (let i = 0; i < 1450; i++) {
    const a = i * 2.4, r = 30 * Math.sqrt(rnd())
    const base = radial(a, r, -.035)
    for (let j = 0; j < 5; j++) {
      const axis = radial(j * 2.4, .45, .76 + rnd()).normalize()
      const h = .07 + rnd() * .23
      plant(leaf, j % 2 ? 0x145046 : 0x227260, base.clone().addScaledVector(axis, h),
        .042, h, .04, axis)
    }
    if (i % 3 === 0) plant(moss, 0x224047, base, .38, .32, .42)
    if (i % 4 === 0) {
      plant(moss, i % 8 ? 0x57ffcf : 0xffdf85, radial(a, r, .38 + rnd() * 1.5), .034, .047, .034, up, luminous)
    }
  }
  finish()
  // Move the tree line outwards as more rings of projects fill the clearing.
  const border = new T.Group()
  group.add(border)
  const pines = nursery(border)
  for (let i = 0; i < 530; i++) {
    const a = i * 2.4, r = 24 + rnd() * 48, h = 2 + rnd() ** 2 * 11
    pines.plant(wood, 0x0c2330, radial(a, r, h * .33), .28, h * .72, .28)
    for (let j = 0; j < 3; j++) {
      const w = h * (.22 - j * .035)
      pines.plant(fir, j === 2 ? 0x15404a : 0x092130, radial(a, r, h * (.45 + j * .17)), w, h * .68, w)
    }
  }
  pines.finish()
  const mist = []
  for (let i = 0; i < 44; i++) {
    const base = radial(i * 2.4, 5 + rnd() * 35, .35 + rnd() * 1.3)
    const cloud = glow(group, base.x, base.y, base.z, 0x71dce6, 1, .24)
    cloud.scale.set(18 + rnd() * 16, 3 + rnd() * 3, 1)
    mist.push({ cloud, base })
  }
  return (now, count) => {
    const ring = Math.ceil((Math.sqrt(1 + 4 * (count - 1) / 3) - 1) / 2)
    const scale = Math.max(1, (ring * 10 + 7) / 24)
    border.scale.set(scale, 1, scale)
    mist.forEach(({ cloud, base }, i) => {
      cloud.position.x = base.x + Math.sin(now * .00012 + i) * 2.5
    })
  }
}

function blossom(plant, center, size, color, angle) {
  for (let i = 0; i < 5; i++) {
    const axis = radial(angle + tau * i / 5, 1, .36).normalize()
    plant(leaf, color, center.clone().addScaledVector(axis, size * .56),
      size * .43, size * .75, size * .43, axis, luminous)
  }
  plant(moss, 0xffef99, center, size * .42, size * .56, size * .42, up, luminous)
}

function canopy(plant, center, radius, tint, hue, rnd, flowers) {
  const tone = (l, shift = 0) => new T.Color().setHSL((hue + shift + 1) % 1, .65, l)
  // Layered sprays leave gaps between boughs and catch the light along their tips.
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4, r = radius * (.39 + rnd() * .31)
    const p = center.clone().add(radial(a, i ? radius * .53 : 0, i ? rnd() * .28 : radius * .42))
    plant(moss, tone(.18 + rnd() * .13, rnd() * .08), p, r, r * .69, r)
    for (let j = 0; j < 13; j++) {
      const axis = radial(j * 2.4, 1, rnd() * 1.65 - .28).normalize()
      const tip = p.clone().addScaledVector(axis, r * .87)
      const l = r * (.26 + rnd() * .36)
      plant(leaf, tone(.23 + rnd() * .29, -.09 * rnd()), tip, l * .39, l, l * .32, axis)
    }
  }
  for (let j = 0; j < flowers; j++) {
    const a = j * 2.4 + rnd() * .4
    const flower = center.clone().add(radial(a, radius * (.5 + rnd() * .5), radius * (.46 + rnd() * .22)))
    blossom(plant, flower, radius * (.085 + rnd() * .06), tint, a)
  }
  for (let j = 0; j < 3; j++) {
    const offset = radial(j * 2.1, radius * .81, 0)
    const from = center.clone().add(offset)
    const end = from.clone().add(point(.13, -radius * (.62 + rnd() * .92), .12))
    plant(leaf, 0x298575, from.clone().lerp(end, .5), .041, from.distanceTo(end) * .56, .041,
      end.clone().sub(from).normalize())
    plant(leaf, tint, end, .057, .12, .057, up, luminous)
  }
}

function growTree(group, stage, seed, tint, random, glow) {
  const { plant, limb, finish } = nursery(group)
  const rnd = random(seed)
  const maturity = stage / (stage + 16)
  const height = 3.8 + maturity * (7.4 + (seed % 5) * .64)
  const thickness = .23 + maturity * .82
  const reach = 1.15 + maturity * (2.72 - (seed % 5) * .18)
  const angle = (seed * 2.4) % tau
  const lean = .16 + rnd() * .48
  const hue = [.48, .43, .35, .57, .41, .32][seed % 6]
  const bark = [0x77453f, 0x724254, 0x83533f][seed % 3]
  const roots = [], branches = []
  const spine = []
  for (let i = 0; i <= 10; i++) {
    const k = i / 10
    const p = radial(angle + k * 6.7, Math.sin(k * 4) * lean, height * k)
    spine.push(p)
    if (i) {
      const r = thickness * (1.24 - k * 1.06)
      limb(spine[i - 1], p, r, bark)
      plant(moss, bark, p, r * .88, r * .94, r * .88)
    }
  }
  // Each root and bough has its own sequence so later growth keeps older limbs in place.
  for (let i = 0; i < 6 + Math.floor(stage / 5); i++) {
    const a = angle + i * 2.4
    const r = reach * (1.01 + rnd() * .24)
    const path = [spine[1], radial(a, r * .39, .38), radial(a + .18, r * .63, .22),
      radial(a + .1, r * .87, .15), radial(a + .33, r, .04)]
    for (let j = 1; j < path.length; j++) limb(path[j - 1], path[j], thickness * .63 * .64 ** (j - 1), bark)
    limb(path[2], radial(a + .52, r * .94, .08), thickness * .17, bark)
    roots.push(path)
    rosette(plant, path[4], .45 + rnd() * .47, a, tint)
  }
  const crownSize = .68 + maturity * .84
  const count = 3 + Math.floor(stage * .48)
  for (let i = 0; i < count; i++) {
    const roll = random(seed + (i + 1) * 7919)
    const a = angle + i * 2.4 + roll() * .32
    const joint = 3 + (i * 3 + seed) % 5
    const r = reach * (1.24 - joint * .063) * (.79 + roll() * .29)
    const base = spine[joint]
    const elbow = base.clone().add(radial(a, r * .42, height * .083))
    const fork = radial(a + .19, r * .83, height * (joint / 10 + .14))
    const end = radial(a, r, height * (joint / 10 + .22 + roll() * .07))
    const side = fork.clone().add(radial(a + 1.16, r * .43, .48))
    limb(base, elbow, thickness * .43, bark)
    limb(elbow, fork, thickness * .31, bark)
    limb(fork, end, thickness * .21, bark)
    limb(fork, side, thickness * .15, bark)
    const size = crownSize * (.72 + roll() * .35)
    canopy(plant, end, size, tint, hue, roll, 2 + Math.floor(stage / 5))
    canopy(plant, side, size * .58, tint, hue, roll, 1 + Math.floor(stage / 9))
    branches.push([...spine.slice(1, joint + 1), elbow, fork, end])
  }
  canopy(plant, spine[10], crownSize * 1.24, tint, hue, random(seed + 83), 4 + Math.floor(stage / 3))
  for (let i = 0; i < 20; i++) {
    const a = angle + i * 2.4, r = reach + .17 + rnd() * .83
    const p = radial(a, r, .13)
    plant(moss, i % 2 ? 0x155346 : 0x146356, p, .57, .24, .52)
    if (i % 4) rosette(plant, p, .32 + rnd() * .41, a, 0x7affda)
    else {
      const cap = p.clone().add(point(0, .48, 0))
      limb(p, cap, .064, 0xb2cbd5)
      plant(moss, tint, cap, .27, .14, .27, up, luminous)
      glow(group, cap.x, cap.y, cap.z, tint, 2.7, .66)
    }
  }
  finish()
  const aura = glow(group, 0, .38, 0, tint, 1, .45)
  aura.scale.set(reach * 4, reach * 1.48, 1)
  return { roots, branches, spine, reach, height, top: height + crownSize * 1.31 }
}

function village(group, count, seed, tint) {
  const { plant, limb, finish } = nursery(group)
  const timber = 0x865039
  const site = i => radial(seed % 12 * tau / 12 + i * tau / 12, 3.92, 1.18 + (i % 3) * .27)
  for (let i = 0; i * 3 < count; i++) {
    const center = site(i)
    const at = (x, y, z) => center.clone().add(point(x, y, z))
    for (const x of [-.32, .32]) {
      for (const z of [-.32, .32]) {
        limb(at(x, -center.y - .1, z), at(x, 0, z), .079, timber)
      }
    }
    plant(wood, timber, center, .79, .19, .79)
    if (i) {
      const previous = site(i - 1)
      for (let j = 0; j < 5; j++) {
        const p = previous.clone().lerp(center, .32 + j * .09)
        p.y -= .06
        plant(wood, 0xb47c49, p, .26, .12, .26)
      }
    }
    if (count < i * 3 + 2) continue
    plant(wood, 0xd59859, at(0, .54, 0), .54, .93, .54)
    plant(fir, i % 2 ? 0x288778 : 0xb94346, at(0, 1.41, 0), .72, .95, .72)
    for (let k = 0; k < 6; k++) {
      const window = at(0, .59, 0).add(radial(k * tau / 6, .44, 0))
      plant(moss, 0xffdf83, window, .115, .18, .115, up, luminous)
    }
    if (count < i * 3 + 3) continue
    limb(at(0, 1.76, 0), at(0, 2.28, 0), .044, timber)
    plant(leaf, tint, at(0, 2.32, 0), .17, .32, .17, up, luminous)
  }
  finish()
}

export function tree(parent, tint, seed, agents, random, glow, clear) {
  const growth = new T.Group()
  const settlement = new T.Group()
  parent.add(growth, settlement)
  let built = 0
  const flies = new T.InstancedMesh(moss, luminous, 24)
  const motes = new T.InstancedMesh(leaf, luminous, 48)
  flies.frustumCulled = motes.frustumCulled = false
  parent.add(flies, motes)
  const lights = Array.from({ length: 8 }, () => glow(parent, 0, 0, 0, 0xe7ff72, 1.7, .92))
  const wave = Array.from({ length: 4 }, () => glow(parent, 0, 0, 0, tint, 4, 1))
  const matrix = new T.Matrix4(), pos = new T.Vector3()
  let swirl = -Infinity
  let stage, form, paths, warning, start = -Infinity, pending

  function grow(modules) {
    const count = constructionCount(modules, 36)
    if (count !== built) {
      clear(settlement)
      village(settlement, count, seed, tint)
      built = count
    }
    const next = Math.floor(3 * Math.log2(1 + modules / 5))
    if (stage === next) return
    stage = next
    clear(growth)
    form = growTree(growth, stage, seed, tint, random, glow)
    paths = wave.map((_, i) => {
      const root = form.roots[i].slice(1).reverse()
      const branch = i === 0 ? form.spine.slice(1) : form.branches[i % form.branches.length]
      const path = [...root, ...branch].map((p, j) => {
        const radius = j < root.length ? .17 : (1 - p.y / form.height) * (.28 + stage / (stage + 16))
        return p.clone().add(radial(i * 1.6 + j * .65, radius, .12))
      })
      return new T.CatmullRomCurve3(path)
    })
  }
  function setWarning(value) {
    if (warning === value) return
    warning = value
    const color = new T.Color(value ? 0xff160b : 0xeaff76)
    for (let i = 0; i < flies.count; i++) flies.setColorAt(i, color)
    flies.instanceColor.needsUpdate = true
    for (const sprite of lights) sprite.material.color.copy(color)
    if (value) {
      swirl = start = -Infinity
      pending = null
    }
  }
  setWarning(false)
  function trigger(event, now) {
    if (warning || event.kind === 'attention') return
    if (event.kind !== 'tool-pre' && now - swirl >= 2200) swirl = now
    if (now - start < 1250) {
      pending = event
      return
    }
    start = now
    pending = null
    const color = new T.Color(agents[event.source])
    for (const sprite of wave) sprite.material.color.copy(color)
    for (let i = 0; i < motes.count; i++) motes.setColorAt(i, color)
    motes.instanceColor.needsUpdate = true
  }
  function animate(now, reduced) {
    const t = reduced ? 0 : now * .001
    const phase = reduced ? 0 : T.MathUtils.clamp((now - swirl) / 2200, 0, 1)
    const lift = Math.sin(Math.PI * phase)
    const turn = tau * phase * phase * (3 - 2 * phase)
    for (let i = 0; i < flies.count; i++) {
      const a = i * 2.4 + seed + turn + t * (i % 2 ? .24 : -.18)
      const r = form.reach + .49 + .54 * Math.sin(i + t)
      const y = .59 + (i % 8) * form.height * .11 + .32 * Math.sin(i * 5 + t * 1.51)
      pos.set(r * Math.cos(a), y + lift * (form.height - y) * .68, r * Math.sin(a))
      const pulse = .68 + .32 * Math.cos(t * 3 + i)
      const s = (warning ? .123 : .061 + .071 * lift) * pulse
      flies.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(pos))
      if (i < lights.length) {
        lights[i].position.copy(pos)
        lights[i].scale.setScalar(warning ? 3.8 : 1.76 + lift * 1.9)
        lights[i].material.opacity = pulse * (warning ? 2 : 1)
      }
    }
    flies.instanceMatrix.needsUpdate = true
    if (pending && now - start >= 1250) trigger(pending, now)
    const age = (now - start) / 1250
    motes.visible = !reduced && age < 1.42
    for (const sprite of wave) sprite.visible = motes.visible
    if (!motes.visible) return
    paths.forEach((path, i) => {
      const sprite = wave[i]
      path.getPointAt(Math.min(1, age), sprite.position)
      sprite.scale.setScalar(3 + 3 * age)
      sprite.material.opacity = Math.min(1.55, (1.42 - age) * 4)
      for (let j = 0; j < 12; j++) {
        const k = age - j * .021
        const s = k < 0 || k > 1 ? 0 : .135 * (1 - j / 12)
        path.getPointAt(T.MathUtils.clamp(k, 0, 1), pos)
        motes.setMatrixAt(i * 12 + j, matrix.makeScale(s, s * 1.4, s).setPosition(pos))
      }
    })
    motes.instanceMatrix.needsUpdate = true
  }
  return { grow, animate, trigger, setWarning, top: () => form.top }
}
