import { MathUtils, Vector3, type Object3D, type PerspectiveCamera } from 'three'
import { card, strap } from './badgeConfig'

const distance = 11
const restBottom = strap.anchorY - strap.links * strap.linkLength - card.attachmentY - card.height / 2
const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) =>
  new Vector3(x * card.width / 2, y * card.height / 2, z * card.depth / 2),
)))

export function bindBadgeCamera(camera: PerspectiveCamera, badge: Object3D) {
  const projected = new Vector3()
  let horizontalLimit = 0.96
  let verticalLimit = 0.96

  return {
    resize(width: number, height: number, desktop: boolean) {
      const cardWidth = desktop
        ? Math.min(height * 0.404, width * 0.56, 382)
        : Math.min(height * 0.46, width * 0.62, 258)
      const viewHeight = height * card.width / cardWidth
      // Keep the bottom of the resting card inside the frame, leaving space for the lanyard above it.
      const centerY = restBottom + viewHeight * (desktop ? 0.4 : 0.453)
      camera.aspect = width / height
      camera.fov = MathUtils.radToDeg(2 * Math.atan(viewHeight / (2 * distance)))
      camera.zoom = 1
      camera.position.set(0, centerY, distance)
      camera.lookAt(0, centerY, 0)
      camera.updateMatrixWorld()
      camera.updateProjectionMatrix()
      horizontalLimit = 1 - 24 / width
      verticalLimit = 1 - 24 / height
    },
    fit(delta: number) {
      badge.updateWorldMatrix(true, false)
      let extent = 0
      for (const corner of corners) {
        projected.copy(corner).applyMatrix4(badge.matrixWorld).project(camera)
        extent = Math.max(extent, Math.abs(projected.x) / horizontalLimit, Math.abs(projected.y) / verticalLimit)
      }
      // Widen the view only when the moving card needs room. Ease back once it clears the edges.
      const availableZoom = extent > 0 ? camera.zoom / extent : 1
      const zoom = Math.min(1, availableZoom, camera.zoom + delta * 0.85)
      if (Math.abs(zoom - camera.zoom) < 0.0001) return
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    },
    isRestored: () => camera.zoom > 0.9999,
  }
}
