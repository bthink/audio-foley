// Layout belongs to a viewing session. A new counter value must not move
// the camera target or reshuffle projects while the user is watching.
export function panorama(state, previous = []) {
  const all = Object.entries(state.projects).sort((a, b) => a[1].first - b[1].first)
  const visible = all.map(([id, project], index) => ({ id, project, index }))
    .filter(item => !item.project.archived)
  const center = state.center || 'largest'
  if (center !== 'chronological') {
    visible.sort((a, b) => Number(b.id === center) - Number(a.id === center) ||
      b.project.modules - a.project.modules || a.index - b.index)
  }
  if (previous.length) {
    const rank = new Map(previous.map((id, i) => [id, i]))
    visible.sort((a, b) => (rank.get(a.id) ?? previous.length) - (rank.get(b.id) ?? previous.length))
  }
  return visible
}

export function projectPanel(change, arrange) {
  const el = id => document.getElementById(id)
  const dialog = el('settings')
  const center = el('center')
  const numbers = new Intl.NumberFormat('pl')
  let pending = false
  async function apply(action, id) {
    if (pending) return
    pending = true
    center.disabled = true
    el('save-error').hidden = true
    try {
      await change(action, id)
    } catch {
      center.value = dialog.dataset.center
      el('save-error').hidden = false
    } finally {
      pending = false
      center.disabled = false
    }
  }
  center.onchange = () => apply('center', center.value)
  el('arrange').onclick = () => {
    arrange()
    dialog.close()
  }
  function render(state, demo, order) {
    if (!dialog.open) return
    el('demo-note').hidden = !demo
    const active = el('visible-projects'), archived = el('archived-projects')
    const pins = el('pins')
    const rows = [...order, ...Object.keys(state.projects).filter(id => state.projects[id].archived)]
    const signature = JSON.stringify([demo, order, rows, state.center])
    // Keep select focus and scroll position during frequent agent events.
    if (dialog.dataset.signature !== signature) {
      dialog.dataset.signature = signature
      for (const list of [active, archived, pins]) list.replaceChildren()
      const names = Object.values(state.projects).map(p => p.name)
      for (const id of rows) {
        const { name, archived: hidden } = state.projects[id]
        const title = names.indexOf(name) === names.lastIndexOf(name) ? name : name + ' · ' + id.slice(0, 6)
        const row = document.createElement('div')
        row.className = 'project-row'
        const info = document.createElement('div')
        const heading = document.createElement('strong')
        heading.textContent = title
        const count = document.createElement('small')
        count.id = 'count-' + id
        info.append(heading, count)
        const button = document.createElement('button')
        button.textContent = hidden ? 'Przywróć' : 'Archiwizuj'
        button.setAttribute('aria-label', button.textContent + ' ' + title)
        button.onclick = () => apply(hidden ? 'restore' : 'archive', id)
        row.append(info, button)
        if (!hidden) pins.append(new Option(title, id))
        const list = hidden ? archived : active
        list.append(row)
      }
      if (!active.childElementCount) active.textContent = 'Brak widocznych projektów'
      if (!archived.childElementCount) archived.textContent = 'Archiwum jest puste'
      dialog.dataset.center = state.center || 'largest'
      center.value = dialog.dataset.center
    }
    for (const id of rows) {
      el('count-' + id).textContent = numbers.format(state.projects[id].modules) + ' mod.' +
        (order[0] === id ? ' · Centrum' : '')
    }
  }
  return { dialog, render }
}
