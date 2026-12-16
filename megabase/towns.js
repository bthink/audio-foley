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

function waterfront(parent, count, level, seed, tint) {
  const { frame, mount } = assembly(parent)
  const add = frame()
  const radius = 2.26 + count * .12
  const heading = .56 + Math.sin(seed) * .16
  const lots = count + 5
  const terrace = radius - 1.34
  add(round, stone, 0, .56, 0, terrace + .51, 1.12)
  add(round, trim, 0, 1.1, 0, terrace + .54, .12)
  const height = 4.65 + level * .64 + .2 * Math.cos(seed)
  const floors = Math.floor((height - 1.2) / .88)
  house(frame(heading), ivory, tiles[1], floors, 1.44, height - floors * .88, false)
  add(round, timber, 0, height + .93, 0, .026, .74)
  // Inner houses climb up to the summit. Keep the staircase open at the front.
  const inner = 4 + Math.floor(count / 2)
  for (let i = 1; i < inner; i++) {
    const angle = heading + tau * i / inner
    const base = 1.12 + (i % 3) * .22
    const plot = frame(angle, terrace * .68)
    if (i) plot(round, stone, 0, base / 2, 0, .89, base)
    house(plot, i % 4 ? walls[(seed + i * 3) % walls.length] : tint,
      tiles[i % 3], 2 + Math.floor(level / 2) + (i % 2), 1.42, base, i % 4 === 1)
  }
  // A covered passage connects the upper houses above the front steps.
  const gate = frame(heading, terrace * .73)
  const lintel = 2.64 + level * .14
  for (const sign of [-1, 1]) {
    gate(box, stone, sign * .66, lintel / 2, 0, .39, lintel, .93)
    gate(box, trim, sign * .66, lintel - .28, 0, .45, .11, 1)
  }
  gate(box, stone, 0, lintel, 0, 1.77, .23, .95)
  house(gate, walls[(seed + 2) % walls.length], tiles[seed % 3], 1 + Math.floor(level / 3), 1.62, lintel + .11, false)
  const portal = frame(heading, terrace * .73 + .59)
  railing(portal, lintel + .11, .26, 1.76)
  portal(box, stone, 0, lintel, .1, 1.8, .2, .5)
  for (let i = 0; i < lots; i++) {
    const angle = heading + tau * i / lots + (i ? .21 * (1 - 2 * i / lots) : 0)
    const reach = radius - .98 + .23 * Math.sin(seed + i * 7)
    const plot = frame(angle, reach)
    const base = .58 + (i % 3) * .21
    plot(round, 0x75b9b7, 0, .024, 0, 1.27, .045)
    plot(round, 0xc3e6d9, 0, .05, 0, 1.15, .03)
    if (!i) {
      for (let step = 0; step < 15; step++) {
        const h = .13 + Math.min(step, 9) * .137 + Math.max(0, step - 9) * .07
        plot(box, stone, 0, h / 2, 1.51 - step * .16, .94, h, .18)
        for (const side of [-1, 1]) {
          plot(box, deep, side * .46, h + .14, 1.51 - step * .16, .022, .3, .022)
          plot(box, deep, side * .46, h + .29, 1.51 - step * .16, .035, .035, .17)
        }
      }
      continue
    }
    plot(round, stone, 0, base / 2, 0, 1.08, base)
    plot(round, trim, 0, base, 0, 1.09, .1)
    plot(round, stone, 0, base + .06, 0, 1.04, .06)
    railing(plot, base + .1, .95, .92)
    if (i % 4 === 2) {
      plot(round, timber, 0, base + .29, .46, .22, .42)
      plot(leaf, 0x4c9874, 0, base + .78, .46, .34, .55)
    } else {
      const floors = 1 + (seed + i) % 2 + Number(i % 5 === 1)
      house(plot, walls[(seed + i * 5) % walls.length], tiles[(seed + i) % 3],
        floors, 1.24, base + .09, i % 4 === 3)
    }
  }
  mount()
  return { radius, height }
}

export function town(group, tint, seed, rnd, agents) {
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
      if (mesh.material === ink) continue
      const mirror = new T.InstancedMesh(mesh.geometry, plaster, 0)
      mirror.instanceMatrix = mesh.instanceMatrix
      mirror.instanceColor = mesh.instanceColor
      mirror.count = mesh.count
      reflection.add(mirror)
    }
    radius = layout.radius
    height = layout.height
    flag.position.y = height + 1.19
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
    const distance = radius + 1.25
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
  return { grow, animate, trigger, top: () => (height + 1.62) * group.scale.y }
}
