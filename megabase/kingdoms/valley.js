import { walkersAt } from './walkers.js'
import { drawWater, drawRailing } from './water.js'

// Lay out the valley in the terrain artist's pixel coordinates.
export const mapWidth = 1672
export const mapHeight = 941
export const sites = [
  { x: 328, y: 198, labelY: 294 },
  { x: 919, y: 320, labelY: 163 },
  { x: 363, y: 662, labelY: 625 },
  { x: 1334, y: 223, labelY: 266 },
  { x: 755, y: 659, labelY: 539 },
  { x: 244, y: 392, labelY: 285 },
  { x: 1237, y: 564, labelY: 507 },
  { x: 853, y: 191, labelY: 138 },
]

// Atlas, source rectangle, optional chimney in atlas pixels.
const frames = {
  laundry: ['craft', 10, 3, 528, 483, 300, 26],
  smith: ['craft', 1124, 1, 396, 501],
  seller: ['craft', 122, 505, 322, 514],
  logger: ['craft', 501, 457, 497, 558],
  sheaf: ['craft', 1107, 509, 372, 508],
  shop: ['trades', 21, 33, 454, 470],
  forge: ['trades', 499, 28, 526, 472, 678, 58],
  apple: ['trades', 1036, 25, 490, 474],
  guard: ['trades', 119, 517, 286, 465],
  reaper: ['trades', 513, 572, 454, 398],
  garden: ['trades', 1002, 562, 516, 427],
  keep: ['keep', 42, 8, 1524, 952],
  inn: ['village', 755, 532, 648, 554, 1189, 549],
  saw: ['village', 730, 13, 692, 519, 935, 42],
  farm: ['village', 39, 539, 656, 547, 429, 557],
  home: ['orchard', 40, 4, 500, 432, 209, 18],
  oak: ['orchard', 555, 5, 425, 422],
  stall: ['market', 134, 74, 593, 465],
  mill: ['market', 940, 6, 468, 547],
  cart: ['market', 127, 651, 699, 316],
  well: ['market', 988, 562, 382, 450],
}

// Bottom center, width, optional smoke. Foundations and feet share the same sort.
const scenery = [
  ['keep', 318, 268, 403],
  ['oak', 132, 426, 139],
  ['laundry', 230, 419, 149, true],
  ['farm', 603, 298, 137, true],
  ['laundry', 709, 241, 132],
  ['inn', 912, 264, 158, true],
  ['farm', 993, 369, 138],
  ['home', 851, 402, 151, true],
  ['stall', 377, 433, 112],
  ['shop', 560, 387, 88],
  ['guard', 347, 273, 35],
  ['guard', 409, 269, 35, false, true],
  ['garden', 273, 440, 73],
  ['garden', 907, 420, 72],
  ['garden', 731, 266, 59],
  ['apple', 694, 421, 93],
  ['apple', 1271, 237, 96],
  ['reaper', 1542, 303, 61],
  ['sheaf', 1530, 734, 42],
  ['reaper', 1350, 734, 69],
  ['seller', 326, 447, 36],
  ['smith', 377, 587, 50],
  ['logger', 229, 810, 59],
  ['well', 515, 460, 53],
  ['forge', 347, 571, 138, true],
  ['apple', 239, 562, 107],
  ['home', 695, 600, 145, true],
  ['farm', 763, 756, 146],
  ['saw', 318, 767, 211, true],
  ['oak', 874, 706, 126],
  ['mill', 1352, 245, 163],
  ['cart', 1213, 566, 143],
].map(([name, x, y, width, smoking, mirrored]) => {
  const [atlas, sx, sy, sw, sh, chimneyX, chimneyY] = frames[name]
  const scale = width / sw
  const height = sh * scale
  const left = x - width / 2, top = y - height
  return {
    x, y,
    draw(ctx, images, seconds) {
      ctx.save()
      ctx.translate(x + width * .04, y - height * .055)
      ctx.scale(width * .57, height * .132)
      const shade = ctx.createRadialGradient(0, 0, .35, 0, 0, 1)
      shade.addColorStop(0, '#1b1209ac')
      shade.addColorStop(1, '#1b120900')
      ctx.fillStyle = shade
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
      if (mirrored) {
        ctx.save()
        ctx.translate(2 * x, 0)
        ctx.scale(-1, 1)
      }
      ctx.drawImage(images[atlas], sx, sy, sw, sh, left, top, width, height)
      if (mirrored) ctx.restore()
      if (name === 'forge') {
        const fireX = left + width * .59, fireY = top + height * .65
        const glow = ctx.createRadialGradient(fireX, fireY, 1, fireX, fireY, width * .19)
        glow.addColorStop(0, '#ffec85')
        glow.addColorStop(1, '#ff880000')
        ctx.save()
        ctx.globalAlpha = .42 + Math.sin(seconds * 11) * .15 + Math.sin(seconds * 17) * .12
        ctx.fillStyle = glow
        ctx.fillRect(left, top, width, height)
        ctx.restore()
      }
      if (smoking) smoke(ctx, left + (chimneyX - sx) * scale, top + (chimneyY - sy) * scale, seconds)
    },
  }
})

function smoke(ctx, x, y, seconds) {
  ctx.save()
  const wind = Math.sin(seconds * .6 + x / 340)
  for (let i = 0; i < 10; i++) {
    const age = (seconds * .36 + i / 10 + x) % 1
    const px = x + age * (17 + wind * 8) + Math.sin(age * 9 + seconds * 2 + x) * age * 5
    const py = y - age * 51
    const r = 4 + age * 12
    const cloud = ctx.createRadialGradient(px, py, 0, px, py, r)
    cloud.addColorStop(0, '#fffdf5')
    cloud.addColorStop(.55, '#e0dae2aa')
    cloud.addColorStop(1, '#afacbf00')
    ctx.globalAlpha = (1 - age) * .74
    ctx.fillStyle = cloud
    ctx.fillRect(px - r, py - r, r * 2, r * 2)
  }
  ctx.restore()
}

export function drawValley(ctx, images, seconds) {
  ctx.drawImage(images.valley, 0, 0, mapWidth, mapHeight)
  drawWater(ctx, images.valley, seconds)
  const scene = [...scenery, ...walkersAt(seconds)]
  scene.sort((a, b) => a.y - b.y)
  for (const item of scene) item.draw(ctx, images, seconds)
  drawRailing(ctx, images.valley)
}
