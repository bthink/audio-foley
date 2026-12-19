import test from 'node:test'
import assert from 'node:assert/strict'
import { walkersAt } from './kingdoms/walkers.js'

const positionsAt = seconds => walkersAt(seconds).map(({ x, y }) => [x, y])

test('illustrative villagers advance continuously and stay on the valley map', () => {
  const initial = positionsAt(0)
  let previous = initial
  assert.equal(initial.length, 14)

  for (let tick = 1; tick <= 900; tick += 1) {
    const positions = positionsAt(tick / 10)
    positions.forEach(([x, y], index) => {
      const [previousX, previousY] = previous[index]
      const distance = Math.hypot(x - previousX, y - previousY)
      assert.ok(distance > 1.5 && distance < 3.5)
      assert.ok(x > 0 && x < 1672 && y > 0 && y < 941)
      assert.ok(Math.hypot(x - 517, y - 457) > 24)
    })
    previous = positions
  }

  assert.deepEqual(positionsAt(0), initial)
})

test('walkers visit the stairs and bridge and one porter walks around the cottage', () => {
  const traces = positionsAt(0).map(() => [])
  for (let tick = 0; tick <= 360; tick += 1) {
    positionsAt(tick / 4).forEach((point, index) => traces[index].push(point))
  }

  const footsteps = traces.flat()
  assert.ok(footsteps.some(([x, y]) => x > 390 && x < 435 && y > 275 && y < 330))
  assert.ok(footsteps.some(([x, y]) => x > 955 && x < 985 && y > 471 && y < 481))
  assert.ok(footsteps.some(([x, y]) => x > 1165 && x < 1220 && y > 716 && y < 793))

  const atCottage = ([x]) => x > 678 && x < 712
  assert.ok(traces.some(trace => {
    const passing = trace.filter(atCottage)
    return passing.some(([, y]) => y > 565 && y < 591)
      && passing.some(([, y]) => y > 608 && y < 638)
  }))
})

test('each outfit cycles through four atlas frames and mirrors around its ground anchor', () => {
  const atlas = {}
  const framesByRow = new Map()
  const directions = new Set()
  let translation
  let sprite
  const ctx = {
    save() {},
    restore() {},
    translate: (...point) => { translation = point },
    beginPath() {},
    ellipse: (x, y) => assert.deepEqual([x, y], [0, 0]),
    fill() {},
    scale: (x, y) => {
      assert.equal(y, 1)
      directions.add(x)
    },
    drawImage: (...args) => { sprite = args }
  }

  for (let tick = 0; tick <= 30; tick += 1) {
    for (const walker of walkersAt(tick / 20)) {
      walker.draw(ctx, { walk: atlas })
      assert.deepEqual(translation, [walker.x, walker.y])

      const [image, sx, sy, width, height, dx, dy, drawWidth, drawHeight] = sprite
      assert.equal(image, atlas)
      assert.ok(sx >= 0 && sy >= 0 && sx + width <= 1448 && sy + height <= 1086)
      assert.ok(dx < 0 && dx + drawWidth > 0)
      assert.ok(dy < -44 && dy > -56 && dy + drawHeight < 2)

      const row = Math.floor(sy / 360)
      if (!framesByRow.has(row)) framesByRow.set(row, new Set())
      framesByRow.get(row).add(sx)
    }
  }

  assert.deepEqual([...framesByRow.values()].map(frames => frames.size).sort(), [4, 4, 4])
  assert.deepEqual(directions, new Set([-1, 1]))
})
