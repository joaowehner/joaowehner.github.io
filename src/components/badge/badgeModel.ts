import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide,
  DynamicDrawUsage, ExtrudeGeometry, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  Path, PlaneGeometry, Shape, SRGBColorSpace, Texture, TubeGeometry, Vector3,
  type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { profile } from '../../data/profile'
import { card, frontArtwork, strap } from './badgeConfig'

function roundedRect(path: Path, width: number, height: number, radius: number, y = 0) {
  const left = -width / 2
  const right = -left
  const bottom = y - height / 2
  const top = y + height / 2
  path.moveTo(left + radius, bottom)
  path.lineTo(right - radius, bottom)
  path.quadraticCurveTo(right, bottom, right, bottom + radius)
  path.lineTo(right, top - radius)
  path.quadraticCurveTo(right, top, right - radius, top)
  path.lineTo(left + radius, top)
  path.quadraticCurveTo(left, top, left, top - radius)
  path.lineTo(left, bottom + radius)
  path.quadraticCurveTo(left, bottom, left + radius, bottom)
  path.closePath()
}

function canvas(width: number, height: number) {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  const context = surface.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponível')
  return { surface, context }
}

function backRoughness() {
  const width = 256
  const height = 384
  const { surface, context } = canvas(width, height)
  const grain = context.createImageData(width, height)
  let seed = 571
  for (let offset = 0; offset < grain.data.length; offset += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const roughness = 214 + (seed >>> 27)
    grain.data[offset] = roughness
    grain.data[offset + 1] = roughness
    grain.data[offset + 2] = roughness
    grain.data[offset + 3] = 255
  }
  context.putImageData(grain, 0, 0)
  return surface
}

function fabricArtwork() {
  const width = 96
  const height = 768
  const { surface, context: ctx } = canvas(width, height)
  ctx.fillStyle = '#14191c'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#20282c'
  ctx.fillRect(0, 0, 5, height)
  ctx.fillRect(width - 5, 0, 5, height)
  ctx.fillStyle = '#e2e1da'
  ctx.font = 'italic 650 36px "Space Grotesk Variable", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.fillText(profile.brand, -210, 0)
  return surface
}

function makeRibbon(material: Material, curvePoints: Vector3[]) {
  const segments = 64
  const vertices = new Float32Array((segments + 1) * 8 * 3)
  const uvs = new Float32Array((segments + 1) * 8 * 2)
  const indices: number[] = []
  for (let row = 0; row <= segments; row++) {
    for (let face = 0; face < 4; face++) {
      const index = row * 8 + face * 2
      const v = 1 - row / segments
      uvs.set(face % 2 === 0 ? [0, v, 1, v] : [0, v, 0.06, v], index * 2)
      if (row < segments) indices.push(index, index + 1, index + 8, index + 1, index + 9, index + 8)
    }
  }
  const geometry = new BufferGeometry()
  const attribute = new BufferAttribute(vertices, 3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('position', attribute)
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  const curve = new CatmullRomCurve3(curvePoints, false, 'centripetal')
  const point = new Vector3()
  const tangent = new Vector3()
  const sideways = new Vector3()
  const normal = new Vector3()
  const reference = new Vector3(0, 0, 1)
  const tipWidth = new Vector3()
  const widthHint = new Vector3()
  const turnAxis = new Vector3()
  const sleeveBasis = new Matrix4()
  const corner = new Vector3()
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]]

  function orient(t: number) {
    curve.getPoint(t, point)
    curve.getTangent(t, tangent)
    sideways.crossVectors(reference, tangent).normalize()
    widthHint.copy(tipWidth).addScaledVector(tangent, -tipWidth.dot(tangent)).normalize()
    turnAxis.crossVectors(sideways, widthHint)
    const turn = Math.atan2(turnAxis.dot(tangent), sideways.dot(widthHint))
    sideways.applyAxisAngle(tangent, turn * t ** 2 * 0.86)
    normal.crossVectors(tangent, sideways).normalize()
  }

  return {
    mesh,
    update(badge: Group, sleeve: Group) {
      tipWidth.set(1, 0, 0).applyQuaternion(badge.quaternion)
      for (let row = 0; row <= segments; row++) {
        const t = row / segments
        orient(t)
        for (let face = 0; face < 4; face++) {
          for (let side = 0; side < 2; side++) {
            const [x, z] = corners[(face + side) % 4]
            corner.copy(point)
              .addScaledVector(sideways, x * strap.width / 2)
              .addScaledVector(normal, z * strap.thickness / 2)
            attribute.setXYZ(row * 8 + face * 2 + side, corner.x, corner.y, corner.z)
          }
        }
      }
      attribute.needsUpdate = true
      geometry.computeVertexNormals()
      orient(0.963)
      sleeve.position.copy(point)
      sleeve.quaternion.setFromRotationMatrix(sleeveBasis.makeBasis(sideways, tangent.negate(), normal))
    },
  }
}

export function createBadgeModel(front: HTMLImageElement, anisotropy: number, strapPoints: Vector3[]) {
  const root = new Group()
  const badge = new Group()
  const sleeve = new Group()
  const textures: Texture[] = []
  root.add(badge, sleeve)

  function configureTexture(texture: Texture, color = true) {
    if (color) texture.colorSpace = SRGBColorSpace
    texture.anisotropy = Math.min(16, anisotropy)
    texture.minFilter = LinearMipmapLinearFilter
    texture.magFilter = LinearFilter
    texture.generateMipmaps = true
    texture.needsUpdate = true
    textures.push(texture)
    return texture
  }

  const shellShape = new Shape()
  const bevel = 0.013
  roundedRect(shellShape, card.width - 2 * bevel, card.height - 2 * bevel, card.radius)
  const slot = new Path()
  roundedRect(slot, 0.404, 0.096, 0.042, card.slotY)
  shellShape.holes.push(slot)
  const casing = new ExtrudeGeometry(shellShape, {
    depth: card.depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 18,
  })
  casing.translate(0, 0, -(card.depth - 2 * bevel) / 2)
  // ExtrudeGeometry emits the back cap first, followed by the front cap and the bevels.
  const [caps, walls] = casing.groups
  const backCount = caps.count / 2
  const backEnd = caps.start + backCount
  casing.clearGroups()
  casing.addGroup(caps.start, backCount, 2)
  casing.addGroup(backEnd, backCount, 0)
  casing.addGroup(walls.start, walls.count, 1)

  const positions = casing.getAttribute('position')
  const uv = casing.getAttribute('uv')
  for (let index = caps.start; index < backEnd; index++) {
    uv.setXY(index, positions.getX(index) / card.width + 0.5, positions.getY(index) / card.height + 0.5)
  }

  const plastic = new MeshPhysicalMaterial({
    color: '#101b1f', roughness: 0.73, specularIntensity: 0.36,
    envMapIntensity: 0.24,
  })
  const edge = new MeshPhysicalMaterial({
    color: '#1a2230', roughness: 0.36, metalness: 0.14, clearcoat: 0.42, clearcoatRoughness: 0.31,
    envMapIntensity: 0.74,
  })
  const back = new MeshPhysicalMaterial({
    color: '#080808',
    roughness: 0.82,
    roughnessMap: configureTexture(new CanvasTexture(backRoughness()), false),
    specularIntensity: 0.48,
    clearcoat: 0.1,
    clearcoatRoughness: 0.67,
    envMapIntensity: 0.52,
  })
  const shell = new Mesh(casing, [plastic, edge, back])
  badge.add(shell)

  const printWidth = card.width - 0.045
  const printHeight = printWidth * frontArtwork.height / frontArtwork.width
  const print = new PlaneGeometry(printWidth, printHeight)
  // The printed ink keeps its color under a separate, light-responsive laminate.
  const frontMaterial = new MeshBasicMaterial({ map: configureTexture(new Texture(front)), toneMapped: false })
  const laminate = new MeshPhysicalMaterial({
    color: '#05070a',
    roughness: 0.63,
    clearcoat: 0.49,
    clearcoatRoughness: 0.43,
    transparent: true,
    blending: AdditiveBlending,
    opacity: 0.08,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const faceOffset = card.depth / 2 + 0.001
  const face = new Mesh(print, frontMaterial)
  const coating = new Mesh(print, laminate)
  face.position.set(0, card.slotY - 0.079 - printHeight / 2, faceOffset)
  coating.position.copy(face.position)
  badge.add(face, coating)

  const brushedMetal = new MeshPhysicalMaterial({
    color: '#aaa69f', metalness: 0.92, roughness: 0.33, envMapIntensity: 0.92,
    anisotropy: 0.48, anisotropyRotation: Math.PI / 2,
  })
  const darkerMetal = new MeshStandardMaterial({
    color: '#565957', metalness: 0.9, roughness: 0.33, envMapIntensity: 0.94,
  })

  const swivelLoop = new CatmullRomCurve3([
    new Vector3(-0.080, 1.456, 0.004), new Vector3(-0.067, 1.402, 0.006),
    new Vector3(-0.040, 1.373, 0.010), new Vector3(0, 1.363, 0.014),
    new Vector3(0.040, 1.373, 0.010), new Vector3(0.067, 1.402, 0.006),
    new Vector3(0.080, 1.456, 0.004),
  ])
  badge.add(new Mesh(new TubeGeometry(swivelLoop, 32, 0.012, 12), brushedMetal))

  const swivel = new Mesh(new CylinderGeometry(0.035, 0.031, 0.039, 28), brushedMetal)
  swivel.position.set(0, 1.347, 0.016)
  const neck = new Mesh(new CylinderGeometry(0.024, 0.032, 0.112, 28), darkerMetal)
  neck.position.set(0, 1.273, 0.016)

  const snapLoop = new CatmullRomCurve3([
    new Vector3(-0.020, 1.300, 0.026), new Vector3(-0.036, 1.193, 0.027),
    new Vector3(-0.039, 1.122, 0.000), new Vector3(-0.023, 1.065, -0.027),
    new Vector3(0.010, 1.060, -0.028), new Vector3(0.035, 1.102, -0.003),
    new Vector3(0.040, 1.161, 0.024), new Vector3(0.022, 1.281, 0.034),
  ], true)
  const hook = new Mesh(new TubeGeometry(snapLoop, 48, 0.011, 14, true), brushedMetal)
  const gate = new Mesh(new RoundedBoxGeometry(0.018, 0.094, 0.019, 3, 0.007), darkerMetal)
  gate.position.set(0.027, 1.209, 0.028)
  gate.rotation.z = 0.13
  badge.add(swivel, neck, hook, gate)

  sleeve.add(new Mesh(new RoundedBoxGeometry(0.238, 0.114, 0.060, 5, 0.014), darkerMetal))
  const ferrule = new RoundedBoxGeometry(0.218, 0.094, 0.009, 4, 0.004)
  const ferruleMetal = brushedMetal.clone()
  ferruleMetal.color.set('#9a958c')
  ferruleMetal.roughness = 0.39
  for (const side of [-1, 1]) {
    const face = new Mesh(ferrule, ferruleMetal)
    face.position.z = side * 0.032
    sleeve.add(face)
  }

  const ribbon = makeRibbon(new MeshStandardMaterial({
    map: configureTexture(new CanvasTexture(fabricArtwork())),
    side: DoubleSide,
    roughness: 0.96,
    envMapIntensity: 0.34,
  }), [new Vector3(0, strap.anchorY + 1.25, 0), ...strapPoints])
  root.add(ribbon.mesh)

  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  root.traverse((node) => {
    if (node instanceof Mesh) {
      geometries.add(node.geometry)
      const surfaces: Material[] = Array.isArray(node.material) ? node.material : [node.material]
      surfaces.forEach((material) => materials.add(material))
    }
  })

  return {
    root,
    badge,
    shell,
    updateStrap() {
      ribbon.update(badge, sleeve)
    },
    dispose() {
      textures.forEach((texture) => texture.dispose())
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
    },
  }
}
