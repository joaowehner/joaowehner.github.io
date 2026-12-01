interface Particle {
  x: number
  y: number
  speed: number
  radius: number
  opacity: number
  phase: number
  color: string
}

function createParticles(width: number, height: number, compact: boolean): Particle[] {
  const count = Math.min(compact ? 36 : 81, Math.round(width * height / 15_000) + 13)
  const columns = Math.ceil(Math.sqrt(count * width / height))
  const rows = Math.ceil(count / columns)
  const colors = ['#d9e7fb', '#96baed', '#8fd8df']
  let seed = 281
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  return Array.from({ length: count }, (_, index) => {
    const near = index % 7 === 0
    const depth = random()
    return {
      x: (index % columns + random()) * width / columns,
      y: (Math.floor(index / columns) + random()) * height / rows,
      speed: near ? 15 + depth * 9 : 5 + depth * 10,
      radius: near ? 1.02 + depth * 0.55 : 0.45 + depth * 0.43,
      opacity: near ? 0.66 + depth * 0.23 : 0.25 + depth * 0.33,
      phase: random() * Math.PI * 2,
      color: colors[index % colors.length],
    }
  })
}

export function mountAmbientParticles(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return
  let width = 0
  let height = 0
  let frameInterval = 25
  let particles: Particle[] = []
  let frame = 0
  let lastDraw = 0
  let time = 0

  function draw(elapsed: number) {
    if (!context) return
    time += elapsed
    context.clearRect(0, 0, width, height)
    for (const particle of particles) {
      particle.x = (particle.x + particle.speed * 0.49 * elapsed) % width
      particle.y = (particle.y + particle.speed * 0.87 * elapsed) % height
      const alpha = particle.opacity * (0.77 + Math.sin(time * 1.7 + particle.phase) * 0.21)
      context.fillStyle = particle.color

      if (particle.radius > 1) {
        context.globalAlpha = alpha * 0.19
        context.beginPath()
        context.arc(particle.x, particle.y, particle.radius * 1.9, 0, Math.PI * 2)
        context.fill()
      }

      context.globalAlpha = alpha
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
  }

  function canRun() {
    return !document.hidden && width > 0 && height > 0
  }

  function tick(now: number) {
    frame = 0
    if (!canRun()) return
    lastDraw ||= now
    const elapsed = now - lastDraw
    if (elapsed >= frameInterval - 0.75) {
      draw(Math.min(elapsed, 80) / 1000)
      lastDraw = now
    }
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    if (canRun()) {
      if (!frame) frame = requestAnimationFrame(tick)
      return
    }
    cancelAnimationFrame(frame)
    frame = 0
    lastDraw = 0
  }

  function resize() {
    if (!context) return
    const nextWidth = canvas.clientWidth
    const nextHeight = canvas.clientHeight
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return
    width = nextWidth
    height = nextHeight
    const compact = width < 700
    const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.1 : 1.2, Math.sqrt(1_650_000 / (width * height)))
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    frameInterval = compact ? 1000 / 30 : 1000 / 40
    particles = createParticles(width, height, compact)
    draw(0)
    sync()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  resize()

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    document.removeEventListener('visibilitychange', sync)
  }
}
