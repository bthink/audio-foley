import * as T from './three.module.min.js'

const tau = Math.PI * 2
const ivory = 0xfff1cc, stone = 0x99a3a2, deep = 0x25445b, timber = 0x834c38
const walls = [0xfb4053, 0xff9970, 0x39ceb3, 0xfff6df, 0x57cde2, 0xe76689, 0xcada87]
const tiles = [0xd47e61, 0xe6a078, 0xe2bb85]
const plaster = new T.MeshLambertMaterial({ flatShading: true })
const ink = new T.MeshBasicMaterial({ color: 0x51384b, side: T.BackSide })
const trim = 0x994158
// Use local distances so masonry keeps its scale around rotated facades.
plaster.onBeforeCompile = shader => {
  const varying = 'varying vec3 vMasonry;\n'
  shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vec3 local = position * size;
    float horizontal = abs(normal.z) > .5 ? local.x : local.z;
    vMasonry = vec3(horizontal, local.y, min(size.x, size.z));
    if (abs(normal.y) > .5) vMasonry.xy = vec2(local.z, local.x * 1.35);
  `)
  shader.fragmentShader = varying + shader.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    vec2 cell = vMasonry.xy * vec2(3.9, 6.2);
    cell.x += .5 * mod(floor(cell.y), 2.);
    float grain = fract(sin(dot(floor(cell), vec2(12.9898,78.233))) * 43758.5453);
    vec2 gap = abs(fract(cell) - .5);
    float seam = smoothstep(.405, .5, max(gap.x, gap.y));
    float strength = smoothstep(.12, .4, vMasonry.z) * (1. - smoothstep(.32, 1.1, length(fwidth(cell))));
    diffuseColor.rgb *= 1. + strength * ((grain - .5) * .28 - seam * .21);
  `)
}
const wing = new T.BufferGeometry()
wing.setAttribute('position', new T.Float32BufferAttribute([
  0, 0, 0, .13, .08, .045, .09, .06, -.07,
  .13, .08, .045, .09, .06, -.07, .28, .035, -.095,
], 3))
const feather = new T.MeshBasicMaterial({ color: 0xfff9df, side: T.DoubleSide })
const water = new T.MeshBasicMaterial({ color: 0x438791, transparent: true, opacity: .82 })
water.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52,.75,.76), smoothstep(.7, 1.65, gl_FragCoord.z / gl_FragCoord.w / 46.));
  `)
}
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
const dial = new T.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2)
const leaf = new T.IcosahedronGeometry(1, 1)

// Build in facade coordinates. Batch the entire waterfront by geometry.
function assembly(parent, material = plaster) {
  const batches = new Map()
  function frame(angle = 0, originX = 0, originZ = 0) {
    const s = Math.sin(angle), c = Math.cos(angle)
    return (shape, color, x, y, z, w, h, d = w, turn = 0) => {
      const matrix = new T.Matrix4().makeRotationY(angle + turn)
      matrix.scale(new T.Vector3(w, h, d))
      matrix.setPosition(originX + c * x + s * z, y, originZ + c * z - s * x)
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
      if (material === plaster) {
        const outlines = items.filter(([m]) => Math.abs(m.determinant()) > .12)
        if (outlines.length) {
          const lines = new T.InstancedMesh(geometry, ink, outlines.length)
          outlines.forEach(([m], i) => {
            const size = new T.Vector3().setFromMatrixScale(m)
            const expansion = new T.Vector3(1, 1, 1).divide(size).multiplyScalar(.026).addScalar(1)
            lines.setMatrixAt(i, m.clone().scale(expansion))
          })
          parent.add(lines)
        }
      }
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

function windowPane(add, x, y, z) {
  add(box, ivory, x, y, z, .33, .38, .052)
  add(box, deep, x, y, z + .032, .245, .3, .025)
  add(box, ivory, x, y, z + .05, .036, .31, .018)
  add(box, ivory, x, y, z + .05, .25, .038, .018)
}

function railing(add, y, z, width) {
  add(box, trim, 0, y, z, width, .095, .1)
  for (let j = -3; j <= 3; j++) add(box, deep, j * width / 6, y + .17, z, .021, .32, .021)
  add(box, deep, 0, y + .33, z, width, .028, .028)
}

function house(add, color, tile, floors, width, base, tower) {
  const eaves = base + floors * .88
  if (tower) {
    add(round, color, 0, (base + eaves) / 2, 0, .59, eaves - base)
    add(round, trim, 0, eaves, 0, .64, .1)
    add(spire, tile, 0, eaves + .39, 0, .71, .74)
    add(spire, trim, 0, eaves + .85, 0, .16, .6)
    add(leaf, trim, 0, eaves + 1.06, 0, .09, .12)
    for (let i = 0; i < floors; i++) windowPane(add, 0, base + .46 + .88 * i, .59)
    return
  }
  add(box, color, 0, (base + eaves) / 2, 0, width, eaves - base, 1.24)
  add(box, trim, 0, base + .07, 0, width + .05, .14, 1.28)
  add(box, trim, 0, eaves, 0, width + .08, .1, 1.32)
  add(roof, tile, 0, eaves + .04, 0, width + .18, .63, 1.43)
  add(roof, color, 0, eaves, .716, width, .57, .025)
  add(box, deep, 0, eaves + .21, .74, .14, .14, .025)
  for (let floor = 0; floor < floors; floor++) {
    const y = base + .46 + floor * .88
    if (!floor) {
      add(box, ivory, -.23, y - .12, .63, .39, .7, .07)
      add(box, timber, -.23, y - .14, .68, .28, .64, .045)
      add(leaf, 0xffee8e, .18, y + .07, .7, .082, .09)
    } else windowPane(add, 0, y, .63)
    for (const side of [-1, 1]) {
      add(box, ivory, side * width / 2, y, .13, .045, .36, .3)
      add(box, deep, side * (width / 2 + .03), y, .13, .025, .27, .22)
    }
  }
}

// Sites run from the landmark out to the later extensions. Coordinates are
// in the local street grid, before the whole town turns towards the camera.
// Each site supplies x, z, starting floors and a preferred building type.
const plans = [
  { // A deep harbour with two unequal arms
    pier: true,
    sites: [
      [-.85, -1.23, 4, 'clock'], [.56, -1.46, 3], [-1.97, -.45, 3, 'tower'], [1.84, -.91, 2],
      [-2.19, .88, 2], [2.28, .42, 3, 'tower'], [-1.83, 2.14, 1], [.25, -.24, 0],
      [1.57, -2.14, 2], [-.61, -2.51, 2], [2.46, 1.69, 1], [-2.77, -1.53, 1],
      [.65, -2.74, 2], [-2.98, .08, 1],
    ],
  },
  { // Two banks with a timber footbridge over the channel
    bridge: true,
    sites: [
      [-1.49, -.56, 4, 'tower'], [1.54, .12, 3], [-1.66, .84, 2], [1.77, -1.28, 3, 'tower'],
      [-2.71, -.94, 2], [2.43, 1.18, 1], [-1.41, -1.96, 2], [1.47, 2.03, 0],
      [-2.75, .39, 1], [2.99, -.35, 2], [-2.11, 2.11, 1], [1.28, -2.51, 1],
      [-2.6, -2.12, 2], [2.75, -1.77, 1],
    ],
  },
  { // Long crooked street along a low breakwater
    pier: true,
    sites: [
      [1.56, -.52, 3, 'tower'], [.22, -.13, 2], [-1.19, .13, 2], [-2.57, .61, 1],
      [2.81, -1, 2], [-.64, -1.15, 2], [.87, 1.01, 1], [-1.85, -.99, 0],
      [2.18, .74, 1], [-.51, 1.46, 1], [.71, -1.68, 2], [-2.16, 1.87, 1],
      [1.98, -1.96, 1], [-2.97, -.68, 1],
    ],
  },
  { // A steep citadel with a lower waterfront terrace
    hill: true,
    sites: [
      [.08, -.42, 5, 'tower'], [-1.17, -.87, 3, 'tower'], [1.25, -.98, 3], [.85, .79, 2, 'tower'],
      [-.71, .82, 2], [.13, -1.79, 3], [-2.01, .22, 1], [2.11, .12, 0],
      [-1.89, 1.56, 2], [.43, 2.13, 1], [1.85, 1.55, 2], [-1.36, -2.16, 1],
      [1.52, -2.28, 2], [-2.52, -1.06, 1],
    ],
  },
  { // A wedge narrowing towards a lookout on the point
    sites: [
      [-1.23, -1.38, 4], [.14, -1.47, 3], [1.52, -1.26, 3, 'tower'], [-.57, -.27, 2],
      [.8, -.01, 2], [.52, 1.28, 1], [.22, 2.62, 3, 'beacon'], [-2.49, -.95, 0],
      [-1.9, .27, 2], [2.18, -.07, 1], [-.92, 1.17, 1], [-.51, -2.63, 2],
      [.92, -2.54, 1], [2.66, -1.69, 1],
    ],
  },
]

function steps(plot, base, edge) {
  const n = Math.ceil(base / .13)
  for (let i = 0; i < n; i++) {
    const h = base * (1 - i / n)
    const z = edge + i * .145
    plot(box, stone, 0, h / 2, z, .84, h, .16)
    for (const sign of [-1, 1]) {
      plot(box, deep, sign * .41, h + .14, z, .023, .3, .023)
      plot(box, deep, sign * .41, h + .29, z, .033, .035, .16)
    }
  }
}

function jetty(plot, base, edge) {
  for (let i = 0; i < 7; i++) {
    plot(box, timber, 0, base - .07, edge + i * .13, .77, .12, .119)
  }
  for (const sign of [-1, 1]) {
    for (const z of [.12, .74]) {
      plot(round, timber, sign * .38, base * .57, edge + z, .063, base * 1.14)
      plot(round, ivory, sign * .38, base * 1.14, edge + z, .068, .046)
    }
  }
}

function clockFace(plot, y) {
  plot(dial, trim, 0, y, .69, .375, .375, .09)
  plot(dial, ivory, 0, y, .75, .32, .32, .04)
  plot(box, deep, .075, y, .782, .2, .04, .02)
  plot(box, deep, 0, y + .09, .782, .036, .22, .02)
  plot(box, trim, 0, y - .46, 0, 1.53, .09, 1.35)
}

function beacon(plot, base, floors) {
  const top = base + floors * .88
  for (let i = 0; i < floors; i++) {
    plot(round, i % 2 ? walls[0] : ivory, 0, base + i * .88 + .44, 0, .54, .88)
  }
  plot(round, trim, 0, top, 0, .78, .15)
  plot(round, deep, 0, top + .38, 0, .43, .69)
  plot(round, 0xffee8e, 0, top + .4, 0, .45, .41)
  plot(spire, tiles[0], 0, top + .96, 0, .58, .54)
}

function scaffolding(plot, eaves, color) {
  for (const x of [-.54, 0, .54]) {
    plot(box, timber, x, eaves - .38, .92, .055, 1.64, .055)
  }
  for (const y of [eaves - .92, eaves - .04]) {
    plot(box, timber, 0, y, .83, 1.25, .075, .36)
    plot(box, color, 0, y + .33, .95, 1.16, .085, .06)
  }
}

function waterfront(parent, count, level, extensions, seed, tint, plan) {
  const { frame, mount } = assembly(parent)
  // Sample by site, so unlocking a new plot never reshuffles old streets.
  const noise = key => {
    const value = Math.sin(seed + key * 73.37) * 43758.5453
    return value - Math.floor(value)
  }
  const mirror = noise(0) < .5 ? -1 : 1
  const heading = .56 + (noise(1) - .5) * .75
  const c = Math.cos(heading), s = Math.sin(heading)
  const sites = plan.sites.slice(0, count)
  // Rotate through occupied plots only, leaving the planted square intact.
  const buildings = sites.filter(site => site[2]).length
  const completed = Math.floor(extensions / buildings)
  const next = extensions % buildings
  let building = 0
  let radius = 0, height = 0, mast
  const landing = sites.reduce((best, site, i) =>
    site[1] > sites[best][1] ? i : best, 0)
  for (const [i, [u, v, storeys, type]] of sites.entries()) {
    const jitter = k => noise(10 * i + k + 2) - .5
    const x = mirror * (u + jitter(0) * .26)
    const z = v + jitter(1) * .29
    const wx = c * x + s * z, wz = c * z - s * x
    const angle = heading + jitter(2) * .54 + (i === landing ? 0 : .42 * Math.atan2(x, Math.abs(z) + .1))
    const plot = frame(angle, wx, wz)
    const tower = type === 'tower' || type === 'beacon' || (i > 3 && jitter(3) > .34)
    const curved = tower || jitter(4) > .09
    const shape = curved ? round : box
    const width = 1.03 + jitter(5) * .17
    const span = curved ? width : width * 1.8
    const depth = curved ? width : 1.94
    const rise = plan.hill ? Math.max(0, 1.95 - Math.hypot(x, z) * .82) : 0
    const base = (i === landing ? .55 : .78 + jitter(6) * .44) + rise
    const deck = base + .09
    plot(shape, 0x75b9b7, 0, .018, 0, span * 1.18, .03, depth * 1.18)
    plot(shape, 0xc3e6d9, 0, .044, 0, span * 1.08, .025, depth * 1.08)
    plot(shape, stone, 0, base / 2, 0, span, base, depth)
    plot(shape, trim, 0, base, 0, span * 1.015, .1, depth * 1.015)
    plot(shape, stone, 0, base + .06, 0, span * .976, .06, depth * .976)
    const edge = curved ? width * .92 : depth * .48
    if (i === landing) {
      if (plan.pier || type === 'beacon') jetty(plot, deck, edge)
      else steps(plot, deck, edge)
    } else if (z > 0 || !storeys) railing(plot, deck, edge, curved ? .79 : 1.53)
    if (!storeys) {
      for (const sign of [-1, 1]) {
        plot(round, timber, sign * .38, deck + .21, 0, .2, .42)
        plot(leaf, 0x4c9874, sign * .38, deck + .69, 0, .31, .48 + sign * .11)
      }
    } else {
      const growth = i === 0 ? Math.ceil(level * .48) : Math.floor(level * (.32 + jitter(7) * .25))
      const floors = storeys + growth + completed + Number(building < next)
      if (count === plan.sites.length && extensions < maxExtensions && building === next) {
        scaffolding(plot, deck + floors * .88, tint)
      }
      building++
      const color = i === 0 ? tint : walls[(seed + i * 5) % walls.length]
      if (type === 'beacon') beacon(plot, deck, floors)
      else {
        house(plot, color, tiles[(seed + i) % 3], floors, 1.29 + jitter(8) * .32, deck, tower)
        if (type === 'clock') clockFace(plot, deck + floors * .88 - .42)
      }
      const peak = deck + floors * .88 + (type === 'beacon' ? 1.23 : tower ? 1.1 : .65)
      if (peak > height) {
        height = peak
        mast = { x: wx, z: wz }
      }
    }
    radius = Math.max(radius, Math.hypot(x, z) + (i === landing ? 1.81 : 1.18))
  }
  if (plan.bridge) {
    const bridge = frame(heading)
    for (let i = -7; i <= 7; i++) bridge(box, timber, i * .14, .82, 0, .132, .14, .74)
    for (const sign of [-1, 1]) {
      railing(bridge, .9, sign * .35, 2.1)
      bridge(box, timber, sign * .65, .42, 0, .14, .84, .64)
    }
  }
  frame()(round, timber, mast.x, height + .21, mast.z, .026, .66)
  mount()
  return { radius, height, mast }
}

const maxExtensions = 65

export function town(group, tint, seed, rnd, agents, index) {
  const plan = plans[index % plans.length]
  const land = new T.Group(), boat = new T.Group()
  const reflection = new T.Group()
  reflection.scale.y = -.48
  group.add(reflection)
  group.add(land, boat)
  group.scale.set(1.09, .87, 1.09)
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
    const count = Math.min(plan.sites.length, 8 + Math.floor(Math.sqrt(modules / 2)))
    const level = Math.min(6, Math.floor(Math.log2(1 + modules / 10)))
    // All fourteen plots are present at 72 modules. Add six floors per doubling.
    const extensions = modules < 72 ? 0 : Math.min(maxExtensions, Math.floor(6 * Math.log2(modules / 72)))
    const key = [count, level, extensions].join(':')
    if (stage === key) return
    stage = key
    for (const mesh of land.children) mesh.dispose()
    land.clear()
    const layout = waterfront(land, count, level, extensions, seed, tint, plan)
    // A compressed mirror below the translucent sea shares the instance buffers.
    for (const mesh of reflection.children) mesh.dispose()
    reflection.clear()
    for (const mesh of land.children) {
      if (mesh.material === ink) continue
      const mirror = new T.InstancedMesh(mesh.geometry, plaster, 0)
      mirror.instanceMatrix = mesh.instanceMatrix
      mirror.instanceColor = mesh.instanceColor
      mirror.count = mesh.count
      reflection.add(mirror)
    }
    radius = layout.radius
    height = layout.height
    flag.position.set(layout.mast.x, height + .42, layout.mast.z)
  }
  function trigger(event, now) {
    if (attention && now < until && event.kind !== 'attention') return
    attention = event.kind === 'attention'
    until = now + (attention ? 4000 : 2000)
    paint(attention ? 0xff2424 : agents[event.source])
  }
  const phase = rnd() * tau
  const gulls = new T.InstancedMesh(wing, feather, 10)
  gulls.frustumCulled = false
  group.add(gulls)
  const pose = new T.Object3D()
  function animate(now, reduced) {
    const t = reduced ? 0 : now / 1000
    for (let i = 0; i < gulls.count / 2; i++) {
      const bearing = phase + t * .29 + i * 2.38
      const r = radius + .5 + .38 * Math.sin(i * 6.7)
      pose.position.set(Math.sin(bearing) * r, height * .61 + .9 * Math.sin(bearing + i), Math.cos(bearing) * r)
      for (let side = 0; side < 2; side++) {
        pose.rotation.set(0, bearing - Math.PI / 2, (side ? 1 : -1) * .28 * Math.sin(t * 5 + i), 'YXZ')
        pose.scale.x = side ? 1 : -1
        pose.updateMatrix()
        gulls.setMatrixAt(2 * i + side, pose.matrix)
      }
    }
    gulls.instanceMatrix.needsUpdate = true
    const a = phase + t * .13
    const distance = Math.min(5.02, radius + .65)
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
  return { grow, animate, trigger, top: () => (height + 1.04) * group.scale.y }
}
