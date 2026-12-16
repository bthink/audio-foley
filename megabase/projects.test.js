import test from 'node:test'
import assert from 'node:assert/strict'
import { panorama } from './projects.js'

test('panorama ranks by modules, breaks ties chronologically and retains the project style index', () => {
  const projects = { a: { first: 1, modules: 2 }, c: { first: 3, modules: 8 }, b: { first: 2, modules: 8 } }
  const ids = (center, previous) => panorama({ projects, center }, previous).map(item => item.id)
  assert.deepEqual(ids(), ['b', 'c', 'a'])
  assert.deepEqual(ids('chronological'), ['a', 'b', 'c'])
  assert.deepEqual(ids('c'), ['c', 'b', 'a'])
  const order = ids()
  projects.a.modules = 10
  assert.deepEqual(ids('largest', order), order)
  assert.deepEqual(ids(), ['a', 'b', 'c'])
  projects.a.archived = true
  assert.deepEqual(panorama({ projects }).map(item => item.index), [1, 2])
  projects.b.archived = projects.c.archived = true
  assert.deepEqual(ids(), [])
})
