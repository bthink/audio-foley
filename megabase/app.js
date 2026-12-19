import { panorama, projectPanel } from './projects.js'
import { createKingdoms } from './kingdoms/index.js'
import { createWorld } from './city.js'

const el = id => document.getElementById(id)
const worlds = ['city', 'islands', 'towns', 'forest', 'orbit', 'railway', 'cave', 'kingdoms']
const descriptions = {
  start: 'Nowy prompt', 'tool-pre': 'Uruchomienie narzędzia', 'tool-post': 'Użycie narzędzia',
  build: 'Zmiana pliku', attention: 'Czeka na zgodę', complete: 'Koniec tury',
}
const number = new Intl.NumberFormat('pl')
const clock = new Intl.DateTimeFormat('pl', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

function showError(message) {
  el('error').hidden = false
  el('error').textContent = message
}

// Finder starts a new loopback port each time. Cookies follow the host across ports.
function rememberWorld(id) {
  try {
    document.cookie = 'audioFoleyWorld=' + id + '; Path=/; Max-Age=31536000; SameSite=Strict'
  } catch {}
  try { localStorage.setItem('megabase.world', id) } catch {}
}

function savedWorld() {
  try {
    const saved = document.cookie.match(/(?:^|;\s*)audioFoleyWorld=([^;]+)(?:;|$)/)
    if (saved && worlds.includes(saved[1])) return saved[1]
    if (saved) return 'forest'
  } catch {}
  // Migrate the previous port-specific setting when available.
  try {
    const previous = localStorage.getItem('megabase.world')
    if (previous && !worlds.includes(previous)) return 'forest'
    if (worlds.includes(previous)) {
      rememberWorld(previous)
      return previous
    }
  } catch {}
  return 'city'
}

function start() {
  let world, city, valley, selected
  let live = { seq: 0, recent: [], projects: {} }
  let demo, interval, status = 'Łączenie…'
  const stream = new EventSource('/events')
  let order = [], layoutKey
  const panel = projectPanel(async (action, id) => {
    if (demo) {
      if (action === 'center') demo.center = id
      else {
        demo.projects[id].archived = action === 'archive'
        if (demo.center === id) delete demo.center
      }
      show(demo)
      return
    }
    const response = await fetch('/projects/' + action + '/' + id, { method: 'POST' })
    if (!response.ok) throw new Error('Project settings')
    // The server broadcasts the locked snapshot to every open view.
  }, () => {
    order = []
    show(demo || live, [], true)
  })
  el('manage').onclick = () => {
    panel.dialog.showModal()
    panel.render(demo || live, Boolean(demo), order)
  }
  function show(state, events = [], replace = false) {
    const hidden = Object.keys(state.projects).filter(id => state.projects[id].archived).sort()
    const key = JSON.stringify([Boolean(demo), state.center, hidden])
    if (layoutKey !== key || order.some(id => !state.projects[id])) {
      layoutKey = key
      order = []
      replace = true
    }
    const entries = panorama(state, order)
    order = entries.map(item => item.id)
    const recent = state.recent.filter(e => state.projects[e.project] && !state.projects[e.project].archived)
    const event = recent.at(-1)
    world?.update(entries, events, replace, recent)
    panel.render(state, Boolean(demo), order)
    if ((!demo && status) || !event) {
      el('project').textContent = ''
      el('activity').textContent = (!demo && status) ||
        (!entries.length && hidden.length ? 'Wszystkie projekty są w archiwum. Otwórz Projekty, aby je przywrócić.'
          : entries.length ? 'Brak ostatnich zdarzeń w widocznych projektach.'
            : 'Wyślij prompt w Codexie lub Claude Code. Możesz też włączyć demo.')
      return
    }
    const project = state.projects[event.project]
    const source = document.createElement('b')
    source.textContent = event.source === 'claude' ? 'Claude' : 'Codex'
    el('info').style.setProperty('--accent', event.source === 'claude' ? 'var(--amber)' : 'var(--cyan)')
    el('project').textContent = project.name
    el('activity').replaceChildren(source, ' · ' + descriptions[event.kind] + ' · ' +
      clock.format(event.at) + ' · Moduły: ' + number.format(project.modules))
  }
  function selectWorld(id) {
    if (selected === id) {
      if (!el('error').hidden) {
        el('error').hidden = true
        world.setActive(true)
      }
      return true
    }
    const painted = id === 'kingdoms'
    el('error').hidden = true
    try {
      if (painted) valley ??= createKingdoms(el('kingdoms-scene'), el('labels'), showError)
      else city ??= createWorld(el('scene'), el('labels'))
    } catch (error) {
      console.error(error)
      showError(painted ? 'Nie udało się otworzyć doliny.' : 'Nie udało się uruchomić sceny 3D. Włącz WebGL 2 w przeglądarce.')
      return
    }
    const next = painted ? valley : city
    selected = id
    if (world !== next) {
      world?.setActive(false)
      el('labels').replaceChildren()
      el('scene').hidden = painted
      el('kingdoms-scene').hidden = !painted
      el('rotate').hidden = painted
      world = next
      world.setActive(true)
    }
    if (!painted) city.setWorld(id)
    for (const name of worlds) {
      document.body.classList.toggle(name, name === id)
      el(name).setAttribute('aria-pressed', name === id)
    }
    show(demo || live, [], true)
    return true
  }
  for (const id of worlds) {
    el(id).onclick = () => {
      if (!selectWorld(id)) return
      rememberWorld(id)
      if (location.search) {
        const url = new URL(location.href)
        url.searchParams.delete('world')
        history.replaceState(null, '', url)
      }
    }
  }
  const requested = new URLSearchParams(location.search).get('world')
  selectWorld(worlds.includes(requested) ? requested : savedWorld())
  stream.onmessage = ({ data }) => {
    const next = JSON.parse(data)
    status = next.error || ''
    document.body.classList.toggle('online', !status)
    if (status) {
      if (!demo) show(live)
      return
    }
    const events = next.recent.filter(e => e.seq > live.seq && Date.now() - e.at < 3000)
    const reset = next.seq < live.seq
    if (reset && !demo) order = []
    live = next
    if (!demo) show(live, events, reset)
  }
  stream.onerror = () => {
    status = 'Brak połączenia. Jeśli serwer jest zamknięty, uruchom AI Megabase ponownie.'
    document.body.classList.remove('online')
    if (!demo) show(live)
  }

  function switchMode(simulate) {
    if (Boolean(demo) === simulate) return
    el('demo').setAttribute('aria-pressed', simulate)
    el('live').setAttribute('aria-pressed', !simulate)
    clearInterval(interval)
    demo = null
    if (!simulate) return show(live, [], true)
    const projects = {}
    const names = ['AudioFoley', 'InstaPlanner', 'Bf-vault', 'Portfolio', 'Studio']
    names.forEach((name, i) => {
      projects[i] = { name, first: i, modules: [680, 112, 78, 20, 33][i], source: i % 2 ? 'claude' : 'codex' }
    })
    demo = { projects, recent: [] }
    let step = 0
    function tick() {
      if (document.hidden) return
      const project = String([0, 1, 0, 2, 1, 3, 0, 4, 2, 4][step % 10])
      const kind = step % 20 === 6 ? 'attention'
        : ['start', 'tool-pre', 'build', 'tool-post', 'complete'][step % 5]
      const district = projects[project]
      if (kind !== 'tool-pre' && kind !== 'attention') district.modules++
      const event = { project, kind, source: district.source, at: Date.now() }
      demo.recent = [...demo.recent.slice(-63), event]
      show(demo, [event], step++ === 0)
    }
    tick()
    interval = setInterval(tick, 2150)
  }
  el('demo').onclick = () => switchMode(true)
  el('live').onclick = () => switchMode(false)
  if (location.hash === '#demo') switchMode(true)

  el('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      el('activity').textContent = 'Włącz pełny ekran w menu przeglądarki.'
    }
  }
  document.onfullscreenchange = () => {
    const title = document.fullscreenElement ? 'Opuść pełny ekran' : 'Pełny ekran'
    el('full').setAttribute('aria-label', title)
    el('full').title = title + ' (F)'
  }
  el('rotate').onclick = () => {
    if (!city || world !== city) return
    const rotate = el('rotate').getAttribute('aria-pressed') !== 'true'
    el('rotate').setAttribute('aria-pressed', rotate)
    world.rotate(rotate)
  }
  el('reset').onclick = () => {
    city?.rotate(false)
    el('rotate').setAttribute('aria-pressed', 'false')
    world?.reset()
  }
  el('hide').onclick = () => document.body.classList.toggle('clean')
  for (const canvas of document.querySelectorAll('canvas')) {
    canvas.onclick = () => document.body.classList.remove('clean')
  }
  document.onkeydown = e => {
    if (panel.dialog.open) return
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    const action = { p: 'manage', h: 'hide', f: 'full', r: 'rotate', 0: 'reset' }[e.key.toLowerCase()]
    if (action) el(action).click()
    if (e.key === 'Escape') document.body.classList.remove('clean')
  }
}

try {
  start()
} catch (error) {
  console.error(error)
  showError('Nie udało się uruchomić sceny 3D. Włącz WebGL 2 w przeglądarce i odśwież stronę.')
}
