import test from 'node:test'
import assert from 'node:assert/strict'
import { createCamera } from './kingdoms/camera.js'

function closeTo(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `Expected ${actual} to be near ${expected}`)
}

test('the camera covers the viewport and clamps dragging at the valley edges', () => {
  const camera = createCamera()
  camera.resize(960, 960)
  closeTo(camera.scale, 2 / 3)
  closeTo(camera.left, 560)
  assert.equal(camera.top, 0)

  camera.pan(20, 10)
  closeTo(camera.left, 530)
  assert.equal(camera.top, 0)

  camera.focus(1280, 720, 2)
  camera.pan(10000, 10000)
  assert.equal(camera.left, 0)
  assert.equal(camera.top, 0)
  camera.pan(-10000, -10000)
  closeTo(camera.left + 960 / camera.scale, 2560)
  closeTo(camera.top + 960 / camera.scale, 1440)
})

test('zoom keeps the cursor over the same world point and respects scale limits', () => {
  const camera = createCamera()
  camera.resize(1280, 720)
  camera.zoomAt(200, 100, 2)
  assert.equal(camera.scale, 1)
  assert.equal(camera.left, 200)
  assert.equal(camera.top, 100)

  camera.zoomAt(200, 100, 20)
  assert.equal(camera.scale, 1.75)
  closeTo(camera.left + 200 / camera.scale, 400)
  closeTo(camera.top + 100 / camera.scale, 200)

  camera.zoomAt(200, 100, 0.001)
  assert.equal(camera.scale, 0.5)
  assert.equal(camera.left, 0)
  assert.equal(camera.top, 0)
})

test('focus sets absolute zoom and resize preserves relative zoom and view center', () => {
  const camera = createCamera()
  camera.resize(1280, 720)
  camera.focus(1200, 700, 3)
  camera.focus(1200, 700, 2)
  assert.equal(camera.scale, 1)
  assert.equal(camera.left, 560)
  assert.equal(camera.top, 340)

  camera.resize(0, 0)
  assert.equal(camera.scale, 1)
  camera.resize(1200, 900)
  assert.equal(camera.scale, 1.25)
  assert.equal(camera.left, 720)
  assert.equal(camera.top, 340)
})

test('reset centers the valley at the cover scale for the current viewport', () => {
  const camera = createCamera()
  camera.resize(2560, 720)
  camera.focus(2300, 1230, 3.5)
  camera.reset()
  assert.equal(camera.scale, 1)
  assert.equal(camera.left, 0)
  assert.equal(camera.top, 360)
})
