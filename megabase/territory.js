const tau = Math.PI * 2

export function settlementCount(modules) {
  if (modules < 240) return [25, 75, 150].filter(n => modules >= n).length
  return 4 + Math.floor(4 * Math.log2(modules / 240))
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
