import {
  ACESFilmicToneMapping, DirectionalLight, HemisphereLight, PerspectiveCamera,
  PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { bindBadgeCamera } from './badgeCamera'
import { step } from './badgeConfig'
import { bindBadgeInput } from './badgeInput'
import { createBadgeModel } from './badgeModel'
import { createBadgePhysics } from './badgePhysics'

interface BadgeOptions {
  host: HTMLDivElement
  canvas: HTMLCanvasElement
  control: HTMLButtonElement
  front: HTMLImageElement
  animateEntry: boolean
  onReady: () => void
  onFailure: () => void
}

export function mountBadge({ host, canvas, control, front, animateEntry, onReady, onFailure }: BadgeOptions) {
  const context = canvas.getContext('webgl2', {
    alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance',
  })
  if (!context) throw new Error('WebGL 2 indisponível')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const disposals: (() => void)[] = [() => renderer.dispose()]
  let frame = 0
  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    disposals.reverse().forEach((release) => release())
  }

  try {
    renderer.setClearColor(0, 0)
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.97
    const scene = new Scene()
    const camera = new PerspectiveCamera(25, 1, 0.2, 35)

    const environment = new RoomEnvironment()
    const pmrem = new PMREMGenerator(renderer)
    try {
      const reflections = pmrem.fromScene(environment, 0.045)
      scene.environment = reflections.texture
      scene.environmentIntensity = 0.62
      disposals.push(() => reflections.dispose())
    } finally {
      environment.dispose()
      pmrem.dispose()
    }

    scene.add(new HemisphereLight('#eef4ff', '#4c5260', 0.72))
    const key = new DirectionalLight('#fff3df', 1.18)
    key.position.set(-3, 6, 5)
    const fill = new DirectionalLight('#d3dfff', 0.53)
    fill.position.set(4, 1, 2)
    scene.add(key, fill)

    const physics = createBadgePhysics(animateEntry)
    disposals.push(physics.dispose)
    const model = createBadgeModel(front, renderer.capabilities.getMaxAnisotropy(), physics.strapPoints)
    disposals.push(model.dispose)
    scene.add(model.root)
    const framing = bindBadgeCamera(camera, model.badge)
    const desktopQuery = window.matchMedia('(min-width: 981px)')

    let inViewport = false
    let last = 0
    let accumulated = 0
    let lastInteraction = 0
    let ready = false
    let width = 0
    let height = 0
    let devicePixelRatio = 0
    let desktop = false
    let sharpPixelRatio = 1
    let motionPixelRatio = 1
    let pixelRatio = 1
    let frameTime = 16
    let slowFrames = 0
    let resolutionDirty = true
    let turnTimer = 0
    let automaticTurn = false
    const input = bindBadgeInput(control, camera, model.badge, model.shell, physics, wake)
    disposals.push(input.dispose)
    disposals.push(() => clearTimeout(turnTimer))

    function render(alpha: number, delta: number) {
      const pose = physics.sample(alpha)
      model.badge.position.copy(pose.position)
      model.badge.quaternion.copy(pose.rotation)
      framing.fit(delta)
      model.updateStrap()
      renderer.render(scene, camera)
      input.project()
      if (!ready) {
        ready = true
        onReady()
      }
    }

    function visible() {
      return inViewport && !document.hidden && width > 0 && height > 0
    }

    function schedule() {
      if (!frame && !disposed && visible()) frame = requestAnimationFrame(tick)
    }

    function wake() {
      lastInteraction = performance.now()
      automaticTurn = false
      planTurn()
      schedule()
    }

    function planTurn(delay = 8500) {
      clearTimeout(turnTimer)
      if (disposed || !visible() || input.isDragging()) return
      if (automaticTurn) {
        turnTimer = window.setTimeout(() => {
          automaticTurn = false
          physics.flip()
          schedule()
          planTurn(12000)
        }, 1500)
      } else if (!physics.isBackFacing()) {
        turnTimer = window.setTimeout(() => {
          automaticTurn = true
          physics.flip()
          schedule()
          planTurn()
        }, delay)
      }
    }

    function tick(now: number) {
      frame = 0
      if (disposed || !visible()) return
      const interval = last ? now - last : 0
      const elapsed = Math.min(72, interval)
      last = now
      accumulated = Math.min(accumulated + elapsed / 1000, step * 8)
      while (accumulated >= step) {
        physics.advance()
        accumulated -= step
      }

      const moving = !physics.isSleeping() || now - lastInteraction < 900
      if (moving && interval) {
        frameTime += (Math.min(interval, 100) - frameTime) * 0.18
        slowFrames = frameTime > 25 ? slowFrames + 1 : 0
        if (slowFrames >= 7 && motionPixelRatio > 1) {
          motionPixelRatio = Math.max(1, motionPixelRatio - (frameTime > 45 ? 0.5 : 0.25))
          slowFrames = 0
        }
      }
      const requestedRatio = moving ? motionPixelRatio : sharpPixelRatio
      if (resolutionDirty || pixelRatio !== requestedRatio) {
        pixelRatio = requestedRatio
        renderer.setPixelRatio(pixelRatio)
        renderer.setSize(width, height, false)
        resolutionDirty = false
      }
      render(accumulated / step, elapsed / 1000)
      if (moving || !framing.isRestored()) {
        schedule()
      } else {
        last = 0
        accumulated = 0
        frameTime = 16
        slowFrames = 0
      }
    }

    function resize() {
      const nextRatio = window.devicePixelRatio || 1
      if (width === host.clientWidth && height === host.clientHeight
        && nextRatio === devicePixelRatio && desktop === desktopQuery.matches) return
      width = host.clientWidth
      height = host.clientHeight
      if (!width || !height) return
      desktop = desktopQuery.matches
      devicePixelRatio = nextRatio
      framing.resize(width, height, desktop)
      const resolutionLimit = Math.min(desktop ? 2.5 : 3, Math.sqrt(3_000_000 / (width * height)))
      sharpPixelRatio = Math.min(Math.max(devicePixelRatio, 1.5), resolutionLimit)
      motionPixelRatio = sharpPixelRatio
      frameTime = 16
      slowFrames = 0
      resolutionDirty = true
      schedule()
    }

    function updateVisibility() {
      if (visible()) {
        schedule()
        planTurn()
      }
      else {
        clearTimeout(turnTimer)
        input.release()
        cancelAnimationFrame(frame)
        frame = 0
        last = 0
        accumulated = 0
      }
    }

    function loseContext(event: Event) {
      event.preventDefault()
      dispose()
      onFailure()
    }

    const resizeObserver = new ResizeObserver(resize)
    const viewportObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting
      updateVisibility()
    })
    resizeObserver.observe(host)
    viewportObserver.observe(host)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', updateVisibility)
    canvas.addEventListener('webglcontextlost', loseContext)
    disposals.push(() => {
      resizeObserver.disconnect()
      viewportObserver.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', updateVisibility)
      canvas.removeEventListener('webglcontextlost', loseContext)
    })
    resize()
    return dispose
  } catch (error) {
    dispose()
    throw error
  }
}
