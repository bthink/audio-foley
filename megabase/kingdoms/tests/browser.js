// Optional browser regression. Keep the desktop app and npm test independent of Playwright.
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cityServer } from '../../server.js'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')

test('the valley preserves alerts, camera input and motion preferences across worlds', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'kingdoms-'))
  const config = join(dir, 'config.json')
  const city = join(dir, 'city.json')
  const alpha = '0123456789abcdef'
  const beta = 'fedcba9876543210'
  const state = {
    seq: 1, center: beta,
    projects: {
      [alpha]: { name: 'Alpha', first: 1, modules: 12, source: 'codex' },
      [beta]: { name: 'Beta', first: 2, modules: 5, source: 'claude' },
    },
    recent: [{ seq: 1, at: Date.now(), project: alpha, source: 'codex', kind: 'attention' }],
  }
  writeFileSync(config, '{"megabase":true}')
  writeFileSync(city, JSON.stringify(state))
  const server = cityServer(dir, { config })
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(dir, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('request', request => {
    if (!request.url().startsWith(origin + '/') && !request.url().startsWith('data:')) errors.push(request.url())
  })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.goto(origin + '/?world=kingdoms#demo')
  await page.click('#city')
  await page.click('#kingdoms')
  await page.click('#live')
  await page.click('#manage')
  await page.getByRole('button', { name: 'Archiwizuj Alpha' }).click()
  await page.getByRole('button', { name: 'Przywróć Alpha' }).click()
  await page.getByRole('button', { name: 'Archiwizuj Alpha' }).waitFor()
  await page.click('#settings button[aria-label="Zamknij"]')

  const canvas = page.locator('#kingdoms-scene')
  const marker = page.locator('.label[data-alert]')
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 720 })
    await settle()
    await marker.waitFor({ state: 'visible' })
    assert.equal(await marker.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(133, 30, 20)')
    assert.ok(await page.locator('nav .switch:first-child button').evaluateAll(buttons =>
      buttons.every(button => button.scrollWidth <= button.clientWidth)))
  }
  state.seq++
  state.recent.push({ seq: state.seq, at: Date.now(), project: alpha, source: 'codex', kind: 'complete' })
  writeFileSync(city, JSON.stringify(state))
  await marker.waitFor({ state: 'detached' })
  const pixels = () => canvas.evaluate(el => el.toDataURL('image/webp', .5))
  const panorama = await pixels()
  await page.waitForTimeout(300)
  assert.ok(panorama === await pixels(), 'reduced motion should freeze the valley')
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, -400)
  await settle()
  const zoom = await pixels()
  assert.ok(panorama !== zoom, 'wheel should zoom')
  await page.mouse.down()
  await page.mouse.move(810, 410, { steps: 4 })
  await page.mouse.up()
  await settle()
  assert.ok(zoom !== await pixels(), 'drag should pan')
  await page.keyboard.press('0')
  await settle()
  assert.ok(panorama === await pixels(), 'reset should restore the panorama')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(300)
  assert.ok(panorama !== await pixels(), 'normal motion should resume')
  assert.deepEqual(errors, [])
})
