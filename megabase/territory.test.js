import test from 'node:test'
import assert from 'node:assert/strict'
import { settlementCount, territory } from './territory.js'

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
