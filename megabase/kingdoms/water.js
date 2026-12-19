const terrainWidth = 1672
const terrainHeight = 941
const tau = 2 * Math.PI

const lerp = (a, b, t) => a + (b - a) * t

// Each row gives the painted water's y, left edge and right edge in terrain pixels.
function reach(rows, count, seed) {
  let length = 0
  const bank = rows.map(([y, left, right], index) => {
    if (index) {
      const [previousY, previousLeft, previousRight] = rows[index - 1]
      length += Math.hypot(y - previousY, (left + right - previousLeft - previousRight) / 2)
    }
    return { y, left, right, distance: length }
  })

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const ripples = Array.from({ length: count }, (_, index) => ({
    start: length * (index + random()) / count,
    lane: lerp(0.13, 0.87, random()),
    speed: lerp(24, 45, random()),
    width: lerp(6, 21, random()),
    bend: lerp(-2.8, 2.8, random()),
    phase: random() * tau,
    flicker: lerp(3, 5, random()),
  }))

  return { bank, length, ripples }
}

const reaches = [
  reach([[16, 1237, 1285], [23, 1216, 1273], [32, 1206, 1266], [37, 1205, 1253]], 4, 17),
  reach([
    [120, 1178, 1263], [131, 1150, 1225], [145, 1112, 1165], [161, 1074, 1159],
    [177, 1045, 1146], [194, 1037, 1131], [207, 1028, 1110], [219, 1024, 1108],
    [230, 1040, 1128], [241, 1072, 1146],
  ], 22, 38),
  reach([
    [263, 1148, 1196], [276, 1172, 1227], [294, 1180, 1264], [313, 1187, 1277],
    [333, 1190, 1284], [350, 1170, 1284], [366, 1140, 1275], [382, 1132, 1241],
    [400, 1060, 1211], [420, 1008, 1167], [438, 988, 1110],
  ], 30, 63),
  reach([
    [507, 928, 1025], [521, 929, 1019], [537, 926, 1014], [552, 921, 1030],
    [572, 899, 1050], [591, 902, 1070], [609, 956, 1095], [627, 978, 1117],
    [644, 992, 1153], [661, 1015, 1155], [679, 1039, 1155], [699, 1039, 1146],
    [721, 1034, 1128], [742, 1009, 1103], [757, 994, 1072],
  ], 34, 111),
  reach([
    [795, 967, 1011], [809, 930, 1024], [827, 910, 1029], [847, 896, 1013],
    [867, 866, 999], [890, 834, 972], [915, 817, 950], [941, 786, 932],
  ], 23, 134),
]

// Follow the individual painted ribbons between the rocks on each drop.
const cascades = [
  [1269, 0, 1260, 13], [1282, 0, 1274, 14],
  [1196, 46, 1189, 108], [1202, 47, 1195, 104], [1220, 46, 1205, 109],
  [1226, 48, 1212, 112], [1235, 46, 1220, 107], [1249, 47, 1233, 107],
  [1256, 44, 1242, 111], [1263, 42, 1251, 106],
  [1110, 244, 1109, 257], [1127, 245, 1124, 260], [1136, 247, 1134, 262],
  [1142, 250, 1141, 262],
  [989, 759, 979, 784], [998, 762, 987, 788], [1011, 765, 996, 789],
  [1018, 770, 1005, 792], [1032, 771, 1017, 795],
]

const foam = [
  [1190, 115, 1238, -14],
  [1153, 262, 1175, 11],
  [978, 790, 1008, -13],
]

function drawReach(ctx, section, seconds) {
  const { bank, length, ripples } = section
  if (!section.clip) {
    section.clip = new Path2D()
    section.clip.moveTo(bank[0].left, bank[0].y)
    for (const { left, y } of bank) section.clip.lineTo(left, y)
    for (let i = bank.length - 1; i >= 0; i--) section.clip.lineTo(bank[i].right, bank[i].y)
    section.clip.closePath()
  }

  ctx.save()
  ctx.clip(section.clip)
  for (const ripple of ripples) {
    const distance = (ripple.start + seconds * ripple.speed) % length
    const next = bank.findIndex(row => row.distance > distance)
    if (next < 1) continue
    const a = bank[next - 1], b = bank[next]
    const t = (distance - a.distance) / (b.distance - a.distance)
    const lane = ripple.lane + 0.025 * Math.sin(seconds * 1.6 + ripple.phase)
    const x = lerp(lerp(a.left, a.right, lane), lerp(b.left, b.right, lane), t)
    const y = lerp(a.y, b.y, t)
    const fade = Math.min(1, distance / 18, (length - distance) / 18)
    const shimmer = 0.28 + 0.72 * Math.sin(seconds * ripple.flicker + ripple.phase) ** 2
    const width = ripple.width * (0.7 + 0.3 * shimmer)
    const tip = ripple.bend * shimmer

    ctx.strokeStyle = '#6eede6'
    ctx.globalAlpha = fade * shimmer * 0.5
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(x - width * 0.58, y + 1)
    ctx.quadraticCurveTo(x + width * 0.08, y - 2, x + width * 0.52, y + tip)
    ctx.stroke()

    ctx.strokeStyle = '#d9fffa'
    ctx.globalAlpha = fade * shimmer * 0.72
    ctx.lineWidth = 1.15
    ctx.beginPath()
    ctx.moveTo(x - width * 0.47, y)
    ctx.quadraticCurveTo(x - width * 0.16, y - 1.4, x + width * 0.12, y - 0.4)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawWater(ctx, terrain, seconds) {
  ctx.save()
  ctx.lineCap = 'round'
  for (const section of reaches) drawReach(ctx, section, seconds)

  ctx.strokeStyle = '#bbfaff'
  for (const [index, [x, y, endX, endY]] of cascades.entries()) {
    const phase = (seconds * (1.45 + index % 4 * 0.19) + index * 0.37) % 1
    const head = Math.min(1, phase + 0.22)
    const tail = Math.max(0, phase - 0.15)
    ctx.globalAlpha = 0.24 + 0.48 * Math.sin(phase * Math.PI)
    ctx.lineWidth = 1.8 + (index % 3) * 0.6
    ctx.beginPath()
    ctx.moveTo(lerp(x, endX, Math.sqrt(tail)), lerp(y, endY, tail))
    ctx.lineTo(lerp(x, endX, Math.sqrt(head)), lerp(y, endY, head))
    ctx.stroke()
  }

  ctx.strokeStyle = '#e2fffd'
  ctx.lineWidth = 1.3
  for (const [left, y, right, drift] of foam) {
    for (let i = 0; i < 7; i++) {
      const phase = (seconds * (0.9 + (i % 3) * 0.13) + i * 0.42) % 1
      const x = lerp(left, right, i / 6) + drift * phase
      const spread = 2.5 + phase * 4.5
      const surfaceY = y + phase * 14 + (i % 3) * 1.4
      ctx.globalAlpha = 0.85 * Math.sin(phase * Math.PI) ** 2
      ctx.beginPath()
      ctx.moveTo(x - spread, surfaceY + 1)
      ctx.quadraticCurveTo(x, surfaceY - 1, x + spread, surfaceY)
      ctx.stroke()
    }
  }
  ctx.restore()
}

let railing

export function drawRailing(ctx, terrain) {
  // Redraw the original foreground wood over the walkers, including the raised post caps.
  railing ??= new Path2D(`
    M 840 485 Q 840 481 845 481 Q 849 481 849 485 L 849 489 L 860 489 L 860 485
    Q 860 481 866 481 Q 871 481 871 485 L 871 486 L 900 481 L 900 478
    Q 900 475 904 475 Q 909 475 909 478 L 909 480 L 936 477 L 936 474
    Q 936 471 941 471 Q 946 471 946 474 L 946 477 L 987 477 L 987 474
    Q 987 470 992 470 Q 997 470 997 474 L 997 477 L 1026 481 L 1026 478
    Q 1026 475 1030 475 Q 1035 475 1035 478 L 1035 483 L 1071 487 L 1071 485
    Q 1071 481 1076 481 Q 1081 481 1081 485 L 1081 489 L 1091 489 L 1091 486
    Q 1091 482 1096 482 Q 1101 482 1101 486 L 1101 502 L 1091 502 L 1091 493
    L 1081 493 L 1081 502 L 1071 502 L 1071 510 L 1048 508 L 1035 505 L 1035 506
    L 1027 506 L 1027 504 L 997 501 L 997 503 L 987 503 L 987 501 L 946 501
    L 946 503 L 937 503 L 937 501 L 909 505 L 909 507 L 900 507 L 900 506
    L 871 512 L 871 502 L 860 502 L 860 493 L 849 493 L 849 502 L 840 502 Z
  `)

  const x = 839, y = 469, width = 263, height = 44
  const scaleX = (terrain.naturalWidth || terrain.width) / terrainWidth
  const scaleY = (terrain.naturalHeight || terrain.height) / terrainHeight
  ctx.save()
  ctx.clip(railing)
  ctx.drawImage(terrain, x * scaleX, y * scaleY, width * scaleX, height * scaleY, x, y, width, height)
  ctx.restore()
}
