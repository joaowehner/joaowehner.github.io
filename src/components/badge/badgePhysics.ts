import RAPIER, { type RigidBody } from '@dimforge/rapier3d'
import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { card, gravity, step, strap } from './badgeConfig'

interface Pose {
  position: Vector3
  rotation: Quaternion
}

const pose = (): Pose => ({ position: new Vector3(), rotation: new Quaternion() })
const zero = { x: 0, y: 0, z: 0 }
const yAxis = new Vector3(0, 1, 0)
const halfLink = strap.linkLength / 2
const fullTurn = 2 * Math.PI

export function createBadgePhysics(animateEntry: boolean) {
  const world = new RAPIER.World({ x: 0, y: -gravity, z: 0 })
  world.timestep = step
  world.numSolverIterations = 12

  const anchorPosition = new Vector3(0, strap.anchorY, 0)
  const anchor = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, strap.anchorY, 0))
  const joints: RigidBody[] = []
  const jointEnd = anchorPosition.clone()
  let previousBody = anchor

  for (let index = 0; index < strap.links; index++) {
    const angle = animateEntry ? -0.54 + index * 0.235 : 0
    const rotation = new Quaternion().setFromEuler(new Euler(0, 0, angle))
    const offset = new Vector3(0, -halfLink, 0).applyQuaternion(rotation)
    const center = jointEnd.clone().add(offset)
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(center.x, center.y, center.z)
        .setRotation(rotation)
        .setLinearDamping(0.95)
        .setAngularDamping(2.8),
    )
    world.createCollider(
      RAPIER.ColliderDesc.capsule(halfLink * 0.7, 0.026)
        .setCollisionGroups(0x0001_0002)
        .setMass(0.005),
      body,
    )
    world.createImpulseJoint(
      RAPIER.JointData.spherical(index === 0 ? zero : { x: 0, y: -halfLink, z: 0 }, { x: 0, y: halfLink, z: 0 }),
      previousBody,
      body,
      true,
    ).setContactsEnabled(false)
    previousBody = body
    joints.push(body)
    jointEnd.copy(center).add(offset)
  }

  const attachment = new Vector3(0, card.attachmentY, 0)
  const rotation = new Quaternion().setFromEuler(
    new Euler(animateEntry ? 0.16 : 0, animateEntry ? 0.3 : 0, animateEntry ? 0.37 : 0),
  )
  const center = jointEnd.clone().sub(attachment.clone().applyQuaternion(rotation))
  const badge = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(center.x, center.y, center.z)
      .setRotation(rotation)
      .setLinearDamping(0.72)
      .setAngularDamping(1.85)
      .setCcdEnabled(true),
  )
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(card.width / 2, card.height / 2, card.depth / 2)
      .setCollisionGroups(0x0002_0001)
      .setMass(0.079),
    badge,
  )
  world.createImpulseJoint(
    RAPIER.JointData.spherical({ x: 0, y: -halfLink, z: 0 }, attachment),
    previousBody,
    badge,
    true,
  ).setContactsEnabled(false)

  if (animateEntry) {
    badge.setLinvel({ x: 0.52, y: -0.1, z: 0.24 }, true)
    badge.setAngvel({ x: -0.25, y: -0.46, z: 0.55 }, true)
  } else {
    // A returning visit starts with a light swing from the hanging pose.
    badge.setLinvel({ x: 0.56, y: 0, z: 0.07 }, true)
    badge.setAngvel({ x: 0, y: -0.13, z: 0.12 }, true)
  }

  const bodies = [...joints, badge]
  const before = bodies.map(pose)
  const after = bodies.map(pose)
  const interpolated = bodies.map(pose)
  const strapPoints = Array.from({ length: joints.length + 1 }, () => new Vector3())
  const position = new Vector3()
  const quaternion = new Quaternion()
  const angle = new Vector3()
  const force = new Vector3()
  const velocity = new Vector3()
  const torque = new Vector3()
  const grabPoint = new Vector3()
  const grabTarget = new Vector3()
  let grabbed = false
  let backFacing = false
  let preferredTurn = 1

  function readPoses(destination: Pose[]) {
    bodies.forEach((body, index) => {
      destination[index].position.copy(body.translation())
      destination[index].rotation.copy(body.rotation())
    })
  }

  readPoses(before)
  readPoses(after)

  function advance() {
    before.forEach((item, index) => {
      item.position.copy(after[index].position)
      item.rotation.copy(after[index].rotation)
    })
    if (!badge.isSleeping()) {
      quaternion.copy(badge.rotation())
      angle.set(0, 0, 1).applyQuaternion(quaternion)
      const heading = Math.atan2(angle.x, angle.z)
      const goal = backFacing ? Math.PI : 0
      let turn = MathUtils.euclideanModulo(goal - heading + Math.PI, fullTurn) - Math.PI
      if (Math.abs(turn) > 2.8 && Math.sign(turn) !== preferredTurn) {
        turn += fullTurn * preferredTurn
      }
      const spring = grabbed ? 0.0018 : 0.22
      const damping = grabbed ? 0 : 0.028
      torque.copy(yAxis).multiplyScalar((turn * spring - badge.angvel().y * damping) * step)
      badge.applyTorqueImpulse(torque, false)
      if (grabbed) {
        position.copy(grabPoint).applyQuaternion(quaternion).add(badge.translation())
        velocity.copy(badge.velocityAtPoint(position))
        force.copy(grabTarget).sub(position).multiplyScalar(145).addScaledVector(velocity, -19)
        force.clampLength(0, 140).multiplyScalar(badge.mass() * step)
        badge.applyImpulseAtPoint(force, position, true)
      }
    }

    world.step()
    readPoses(after)
  }

  function sample(alpha: number) {
    interpolated.forEach((item, index) => {
      item.position.lerpVectors(before[index].position, after[index].position, alpha)
      item.rotation.slerpQuaternions(before[index].rotation, after[index].rotation, alpha)
    })
    const badgePose = interpolated[joints.length]
    strapPoints[0].copy(anchorPosition)
    for (let index = 0; index < joints.length - 1; index++) {
      const link = interpolated[index]
      strapPoints[index + 1].set(0, -halfLink, 0).applyQuaternion(link.rotation).add(link.position)
    }
    strapPoints[joints.length].copy(attachment).applyQuaternion(badgePose.rotation).add(badgePose.position)
    return badgePose
  }

  return {
    advance,
    sample,
    strapPoints,
    isSleeping: () => bodies.every((body) => body.isSleeping()),
    grab(localPoint: Vector3, target: Vector3) {
      grabPoint.copy(localPoint)
      grabTarget.copy(target)
      grabbed = true
      badge.wakeUp()
    },
    move(target: Vector3) {
      grabTarget.copy(target)
    },
    release() {
      grabbed = false
    },
    isBackFacing: () => backFacing,
    flip(localX = -0.4) {
      backFacing = !backFacing
      preferredTurn = (localX < 0 ? 1 : -1) * (backFacing ? 1 : -1)
      badge.applyTorqueImpulse({ x: 0.002, y: 0.025 * preferredTurn, z: -0.002 }, true)
    },
    dispose: () => world.free(),
  }
}
