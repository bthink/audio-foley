const worldWidth = 2560
const worldHeight = 1440
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function createCamera() {
  let width = worldWidth, height = worldHeight
  let left = 0, top = 0, zoom = 1

  const scale = () => Math.max(width / worldWidth, height / worldHeight) * zoom

  function place(x, y) {
    const currentScale = scale()
    left = clamp(x, 0, Math.max(0, worldWidth - width / currentScale))
    top = clamp(y, 0, Math.max(0, worldHeight - height / currentScale))
  }

  function focus(x, y, nextZoom = zoom) {
    zoom = clamp(nextZoom, 1, 3.5)
    const currentScale = scale()
    place(x - width / (2 * currentScale), y - height / (2 * currentScale))
  }

  function resize(nextWidth, nextHeight) {
    if (!Number.isFinite(nextWidth) || !Number.isFinite(nextHeight) || nextWidth <= 0 || nextHeight <= 0) return
    const previousScale = scale()
    const centerX = left + width / (2 * previousScale)
    const centerY = top + height / (2 * previousScale)
    width = nextWidth
    height = nextHeight
    focus(centerX, centerY)
  }

  function reset() {
    focus(worldWidth / 2, worldHeight / 2, 1)
  }

  function pan(dx, dy) {
    const currentScale = scale()
    // Dragging the scene to the right moves the viewport origin left.
    place(left - dx / currentScale, top - dy / currentScale)
  }

  function zoomAt(screenX, screenY, factor) {
    if (!(factor > 0)) return
    const previousScale = scale()
    zoom = clamp(zoom * factor, 1, 3.5)
    const offset = 1 / previousScale - 1 / scale()
    place(left + screenX * offset, top + screenY * offset)
  }

  return {
    resize, reset, pan, zoomAt, focus,
    get scale() { return scale() },
    get left() { return left },
    get top() { return top },
  }
}
