import { trainLengths } from './territory.js'
import * as T from './three.module.min.js'

const tau = Math.PI * 2
const radius = 3.65
const iron = 0x273940, tile = 0xb54429, cream = 0xffe6ae, brass = 0xe9a343
const wood = 0x754732, brick = 0xd27548, glass = 0x275463

function mount(batch, parent) {
  batch.mount(parent)
  for (const mesh of parent.children) {
    if (mesh.isInstancedMesh) mesh.castShadow = mesh.receiveShadow = true
  }
}

export function countryside(parent, rnd, parts) {
  const fields = parts()
  const colors = [0x93af60, 0x799d52, 0xb2ba62, 0x91aa58, 0xdab860, 0x80a967]
  fields.box(0, -.13, 0, 1200, .2, 1200, 0x839d58)
  for (let i = -10; i <= 10; i++) {
    for (let j = -12; j <= 12; j++) {
      const x = i * 6 + (j % 2) * 3, z = j * 4
      const color = colors[Math.floor(rnd() * colors.length)]
      fields.box(x, -.06, z, 5.96, .12, 3.96, color)
      if (color === 0xdab860 || color === 0xb2ba62) {
        for (let row = -7; row <= 7; row++) {
          fields.box(x, 0, z + row * .25, 5.8, .009, .09, color === 0xdab860 ? 0xeac96e : 0xbec86d)
        }
      }
    }
  }
  fields.mount(parent)
  for (const mesh of parent.children) mesh.receiveShadow = true
  return () => {}
}

// Local X follows the track. Positive local Z points outside the loop.
function track(box, x, z, angle, step, curvature = 0) {
  const offset = (side, y, w, h, d, color) =>
    box(x + side * Math.sin(angle), y, z + side * Math.cos(angle), w, h, d, color, angle)
  offset(0, .027, step * 1.14, .05, .61, 0x908579)
  offset(0, .058, .078, .04, .5, wood)
  for (const side of [-.155, .155]) {
    offset(side, .088, step * (1.025 + side * curvature), .036, .039, iron)
  }
}

// The common internal tangent meets both circular tracks without a corner.
export function junction(parent, a, b, parts) {
  const distance = a.distanceTo(b)
  const angle = Math.atan2(a.z - b.z, b.x - a.x) + Math.asin(2 * radius / distance)
  const length = Math.sqrt(distance ** 2 - 4 * radius ** 2)
  const count = Math.ceil(length / .19)
  const batch = parts()
  for (let i = 0; i < count; i++) {
    const t = ((i + .5) / count - .5) * length
    track(batch.box, (a.x + b.x) / 2 + t * Math.cos(angle), (a.z + b.z) / 2 - t * Math.sin(angle), angle, length / count)
  }
  batch.mount(parent)
}

function loop(box, r) {
  const count = Math.ceil(tau * r / .19)
  for (let i = 0; i < count; i++) {
    const a = i * tau / count
    track(box, r * Math.sin(a), r * Math.cos(a), a, tau * r / count, 1 / r)
  }
}

function building(batch, x, z, w, h, d, wall, roof) {
  const { box, light } = batch
  box(x, h / 2, z, w, h, d, wall)
  box(x, .12, z, w + .08, .24, d + .08, 0x88776b)
  for (let i = 0; i < 6; i++) {
    box(x, h + i * .065, z, w + .16, .08, (d + .2) * (1 - i / 6), roof)
  }
  for (const side of [-1, 1]) {
    for (let i = -.32; i <= .33; i += .32) {
      const front = z + side * d / 2
      box(x + i * w, h * .53, front, .21, .38, .05, cream)
      box(x + i * w, h * .53, front, .16, .31, .06, glass)
      light(x + i * w, h * .53, front, .023, .3, .07, brass)
    }
  }
}

function train(parent, r, tint, parts, glow, freight) {
  const cars = []
  for (let i = 0; i < 6; i++) {
    const car = new T.Group()
    parent.add(car)
    cars.push(car)
    const batch = parts()
    const { box, light } = batch
    for (const x of [-.26, .26]) box(x, .18, 0, .18, .16, .42, iron)
    box(0, .285, 0, .88, .11, .45, i ? iron : tile)
    if (!i) {
      box(.13, .48, 0, .56, .31, .36, iron)
      box(.28, .71, 0, .14, .23, .14, iron)
      box(.28, .84, 0, .2, .06, .2, brass)
      box(-.23, .54, 0, .36, .44, .42, tile)
      light(-.23, .61, 0, .22, .17, .43, 0xffbc57)
      box(-.23, .8, 0, .46, .09, .52, iron)
      light(.42, .48, 0, .05, .12, .13, cream)
    } else if (freight) {
      box(0, .51, 0, .79, .35, .43, i % 2 ? brick : tint)
      for (const x of [-.32, 0, .32]) box(x, .51, 0, .04, .36, .45, wood)
    } else {
      box(0, .5, 0, .81, .39, .44, tint)
      for (const x of [-.26, 0, .26]) box(x, .56, 0, .18, .16, .46, glass)
      box(0, .74, 0, .86, .1, .49, cream)
    }
    mount(batch, car)
  }
  const lamp = glow(cars[0], .47, .48, 0, cream, 1.1, .75)
  const steam = Array.from({ length: 6 }, () => {
    const puff = new T.Group()
    const batch = parts()
    batch.box(0, 0, 0, 1, 1, 1, 0xfff9e9)
    batch.mount(puff)
    parent.add(puff)
    return puff
  })
  return (angle, count, reduced, color) => {
    lamp.material.color.setHex(color || cream)
    lamp.scale.setScalar(color ? 2.8 : 1.1)
    cars.forEach((car, i) => {
      car.visible = i < count
      const a = angle - i * .99 / r
      car.position.set(r * Math.sin(a), 0, r * Math.cos(a))
      car.rotation.y = a
    })
    steam.forEach((puff, i) => {
      puff.visible = !reduced
      const age = (angle * 6 + i / steam.length) % 1
      const a = angle + (.28 - age * 1.35) / r
      puff.position.set(r * Math.sin(a), .92 + age * .93, r * Math.cos(a))
      puff.rotation.set(age, a, age * 2)
      puff.scale.setScalar(.055 + Math.sin(age * Math.PI) * .23)
    })
  }
}

export function depot(parent, tint, seed, colors, parts, glow, random) {
  const rnd = random(seed)
  const base = parts()
  const { box } = base
  loop(box, radius)
  box(0, .06, .17, 3.42, .14, 2.35, 0xc8b598)
  box(0, .13, 1.26, 3.4, .04, .085, cream)
  building(base, 0, 0, 2.56, 1.02, 1.15, rnd() < .5 ? brick : 0xeaba77, tile)
  box(0, .76, .64, .48, 1.27, .32, cream)
  box(0, .44, .82, .29, .64, .05, wood)
  box(0, 1.42, .64, .62, .1, .44, iron)
  box(0, 1.15, .81, .3, .3, .04, iron)
  box(0, 1.15, .84, .23, .23, .03, cream)
  box(0, 1.2, .86, .02, .11, .02, iron)
  box(.035, 1.15, .86, .09, .02, .02, iron)
  box(-.91, 1.32, 0, .18, .66, .22, brick)
  box(.88, 1.69, 0, .045, .84, .045, iron)
  box(1.13, 1.96, 0, .49, .29, .04, tint)
  for (let i = 0; i < 13; i++) {
    const a = i * tau / 13
    const x = Math.sin(a) * 2.15, z = Math.cos(a) * 2.15
    if (z > 1 || (z < -1 && Math.abs(x) < 1.2)) continue
    const h = .52 + rnd() * .8
    box(x, .22, z, .1, .44, .1, wood)
    for (let j = 0; j < 3; j++) {
      const w = .52 - j * .13
      box(x, .29 + h * (.2 + j * .3), z, w, h * .4, w, [0x26583e, 0x36764b, 0x579850][j], a)
    }
  }
  box(1.46, .75, 1.18, .07, 1.3, .07, iron)
  box(1.46, 1.38, 1.18, .26, .38, .24, iron)
  mount(base, parent)
  const signal = glow(parent, 1.46, 1.4, 1.18, 0x77ff8a, 1.1, .95)
  signal.material.depthTest = false
  const bulb = new T.Group()
  const lens = parts()
  lens.light(1.46, 1.4, 1.18, .28, .17, .27, 0x43f579)
  lens.mount(bulb)
  parent.add(bulb)
  let aspect = 0x43f579
  const passenger = train(parent, radius, tint, parts, glow, false)
  let freight, lengths, modules = -1, warning = false, until = 0, color
  const phase = rnd() * tau
  function grow(next) {
    lengths = trainLengths(next)
    if (modules >= 250) {
      modules = next
      return
    }
    const additions = parts()
    const crossed = n => modules < n && next >= n
    if (crossed(15)) {
      for (const x of [-1.12, -.46, .46, 1.12]) additions.box(x, .49, 1.13, .055, .75, .055, iron)
      additions.box(0, .89, 1, 2.59, .09, .68, 0x336760)
      additions.box(0, .88, 1.35, 2.59, .1, .04, tint)
    }
    if (crossed(50)) building(additions, 0, -1.55, 1.74, .77, .77, wood, iron)
    if (lengths.freight && !freight) {
      loop(additions.box, 2.77)
      freight = train(parent, 2.77, tint, parts, glow, true)
    }
    if (crossed(250)) {
      additions.box(-1.48, .91, .21, .32, 1.82, .36, brick)
      additions.box(-1.48, 1.84, .21, .7, .66, .7, wood)
      for (const y of [1.59, 2.07]) additions.box(-1.48, y, .21, .72, .07, .72, iron)
      additions.box(-1.48, 2.23, .21, .82, .14, .82, tile)
    }
    mount(additions, parent)
    modules = next
  }
  return {
    grow,
    top: () => modules >= 250 ? 2.45 : 2.2,
    setWarning(value) { warning = value },
    trigger(event, time) {
      color = colors[event.source]
      until = time + (event.kind === 'complete' ? 2300 : 1400)
    },
    animate(time, reduced) {
      const active = !reduced && time < until && color
      const next = warning ? 0xff2415 : active || 0x43f579
      if (next !== aspect) {
        aspect = next
        signal.material.color.setHex(aspect)
        const mesh = bulb.children[0]
        mesh.setColorAt(0, signal.material.color)
        mesh.instanceColor.needsUpdate = true
      }
      signal.scale.setScalar(warning ? 3 + (reduced ? 0 : .6 * Math.sin(time / 160)) : active ? 2 : 1)
      const t = reduced ? 0 : time
      passenger(phase + t * .00048, lengths.passenger, reduced, active)
      if (freight) freight(phase + t * .00034, lengths.freight, reduced, active)
    },
  }
}
