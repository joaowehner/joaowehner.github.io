import { Plane, Raycaster, Vector2, Vector3, type Object3D, type PerspectiveCamera } from 'three'
import { card } from './badgeConfig'
import { type createBadgePhysics } from './badgePhysics'

export function bindBadgeInput(
  button: HTMLButtonElement,
  camera: PerspectiveCamera,
  badge: Object3D,
  shell: Object3D,
  physics: ReturnType<typeof createBadgePhysics>,
  wake: () => void,
) {
  const ray = new Raycaster()
  const ndc = new Vector2()
  const plane = new Plane()
  const normal = new Vector3()
  const target = new Vector3()
  const localPoint = new Vector3()
  const projected = new Vector3()
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const
  let pointerId: number | null = null
  let startX = 0
  let startY = 0
  let startTime = 0
  let moved = false
  let initialDepth = 0
  const events = new AbortController()
  const options = { signal: events.signal }

  function aim(event: PointerEvent) {
    const rect = button.getBoundingClientRect()
    ndc.set(
      (event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2,
    )
    ray.setFromCamera(ndc, camera)
    return rect
  }

  function release(tap = false) {
    if (pointerId === null) return
    const id = pointerId
    pointerId = null
    delete button.dataset.dragging
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id)
    physics.release()
    if (tap) physics.flip(localPoint.x)
    wake()
  }

  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointerId !== null) return
    aim(event)
    const hit = ray.intersectObject(shell, false)[0]
    if (!hit) return
    camera.getWorldDirection(normal)
    plane.setFromNormalAndCoplanarPoint(normal, hit.point)
    initialDepth = plane.constant
    startX = event.clientX
    startY = event.clientY
    startTime = event.timeStamp
    moved = false
    pointerId = event.pointerId
    button.setPointerCapture(pointerId)
    button.dataset.dragging = 'true'
    localPoint.copy(hit.point)
    badge.worldToLocal(localPoint)
    physics.grab(localPoint, hit.point)
    wake()
  }, options)

  button.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) moved = true
    const rect = aim(event)
    const lateral = (event.clientX - startX) / rect.width
    plane.constant = initialDepth + Math.max(-0.73, Math.min(0.73, lateral * 2.3))
    if (ray.ray.intersectPlane(plane, target)) physics.move(target)
  }, options)

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    button.addEventListener(type, (event) => {
      if (event.pointerId !== pointerId) return
      const tap = type === 'pointerup' && !moved && event.timeStamp - startTime < 450
        && Math.hypot(event.clientX - startX, event.clientY - startY) <= 6
      release(tap)
    }, options)
  }
  window.addEventListener('blur', () => release(), options)

  button.addEventListener('click', (event) => {
    if (event.detail !== 0) return
    physics.flip()
    wake()
  }, options)

  return {
    release,
    isDragging: () => pointerId !== null,
    project() {
      const points = corners.map(([x, y]) => {
        projected.set(x * card.width / 2, y * card.height / 2, card.depth / 2)
        projected.applyMatrix4(badge.matrixWorld).project(camera)
        return `${(50 + projected.x * 50).toFixed(2)}% ${(50 - projected.y * 50).toFixed(2)}%`
      })
      button.style.clipPath = `polygon(${points.join(',')})`
    },
    dispose() {
      release()
      events.abort()
      button.style.removeProperty('clip-path')
    },
  }
}
