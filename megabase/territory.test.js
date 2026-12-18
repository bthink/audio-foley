import test from 'node:test'
import assert from 'node:assert/strict'
import { settlement, constructionCount, settlementCount, settlementStages, territory, trainLengths } from './territory.js'

test('settlements continue beyond the castle and add four sites per doubling', () => {
  assert.deepEqual([0, 24, 25, 75, 150, 220, 239, 240, 480, 960, 100000].map(settlementCount),
    [0, 0, 1, 2, 3, 3, 3, 4, 8, 12, 38])
  assert.equal(settlementCount(200000), 42)
})

test('new land preserves earlier sites and every satellite connects to the inner ring', () => {
  for (let seed = 0; seed < 6; seed++) {
    const sites = territory(settlementCount(100000), seed)
    assert.deepEqual(sites.slice(0, 8), territory(8, seed))
    sites.forEach((site, i) => {
      if (site.ring === 1) {
        assert.ok(Math.hypot(site.x, site.z) < 3.69 + 2.36)
      } else {
        assert.equal(site.parent.ring, site.ring - 1)
        assert.ok(sites.includes(site.parent))
      }
      for (const previous of sites.slice(0, i)) {
        assert.ok(Math.hypot(site.x - previous.x, site.z - previous.z) > 2 * 2.36)
      }
    })
  }
})

test('city and forest add three structures per doubling up to their separate limits', () => {
  for (const limit of [36, 40]) {
    assert.deepEqual([0, 11, 12, 16, 20, 24, 48, 96, 1e6].map(n => constructionCount(n, limit)),
      [0, 0, 1, 2, 3, 4, 7, 10, limit])
  }
})

test('island workshops and watchtowers fill gaps without shifting land unlocks', () => {
  assert.deepEqual([24, 25, 40, 55, 75, 95, 120, 150, 180, 210, 240, 255, 270, 286, 480].map(settlementStages),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 22])
  for (let n = 240; n <= 100000; n++) {
    assert.equal(settlementCount(n), 4 + Math.floor(4 * Math.log2(n / 240)))
  }
})

test('freight opens at 100 modules and each train fits at most five wagons', () => {
  assert.deepEqual(trainLengths(1), { passenger: 2, freight: 0 })
  assert.deepEqual(trainLengths(99), { passenger: 5, freight: 0 })
  assert.deepEqual(trainLengths(100), { passenger: 5, freight: 2 })
  assert.deepEqual(trainLengths(200), { passenger: 6, freight: 3 })
  assert.deepEqual(trainLengths(100000), { passenger: 6, freight: 6 })
})

test('kingdom construction advances on every delivery, including large projects', () => {
  let previous = 0
  for (let modules = 1; modules <= 100000; modules++) {
    const { finished, progress } = settlement(modules)
    assert.ok(Number.isInteger(finished) && progress >= 0 && progress < 1)
    assert.ok(finished + progress > previous)
    assert.ok(finished + progress - previous < 1)
    previous = finished + progress
  }
  assert.deepEqual(settlement(10), { finished: 4, progress: 0 })
})
