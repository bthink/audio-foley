// Each frame stores its atlas rectangle and the atlas coordinates of the
// torso center projected to the ground. The anchor stays stable as feet cross.
const outfits = {
  porter: {
    height: 54,
    sourceHeight: 342,
    frames: [
      [84, 7, 268, 353, 219, 355],
      [452, 7, 219, 353, 533, 355],
      [760, 9, 269, 349, 894, 352],
      [1144, 6, 219, 354, 1240, 355]
    ]
  },
  vendor: {
    height: 46,
    sourceHeight: 337,
    frames: [
      [87, 365, 259, 351, 197, 710],
      [463, 365, 186, 351, 521, 711],
      [765, 365, 266, 351, 882, 710],
      [1166, 365, 179, 351, 1222, 712]
    ]
  },
  farmer: {
    height: 45,
    sourceHeight: 332,
    frames: [
      [78, 722, 272, 351, 216, 1065],
      [466, 722, 155, 352, 546, 1068],
      [751, 722, 291, 352, 885, 1068],
      [1169, 722, 157, 350, 1240, 1066]
    ]
  }
}

const westRoad = [
  [396, 453], [361, 450], [308, 464], [254, 475], [211, 474],
  [163, 459], [117, 446], [77, 446]
]

const sawmillRoad = [
  [314, 776], [332, 789], [349, 811], [382, 824], [431, 816],
  [474, 813], [504, 826], [542, 811], [581, 790], [630, 763],
  [649, 732], [639, 697], [612, 669], [566, 646], [514, 629],
  [475, 610], [459, 589], [469, 559], [490, 530], [501, 513]
]

const routes = {
  stairs: roadCircuit([
    [375, 247], [382, 268], [402, 295], [425, 324], [450, 354],
    [462, 376], [475, 404], [469, 428], [439, 448], ...westRoad
  ]),
  north: roadCircuit([
    [787, 109], [819, 122], [848, 142], [846, 156], [821, 172],
    [790, 191], [785, 209], [798, 237], [791, 252], [753, 272],
    [697, 289], [661, 310], [645, 341], [620, 365], [588, 383],
    [560, 405], [538, 420], [504, 422], [473, 433], [439, 450],
    ...westRoad.slice(0, 3)
  ]),
  bridge: roadCircuit([
    [434, 453], [466, 469], [495, 488], [527, 488], [560, 480],
    [610, 470], [665, 472], [710, 479], [765, 484], [821, 484],
    [868, 482], [918, 477], [968, 476], [1018, 478], [1071, 485],
    [1112, 485], [1176, 484], [1233, 493], [1283, 501], [1319, 492],
    [1360, 471], [1403, 451], [1440, 422], [1464, 389], [1465, 366],
    [1450, 339], [1418, 318], [1375, 302], [1357, 289], [1354, 274],
    [1368, 255], [1395, 240]
  ], 3.5),
  wheat: roadCircuit([
    [1412, 322], [1443, 337], [1464, 366], [1463, 392], [1439, 424],
    [1402, 452], [1358, 473], [1320, 495], [1301, 526], [1301, 551],
    [1314, 576], [1315, 592], [1294, 617], [1254, 640], [1213, 668],
    [1181, 702], [1169, 735], [1180, 773], [1201, 801], [1226, 830]
  ]),
  delivery: roadCircuit([
    ...sawmillRoad, [522, 495], [552, 485], [585, 478]
  ]),
  cottage: circuit([
    [476, 609], [458, 586], [475, 549], [513, 518], [563, 500],
    [616, 525], [635, 564], [666, 576], [698, 577], [737, 575],
    [771, 592], [767, 619], [731, 632], [692, 628], [653, 629],
    [616, 653], [584, 653], [534, 634]
  ])
}

const villagers = [
  [routes.stairs, outfits.farmer, 0.05, 26],
  [routes.stairs, outfits.vendor, 0.30, 30],
  [routes.stairs, outfits.farmer, 0.74, 28],
  [routes.north, outfits.farmer, 0.18, 30],
  [routes.north, outfits.vendor, 0.61, 27],
  [routes.bridge, outfits.vendor, 0.20, 29],
  [routes.bridge, outfits.farmer, 0.37, 33],
  [routes.bridge, outfits.porter, 0.73, 27],
  [routes.wheat, outfits.farmer, 0.09, 31],
  [routes.wheat, outfits.vendor, 0.43, 26],
  [routes.wheat, outfits.farmer, 0.65, 29],
  [routes.delivery, outfits.porter, 0.32, 24],
  [routes.delivery, outfits.porter, 0.01, 25],
  [routes.cottage, outfits.porter, 0.46, 26]
]

// Two narrow lanes share the painted road. The extra endpoint samples turn
// the walker through an arc before it heads back along the other lane.
function roadCircuit(points, lane = 4) {
  const outbound = []
  const inbound = []
  const tangents = points.map(([x, y], index) => {
    const [beforeX, beforeY] = points[Math.max(0, index - 1)]
    const [afterX, afterY] = points[Math.min(points.length - 1, index + 1)]
    const length = Math.hypot(afterX - beforeX, afterY - beforeY)
    const dx = (afterX - beforeX) / length
    const dy = (afterY - beforeY) / length
    outbound.push([x - dy * lane, y + dx * lane])
    inbound.push([x + dy * lane, y - dx * lane])
    return [dx, dy]
  })

  const [startX, startY] = points[0]
  const [startDx, startDy] = tangents[0]
  const [endX, endY] = points.at(-1)
  const [endDx, endDy] = tangents.at(-1)

  return circuit([
    ...outbound,
    [endX + endDx * 9, endY + endDy * 9],
    ...inbound.reverse(),
    [startX - startDx * 9, startY - startDy * 9]
  ])
}

function spline(before, start, end, after, t) {
  return start + t * (
    (end - before) +
    t * ((2 * before - 5 * start + 4 * end - after) +
    t * (3 * start - before - 3 * end + after))
  ) / 2
}

// Sample an interpolated closed path once so every walker moves at a steady
// pace across both short curves and the long straight deck of the bridge.
function circuit(points) {
  const samples = [{ x: points[0][0], y: points[0][1], distance: 0 }]
  let distance = 0

  for (let index = 0; index < points.length; index += 1) {
    const before = points.at(index - 1)
    const start = points[index]
    const end = points[(index + 1) % points.length]
    const after = points[(index + 2) % points.length]

    for (let step = 1; step <= 12; step += 1) {
      const t = step / 12
      const x = spline(before[0], start[0], end[0], after[0], t)
      const y = spline(before[1], start[1], end[1], after[1], t)
      const previous = samples.at(-1)
      distance += Math.hypot(x - previous.x, y - previous.y)
      samples.push({ x, y, distance })
    }
  }

  return { samples, length: distance }
}

function positionAt(route, distance) {
  const { samples, length } = route
  const target = ((distance % length) + length) % length
  let left = 0
  let right = samples.length - 1

  while (left + 1 < right) {
    const middle = Math.floor((left + right) / 2)
    if (samples[middle].distance <= target) left = middle
    else right = middle
  }

  const before = samples[left]
  const after = samples[right]
  const fraction = (target - before.distance) / (after.distance - before.distance)
  return {
    x: before.x + (after.x - before.x) * fraction,
    y: before.y + (after.y - before.y) * fraction
  }
}

export function walkersAt(seconds) {
  return villagers.map(([route, outfit, phase, speed]) => {
    const distance = route.length * phase + seconds * speed
    const { x, y } = positionAt(route, distance)
    const facing = positionAt(route, distance + 2).x < positionAt(route, distance - 2).x ? -1 : 1
    const frameDistance = outfit.height * 0.084
    const frameNumber = Math.floor(seconds * speed / frameDistance + phase * 19)
    const frame = outfit.frames[((frameNumber % 4) + 4) % 4]
    const [sx, sy, width, height, anchorX, anchorY] = frame
    const scale = outfit.height / outfit.sourceHeight

    return {
      x,
      y,
      draw(ctx, images) {
        ctx.save()
        ctx.translate(x, y)
        ctx.fillStyle = 'rgba(27, 21, 12, 0.24)'
        ctx.beginPath()
        ctx.ellipse(0, 0, outfit.height * 0.23, outfit.height * 0.081, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.scale(facing, 1)
        ctx.drawImage(images.walk, sx, sy, width, height,
          (sx - anchorX) * scale, (sy - anchorY) * scale, width * scale, height * scale)
        ctx.restore()
      }
    }
  })
}
