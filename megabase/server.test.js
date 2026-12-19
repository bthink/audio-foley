import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { once } from 'node:events'
import { cityServer } from './server.js'

test('loopback stream reads initial state, observes updates and rejects foreign origins', { timeout: 5000 }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'megabase-'))
  const config = join(dir, 'config.json')
  writeFileSync(config, '{"megabase":true}')
  const server = cityServer(dir, { config })
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(dir, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  const index = await fetch(base + '/index.html')
  assert.equal(index.status, 200)
  assert.equal(await index.text(), await (await fetch(base + '/')).text())
  assert.equal((await fetch(base + '/config.json')).status, 404)
  assert.equal((await fetch(base + '/events', { headers: { Origin: 'https://other.invalid' } })).status, 403)
  for (const asset of ['/app.js', '/city.js', '/archipelago.js', '/territory.js', '/towns.js', '/railway.js', '/cave.js', '/forest.js', '/orbit.js', '/projects.js']) {
    const script = await fetch(base + asset)
    assert.equal(script.status, 200, asset)
    assert.equal(script.headers.get('content-type'), 'text/javascript')
    await script.text()
  }
  const response = await fetch(base + '/events')
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  const next = async () => JSON.parse((await reader.read()).value.slice(6))
  assert.equal((await next()).seq, 0)
  writeFileSync(join(dir, 'city.json'), JSON.stringify({ seq: 123, projects: {}, recent: [] }))
  assert.equal((await next()).seq, 123)
  writeFileSync(config, '{"megabase":false}')
  assert.match((await next()).error, /wyłączony/)
  await reader.cancel()
})

test('settings require a local POST and preserve project progress and history', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'megabase-'))
  const config = join(dir, 'config.json')
  const id = '12345678abcdefff'
  const state = { seq: 5, projects: { [id]: { modules: 4, name: 'Vault', first: 1 } }, recent: [{ project: id, seq: 5 }] }
  writeFileSync(config, '{"megabase":true}')
  const path = join(dir, 'city.json')
  writeFileSync(path, JSON.stringify(state))
  const server = cityServer(dir, { config })
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(dir, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  const post = async (action, origin = base) => (await fetch(base + '/projects/' + action, {
    method: 'POST', headers: { Origin: origin },
  })).status
  const read = () => JSON.parse(readFileSync(path))
  assert.equal(await post('archive/' + id, 'https://other.invalid'), 403)
  assert.equal(await post('archive/0000000000000000'), 400)
  assert.equal(await post('center/chronological'), 204)
  assert.equal(read().center, 'chronological')
  assert.equal(await post('center/' + id), 204)
  assert.equal(read().center, id)
  assert.equal(await post('archive/' + id), 204)
  assert.equal(read().projects[id].archived, true)
  assert.equal(read().center, undefined)
  assert.equal(await post('center/' + id), 409)
  assert.equal(await post('restore/' + id), 204)
  assert.deepEqual(read(), state)
})

test('kingdoms serves only the local modules and WebP atlases on its allowlist', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'megabase-'))
  const server = cityServer(dir)
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(dir, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port + '/kingdoms/'
  for (const name of ['index', 'camera', 'valley', 'water', 'walkers']) {
    const response = await fetch(base + name + '.js')
    assert.equal(response.status, 200, name)
    assert.equal(response.headers.get('content-type'), 'text/javascript')
    await response.text()
  }
  for (const name of ['valley', 'village', 'orchard', 'market', 'keep', 'walk', 'trades', 'craft']) {
    const response = await fetch(base + 'assets/' + name + '.webp')
    assert.equal(response.status, 200, name)
    assert.equal(response.headers.get('content-type'), 'image/webp')
    assert.equal(Buffer.from(await response.arrayBuffer()).toString('ascii', 8, 12), 'WEBP')
  }
  for (const path of ['reference.png', 'assets/config.json', 'assets/unlisted.webp']) {
    assert.equal((await fetch(base + path)).status, 404)
  }
})
