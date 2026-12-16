import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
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
  for (const asset of ['/app.js', '/city.js', '/archipelago.js', '/territory.js', '/towns.js', '/forest.js']) {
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
