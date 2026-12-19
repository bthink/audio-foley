import * as T from './three.module.min.js'
import { constructionCount } from './territory.js'

const stone = 0x39343a
const iron = 0x1e1b21
const brass = 0x92704a
const ember = 0xff9a47
const alert = 0xff3f29

const roof = new T.ConeGeometry(1, 1, 4)
roof.rotateY(Math.PI / 4)
const roofMaterial = new T.MeshLambertMaterial({ color: iron })

const arch = new T.Shape()
arch.moveTo(-.5, 0)
arch.lineTo(.5, 0)
arch.lineTo(.5, .61)
arch.quadraticCurveTo(.47, .81, 0, 1)
arch.quadraticCurveTo(-.47, .81, -.5, .61)
arch.closePath()
const windowShape = new T.ShapeGeometry(arch)
const windowMaterial = new T.MeshBasicMaterial({ color: ember })

export function ashlands(parent, rand, parts) {
  const ground = parts()
  ground.box(0, -1.02, 0, 400, 1, 400, 0x261d22)
  for (let lane = -5; lane <= 5; lane++) {
    const offset = lane * 10 + 5
    ground.box(offset, -.46, 0, .64, .12, 118, iron)
    ground.box(0, -.46, offset, 118, .12, .64, iron)
    ground.light(offset, -.39, 0, .025, .02, 118, 0x874125)
    ground.light(0, -.38, offset, 118, .02, .025, 0x874125)
  }
  for (let i = 0; i < 80; i++) {
    const x = (rand() - .5) * 55, z = (rand() - .5) * 55
    const width = .45 + rand() * 1.15
    ground.box(x, -.48, z, width, .13, .52, iron)
    for (let grille = -1; grille <= 1; grille++) {
      ground.box(x, -.405, z + grille * .12, width * .81, .02, .04, stone)
    }
  }
  ground.mount(parent)

  const rim = new T.Group()
  const ruins = parts()
  for (let i = 0; i < 144; i++) {
    const angle = i * 2.4
    const radius = 28 + rand() * 21
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius
    const h = 1 + rand() ** 2 * 11
    const w = 1 + rand() * 2.5
    ruins.box(x, h / 2 - .5, z, w, h, w, i % 2 ? stone : iron, angle)
    ruins.box(x, h - .5, z, w * .72, .24, w * .72, iron, angle)
    if (i % 3 === 0) ruins.light(x, h + .1, z, .14, .3, .14, 0xbe5030)
  }
  ruins.mount(rim)
  parent.add(rim)
  let previousCount
  return (_, count, camera, districts) => {
    if (count === previousCount) return
    previousCount = count
    let edge = 0
    for (const { pos } of districts.values()) edge = Math.max(edge, pos.length())
    const scale = Math.max(1, (edge + 12) / 28)
    rim.scale.set(scale, 1, scale)
  }
}

function tower(parent, x, z, h, w, tint, parts) {
  const group = new T.Group()
  group.position.set(x, .18, z)
  parent.add(group)
  const { box, light, mount } = parts()
  box(0, h / 2, 0, w, h, w, stone)
  box(0, h - .12, 0, w * 1.15, .29, w * 1.15, brass)
  box(0, .26, 0, w * 1.23, .52, w * 1.23, iron)
  const banner = new T.Color(tint).lerp(new T.Color(0x45182b), .62)
  const windowRows = h > 4 ? 2 : 1
  const windows = new T.InstancedMesh(windowShape, windowMaterial, 4 * windowRows)
  const matrix = new T.Matrix4(), scale = new T.Vector3(w * .3, h * .26, 1)
  for (let face = 0; face < 4; face++) {
    const angle = face * Math.PI / 2
    const dx = Math.sin(angle), dz = Math.cos(angle)
    box(dx * w * .51, h * .81, dz * w * .51, w * .82, .15, .14, brass, angle)
    for (const side of [-1, 1]) {
      box(dx * w * .48 + dz * w * .38 * side, h * .42, dz * w * .48 - dx * w * .38 * side,
        w * .13, h * .84, w * .25, iron, angle)
    }
    if (windowRows === 2) {
      box(dx * w * .52, h * .16, dz * w * .52, w * .34, h * .23, .055, banner, angle)
      box(dx * w * .54, h * .21, dz * w * .54, w * .18, .06, .06, brass, angle)
      box(dx * w * .54, h * .16, dz * w * .54, .06, h * .15, .06, brass, angle)
    }
    for (let row = 0; row < windowRows; row++) {
      matrix.makeRotationY(angle).scale(scale).setPosition(dx * (w / 2 + .01), h * (.24 + row * .29), dz * (w / 2 + .01))
      windows.setMatrixAt(face * windowRows + row, matrix)
    }
  }
  group.add(windows)
  const spire = new T.Mesh(roof, roofMaterial)
  const tip = h + w * 1.5
  spire.scale.set(w * .76, w * 1.5, w * .76)
  spire.position.y = h + w * .75
  group.add(spire)
  box(0, tip + .18, 0, .08, .45, .08, brass)
  light(0, tip + .42, 0, .17, .14, .17, tint)
  mount(group)
  return { group, top: tip + .67 }
}

export function citadel(parent, tint, rand, agents, parts, glow) {
  const { box, light, mount } = parts()
  box(0, -.25, 0, 7.6, .48, 7.6, iron)
  box(0, .02, 0, 6.9, .34, 6.9, stone)
  for (const side of [-1, 1]) {
    box(side * 3.35, .29, 0, .34, .44, 6.9, iron)
    box(0, .29, side * 3.35, 6.9, .44, .34, iron)
    light(0, .13, side * 3.8, 1.1, .07, .06, tint)
    light(side * 3.8, .13, 0, .06, .07, 1.1, tint)
    for (const offset of [-1.04, 1.04]) {
      box(side * 1.64, .37, offset, 1.54, .23, .15, brass)
      box(offset, .37, side * 1.64, .15, .23, 1.54, brass)
      box(side * 2.45, .48, offset, .26, .44, .31, iron)
      box(offset, .48, side * 2.45, .31, .44, .26, iron)
      light(side * 2.45, .72, offset, .11, .04, .08, ember)
      light(offset, .72, side * 2.45, .08, .04, .11, ember)
    }
    for (let slit = -2; slit <= 2; slit++) {
      box(slit * .24, .45, side * 3.36, .12, .09, .41, brass)
      box(side * 3.36, .45, slit * .24, .41, .09, .12, brass)
    }
  }
  mount(parent)

  const keep = tower(parent, 0, 0, 4.7 + rand() * 1.3, 1.9, tint, parts)
  const sites = [
    [2.28, 2.28], [-2.28, -2.28], [-2.28, 2.28], [2.28, -2.28],
    [0, 2.46], [0, -2.46], [2.46, 0], [-2.46, 0],
  ]
  const wings = sites.map(([x, z]) => tower(parent, x, z, 2.1 + rand() * 1.65, 1.05, tint, parts).group)
  const beacon = glow(parent, 0, keep.top, 0, tint, 4.5, .45)
  const spark = glow(parent, 0, 0, 0, tint, 3.8, 0)
  spark.visible = false
  let started = -Infinity, warning = false, height = keep.top
  return {
    grow(modules) {
      const stages = constructionCount(modules, 16)
      wings.forEach((wing, i) => { wing.visible = i < stages })
      keep.group.scale.y = 1 + Math.max(0, stages - wings.length) * .047
      height = keep.top * keep.group.scale.y
      beacon.position.y = height
    },
    top: () => height,
    setWarning(value) {
      warning = value
      beacon.material.color.set(value ? alert : tint)
      beacon.material.opacity = value ? 1.5 : .45
    },
    trigger(event, now) {
      started = now
      spark.material.color.set(agents[event.source] ?? tint)
    },
    animate(now, reduced) {
      const age = (now - started) / 1250
      spark.visible = !reduced && !warning && age >= 0 && age < 1
      if (spark.visible) {
        spark.position.y = .3 + age * height
        spark.position.z = 1.1 * (1 - age)
        spark.material.opacity = 1.9 * Math.sin(age * Math.PI)
      }
    },
  }
}
