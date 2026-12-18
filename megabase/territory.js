const tau = Math.PI * 2

// First structure at 12 modules, then three additions per doubling.
export function constructionCount(modules, limit) {
  if (modules < 12) return 0
  return Math.min(limit, 1 + Math.floor(3 * Math.log2(modules / 12)))
}

// Each settlement receives a workshop and a watchtower before the next site opens.
export function settlementStages(modules) {
  if (modules < 240) return [25, 40, 55, 75, 95, 120, 150, 180, 210].filter(n => modules >= n).length
  return 10 + Math.floor(12 * Math.log2(modules / 240))
}

export function settlementCount(modules) {
  return Math.ceil(settlementStages(modules) / 3)
}

// Six sites around the original meadow, then wider rings of satellite islands.
// Interleave opposite sides so partial rings stay balanced.
function site(index, seed) {
  let ring = 1
  while (index >= ring * 6) {
    index -= ring * 6
    ring++
  }
  const slot = Math.floor(index / 2) + (index % 2) * ring * 3
  const angle = (slot + seed % 6 * ring) * tau / (ring * 6)
  const distance = 5.1 + (ring - 1) * 5.8
  return { ring, x: distance * Math.cos(angle), z: distance * Math.sin(angle) }
}

// Choose a parent only from the completed inner ring. New sites never reroute bridges.
export function territory(count, seed) {
  const sites = []
  for (let i = 0; i < count; i++) {
    const plot = site(i, seed)
    if (plot.ring > 1) {
      let distance = Infinity
      for (const other of sites) {
        if (other.ring !== plot.ring - 1) continue
        const d = Math.hypot(plot.x - other.x, plot.z - other.z)
        if (d < distance) {
          plot.parent = other
          distance = d
        }
      }
    }
    sites.push(plot)
  }
  return sites
}

// Include the engine. A zero length keeps the freight loop closed until 100 modules.
export function trainLengths(modules) {
  return {
    passenger: Math.min(6, 2 + Math.floor(Math.log2(1 + modules / 10))),
    freight: modules < 100 ? 0 : Math.min(6, 2 + Math.floor(Math.log2(modules / 100))),
  }
}

// Continuous construction: the first few deliveries build quickly, then
// increasingly large projects share the same logarithmic growth curve.
export function settlement(modules) {
  const work = 4 * Math.log2(1 + Math.max(0, modules) / 10)
  return { finished: Math.floor(work), progress: work % 1 }
}
