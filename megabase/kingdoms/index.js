import { createCamera } from './camera.js'
import { drawValley, sites, mapWidth, mapHeight } from './valley.js'

const colors = ['#b69aff', '#b9ed67', '#ff80c2', '#7fa8ff', '#5aedb3', '#ffdd70']
const scaleX = 2560 / mapWidth, scaleY = 1440 / mapHeight

async function loadImages() {
  const names = ['valley', 'orchard', 'village', 'keep', 'market', 'walk', 'trades', 'craft']
  return Object.fromEntries(await Promise.all(names.map(async name => {
    const image = new Image()
    image.src = new URL('./assets/' + name + '.webp', import.meta.url)
    await image.decode()
    return [name, image]
  })))
}

export function createKingdoms(canvas, labels, showError) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas 2D unavailable')
  const camera = createCamera()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let images, loading, active, focus, frame, last, seconds = 0
  let dirty = true, markers = []
  const pointers = new Map()

  function requestDraw() {
    dirty = true
    if (!frame && active && images && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function draw(now) {
    frame = null
    if (!active || document.hidden) return
    if (!reduced.matches) frame = requestAnimationFrame(draw)
    const elapsed = last == null ? 0 : now - last
    if (!dirty && elapsed < 1000 / 30 - 1) return
    if (!reduced.matches) seconds += Math.min(100, elapsed) / 1000
    last = now
    if (dirty) positionLabels()
    dirty = false
    const sx = camera.scale * canvas.width / innerWidth
    const sy = camera.scale * canvas.height / innerHeight
    ctx.setTransform(sx * scaleX, 0, 0, sy * scaleY, -camera.left * sx, -camera.top * sy)
    drawValley(ctx, images, seconds)
  }

  function resize() {
    if (!active) return
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4200000 / (innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    ctx.imageSmoothingQuality = 'high'
    camera.resize(innerWidth, innerHeight)
    requestDraw()
  }

  function stopFrame() {
    cancelAnimationFrame(frame)
    frame = last = null
  }

  function setActive(value) {
    active = value
    stopFrame()
    pointers.clear()
    if (!active) {
      canvas.width = canvas.height = 1
      markers = []
      return
    }
    resize()
    if (!images && !loading) {
      loading = loadImages().then(result => {
        images = result
        requestDraw()
      }).catch(error => {
        loading = null
        if (!active) return
        console.error(error)
        showError('Nie udało się wczytać grafik Królestw. Sprawdź pliki lokalne i otwórz świat ponownie.')
      })
    }
  }

  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFrame()
    else requestDraw()
  })
  reduced.addEventListener('change', () => {
    stopFrame()
    requestDraw()
  })

  function reset() {
    focus = null
    camera.reset()
    requestDraw()
  }

  canvas.onwheel = event => {
    event.preventDefault()
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1
    camera.zoomAt(event.clientX, event.clientY, Math.exp(-event.deltaY * units * .0015))
    focus = null
    requestDraw()
  }
  canvas.onpointerdown = event => {
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, event)
  }
  canvas.onlostpointercapture = event => pointers.delete(event.pointerId)
  canvas.onpointermove = event => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    pointers.set(event.pointerId, event)
    const other = [...pointers.values()].find(pointer => pointer !== event)
    if (other) {
      const distance = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
      camera.zoomAt(other.clientX, other.clientY, distance(event) / Math.max(distance(previous), 1))
    } else {
      camera.pan(event.clientX - previous.clientX, event.clientY - previous.clientY)
    }
    focus = null
    requestDraw()
  }

  function positionLabels() {
    const placed = []
    const header = document.querySelector('header').getBoundingClientRect().bottom
    const footer = document.querySelector('footer').getBoundingClientRect().top
    const ordered = [...markers].sort((a, b) => Number(b.warning) - Number(a.warning))
    for (const { id, button, site, width, warning } of ordered) {
      const px = (site.x * scaleX - camera.left) * camera.scale
      const py = (site.labelY * scaleY - camera.top) * camera.scale - 36
      const x = Math.max(width / 2 + 5, Math.min(innerWidth - width / 2 - 5, px))
      const outside = px < 0 || px > innerWidth || py < -36 || py > innerHeight
      let y = Math.max(header + 8, Math.min(footer - 40, py))
      const overlaps = () => placed.some(p =>
        Math.abs(x - p.x) < (width + p.width) / 2 && Math.abs(y - p.y) < 34)
      if (warning && overlaps()) {
        y = header + 8
        while (y < footer - 40 && overlaps()) y += 35
      }
      button.hidden = (!warning && (outside || (focus !== null && focus !== id))) ||
        y > footer - 40 || overlaps()
      if (button.hidden) continue
      button.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translateX(-50%)'
      placed.push({ x, y, width })
    }
  }

  function update(entries, events, replace, recent) {
    if (replace) {
      labels.replaceChildren()
      markers = []
      reset()
    }
    const latest = new Map(recent.map(event => [event.project, event]))
    for (const [i, { id, project, index }] of entries.slice(0, sites.length).entries()) {
      if (!markers[i]) {
        const site = sites[i]
        const button = document.createElement('button')
        button.className = 'label'
        button.style.setProperty('--accent', colors[index % colors.length])
        button.onclick = () => {
          if (focus === id) return reset()
          focus = id
          camera.focus(site.x * scaleX, site.y * scaleY, 2.2)
          requestDraw()
        }
        markers.push({ id, button, site })
        labels.append(button)
      }
      const marker = markers[i]
      const warning = latest.get(id)?.kind === 'attention'
      marker.warning = warning
      const name = project.name.length > 23 ? project.name.slice(0, 21) + '…' : project.name
      const text = warning ? '! ' + name : name
      const button = marker.button
      if (button.textContent !== text) {
        button.replaceChildren(document.createElement('i'), document.createTextNode(text))
        button.toggleAttribute('data-alert', warning)
        marker.width = text.length * 9 + 34
      }
      button.title = project.name + ' · Moduły: ' + project.modules + (warning ? ' · Czeka na zgodę' : '')
    }
    requestDraw()
  }
  return { setActive, update, reset }
}
