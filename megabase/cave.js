import * as T from './three.module.min.js'
import { constructionCount } from './territory.js'

const rock = new T.DodecahedronGeometry(1)
const basalt = new T.MeshLambertMaterial({ flatShading: true })
const luminous = new T.MeshBasicMaterial({ vertexColors: true })
const prism = new T.LatheGeometry([
  new T.Vector2(.96, 0), new T.Vector2(1, .74), new T.Vector2(0, 1),
], 6).toNonIndexed()

// Separate faces keep sharp highlights while the roots fade into the rock.
const colors = []
for (let i = 0; i < prism.attributes.position.count; i++) {
  const y = prism.attributes.position.getY(i)
  const facet = [.13, 1.3, .46, .09, .85, .29][Math.floor(i / 12)]
  const value = y === 1 ? 2.4 : (i % 12 >= 6 ? 1.75 : y + .24) * facet + .025
  colors.push(value, value, value * 1.25)
}
prism.setAttribute('color', new T.Float32BufferAttribute(colors, 3))

function batch(parent, shape, material, count) {
  const mesh = new T.InstancedMesh(shape, material, count)
  parent.add(mesh)
  return mesh
}

function place(mesh, i, angle, radius, y, width, height, tilt, color) {
  const item = new T.Object3D()
  item.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius)
  item.rotation.set(tilt, angle, 0, 'YXZ')
  item.scale.set(width, height, width)
  item.updateMatrix()
  mesh.setMatrixAt(i, item.matrix)
  mesh.setColorAt(i, new T.Color(color))
}

export function cavern(parent, rand) {
  const stone = batch(parent, rock, basalt, 1100)
  const veins = batch(parent, prism, luminous, 420)
  place(stone, 0, 0, 0, -2, 150, 1.6, 0, 0x101028)
  for (let i = 1; i < stone.count; i++) {
    const wall = i < 220
    const a = rand() * Math.PI * 2
    const r = wall ? 28 + rand() * 18 : 4 + rand() * 29
    const w = wall ? 2 + rand() * 4 : .2 + rand() * 1.45
    place(stone, i, a, r, -.65, w, wall ? 3 + rand() * 13 : w * .55,
      rand() * .28, i % 2 ? 0x242041 : 0x122139)
  }
  for (let i = 0; i < veins.count; i++) {
    place(veins, i, rand() * 6.28, 5 + rand() * 23, -.42, .06 + rand() * .13,
      .45 + rand() * .8, rand() * .8, i % 3 ? 0x38589c : 0x734aa8)
  }
  // Move the walls beyond the outermost ten-unit project ring.
  let previousCount
  return (_, count, camera, districts) => {
    if (count === previousCount) return
    previousCount = count
    let radius = 0
    for (const { pos } of districts.values()) radius = Math.max(radius, pos.length())
    const scale = Math.max(1, (radius + 14) / 28)
    stone.scale.set(scale, 1, scale)
  }
}

export function formation(parent, tint, rand, agents, glow) {
  const base = batch(parent, rock, basalt, 22)
  place(base, 0, 0, 0, -.42, 3.65, 1, 0, 0x312952)
  const offset = rand() * 6.28
  for (let i = 1; i < base.count; i++) {
    place(base, i, i * 2.4, 2.4 + rand() * .8, -.2, .5 + rand() * .65,
      .45 + rand() * .72, rand(), 0x263055)
  }
  const gems = batch(parent, prism, luminous, 26)
  const shades = [], shards = []
  for (let i = 0; i < gems.count; i++) {
    const shade = new T.Color(tint).lerp(new T.Color(0xffffff), rand() * .09)
    shades.push(shade)
    shards.push({
      angle: offset + i * 2.4,
      radius: i ? .55 + rand() * .86 : 0,
      width: i ? .28 + rand() * .43 : .94,
      length: i ? .34 + rand() * .4 : 1,
      tilt: i ? .34 + rand() * .53 : .12,
    })
  }
  let height
  const halo = glow(parent, 0, 1, 0, tint, 8, 1)
  const spark = glow(parent, 0, 0, 0, tint, 6, 1)
  let start = -Infinity, warning = false
  return {
    grow(modules) {
      gems.count = 6 + constructionCount(modules, 20)
      height = 2 + Math.min(5, Math.log2(1 + modules) * .48)
      for (let i = 0; i < gems.count; i++) {
        const { angle, radius, width, length, tilt } = shards[i]
        place(gems, i, angle, radius, .18, width, height * length, tilt,
          warning ? 0xff431c : shades[i])
      }
      gems.instanceMatrix.needsUpdate = gems.instanceColor.needsUpdate = true
      gems.boundingSphere = null
      halo.position.y = height * .57
    },
    top: () => height + .22,
    setWarning(value) {
      if (warning === value) return
      warning = value
      const alert = new T.Color(0xff431c)
      halo.material.color.set(value ? alert : tint)
      shades.forEach((shade, i) => gems.setColorAt(i, value ? alert : shade))
      gems.instanceColor.needsUpdate = true
    },
    trigger(event, now) {
      start = now
      spark.material.color.set(agents[event.source] ?? tint)
    },
    animate(now, reduced) {
      const age = (now - start) / 1400
      const pulse = reduced ? 0 : Math.sin(now * .002 + offset)
      halo.material.opacity = (warning ? 1.6 : .52) + .21 * pulse
      spark.visible = !reduced && !warning && age < 1
      if (spark.visible) {
        spark.position.y = age * height
        spark.material.opacity = 2 * Math.sin(age * Math.PI)
      }
    },
  }
}
