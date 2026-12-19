import { createServer } from 'node:http'
import { mkdirSync, readFileSync, watchFile, unwatchFile } from 'node:fs'
import { join, extname } from 'node:path'
import { homedir } from 'node:os'
import { execFile } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'

const host = '127.0.0.1'
const launchProbe = '/megabase/launch'
const files = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ['/app.js', 'app.js'], ['/city.js', 'city.js'], ['/style.css', 'style.css'],
  ['/railway.js', 'railway.js'], ['/cave.js', 'cave.js'],
  ...['index', 'camera', 'valley', 'water', 'walkers'].map(name =>
    ['/kingdoms/' + name + '.js', 'kingdoms/' + name + '.js']),
  ...['valley', 'keep', 'village', 'orchard', 'market', 'walk', 'trades', 'craft'].map(name =>
    ['/kingdoms/assets/' + name + '.webp', 'kingdoms/assets/' + name + '.webp']),
  ['/towns.js', 'towns.js'], ['/orbit.js', 'orbit.js'],
  ['/forest.js', 'forest.js'], ['/projects.js', 'projects.js'],
  ['/archipelago.js', 'archipelago.js'], ['/territory.js', 'territory.js'],
  ...['three.module.min.js', 'three.core.min.js'].map(name => ['/' + name, '../node_modules/three/build/' + name]),
  ...['latin', 'latin-ext'].map(lang => ['/' + lang + '.woff2',
    '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-' + lang + '-wght-normal.woff2']),
])
const types = { '.webp': 'image/webp', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' }

export function cityServer(directory, { autoClose = false, config = new URL('../config.json', import.meta.url) } = {}) {
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  const file = join(directory, 'city.json')
  const clients = new Set()
  let timer
  function scheduleStop(ms) {
    if (autoClose) timer = setTimeout(() => server.close(), ms)
  }
  function snapshot() {
    try {
      const { megabase } = JSON.parse(readFileSync(config))
      if (!megabase) return { error: 'Zapis wyłączony w config.json' }
      const city = JSON.parse(readFileSync(file))
      if (!Number.isInteger(city?.seq) || !city.projects || !Array.isArray(city.recent)) {
        return { error: 'Nieprawidłowy zapis w city.json' }
      }
      return city
    } catch (e) {
      if (e.code === 'ENOENT' && e.path === file) return { seq: 0, projects: {}, recent: [] }
      return { error: 'Sprawdź pliki city.json i config.json' }
    }
  }
  function broadcast() {
    const data = 'data: ' + JSON.stringify(snapshot()) + '\n\n'
    for (const client of clients) client.write(data)
  }
  const server = createServer((req, res) => {
    const origin = 'http://' + host + ':' + server.address().port
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'")
    res.setHeader('Cache-Control', 'no-store')
    if ('http://' + req.headers.host !== origin ||
        (req.headers.origin && req.headers.origin !== origin)) {
      return res.writeHead(403).end()
    }
    const route = req.url.split('?')[0]
    if (req.method === 'HEAD' && route === launchProbe) {
      if (!clients.size) {
        clearTimeout(timer)
        scheduleStop(90000)
      }
      return res.writeHead(204, { 'X-AI-Megabase': '1' }).end()
    }
    if (req.method !== 'GET') {
      const match = route.match(/^\/projects\/(center|archive|restore)\/(largest|chronological|[a-f0-9]{16})$/)
      if (req.method !== 'POST' || req.headers.origin !== origin || !match) return res.writeHead(403).end()
      const [, action, id] = match
      const state = snapshot()
      if (state.error || (!Object.hasOwn(state.projects, id) &&
          !(action === 'center' && ['largest', 'chronological'].includes(id)))) return res.writeHead(400).end()
      const lib = fileURLToPath(new URL('.', import.meta.url))
      execFile('/usr/bin/perl', ['-I' + lib, '-MRecorder', '-e', 'Recorder::manage(@ARGV)', '--',
        directory, action, id], error => {
        if (error) return res.writeHead(409).end()
        res.writeHead(204).end()
      })
      return
    }
    if (route === '/events') {
      clearTimeout(timer)
      res.writeHead(200, { 'Content-Type': 'text/event-stream' })
      clients.add(res)
      res.write('data: ' + JSON.stringify(snapshot()) + '\n\n')
      res.on('close', () => {
        clients.delete(res)
        if (!clients.size) scheduleStop(30000)
      })
      return
    }
    const path = files.get(route)
    if (!path) return res.writeHead(404).end()
    try {
      const content = readFileSync(new URL(path, import.meta.url))
      res.writeHead(200, { 'Content-Type': types[extname(path)] }).end(content)
    } catch {
      res.writeHead(500).end('Missing asset. Run npm ci.')
    }
  })
  server.once('listening', () => {
    watchFile(file, { interval: 120 }, broadcast)
    watchFile(config, { interval: 1000 }, broadcast)
    scheduleStop(90000)
  })
  server.on('close', () => {
    clearTimeout(timer)
    unwatchFile(file, broadcast)
    unwatchFile(config, broadcast)
  })
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const launch = process.argv.includes('--open')
  const preview = process.argv.includes('--kingdoms')
  const port = preview ? 47839 : 47831
  const url = 'http://' + host + ':' + port
  const server = cityServer(join(homedir(), '.audio-foley/megabase'), { autoClose: launch })
  const openBrowser = () => {
    execFile('/usr/bin/open', [url], err => {
      if (err) console.error('Otwórz powyższy adres w przeglądarce.')
    })
  }
  server.on('error', async error => {
    if (launch && error.code === 'EADDRINUSE') {
      const response = await fetch(url + launchProbe, {
        method: 'HEAD', signal: AbortSignal.timeout(2000), redirect: 'manual',
      }).catch(() => null)
      if (response?.status === 204 && response.headers.get('X-AI-Megabase') === '1') {
        console.log('AI Megabase już działa pod adresem ' + url)
        openBrowser()
        return
      }
    }
    console.error('Nie można uruchomić AI Megabase pod adresem ' + url + ' (' + error.code + ').')
    process.exitCode = 1
  })
  server.listen(port, host, () => {
    const path = preview ? '/?world=kingdoms#demo' : '/'
    console.log('AI Megabase   ' + url + path + '\nCtrl+C kończy podgląd.')
    if (launch) openBrowser()
  })
}
