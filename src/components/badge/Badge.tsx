import { useEffect, useRef, useState } from 'react'
import frontUrl from './badge-front.png'
import { frontArtwork } from './badgeConfig'
import './Badge.css'

let resources: ReturnType<typeof loadBadge> | undefined

async function loadBadge() {
  const front = new Image()
  front.src = frontUrl
  const [scene] = await Promise.all([
    import('./badgeScene'),
    front.decode(),
    document.fonts.load('italic 650 1rem "Space Grotesk Variable"').catch(() => []),
  ])
  return { front, mountBadge: scene.mountBadge }
}

function prepareBadge() {
  resources ??= loadBadge()
  return resources
}

interface BadgeProps {
  active: boolean
  animateEntry: boolean
}

export default function Badge({ active, animateEntry }: BadgeProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const control = useRef<HTMLButtonElement>(null)
  const entryPlayed = useRef(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    // Decode the art and load the scene while the existing intro is playing.
    void prepareBadge().catch(() => {})
  }, [])

  useEffect(() => {
    if (!active) return
    const element = host.current
    const surface = canvas.current
    const button = control.current
    if (!element || !surface || !button) return

    let cancelled = false
    let dispose: (() => void) | undefined
    void prepareBadge().then(({ front, mountBadge }) => {
      if (cancelled) return
      dispose = mountBadge({
        host: element,
        canvas: surface,
        control: button,
        front,
        animateEntry: animateEntry && !entryPlayed.current,
        onReady() {
          entryPlayed.current = true
          setStatus('ready')
        },
        onFailure() {
          setStatus('fallback')
        },
      })
    }).catch(() => {
      if (!cancelled) setStatus('fallback')
    })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [active, animateEntry])

  return (
    <div
      ref={host}
      className="badge"
      data-badge-status={active ? status : 'waiting'}
      aria-hidden={!active || undefined}
    >
      <div
        className="badge__fallback"
        role="img"
        aria-label="Crachá de João Guilherme, desenvolvedor full-stack"
        aria-hidden={status === 'ready' || undefined}
      >
        <img
          src={frontUrl}
          alt=""
          width={frontArtwork.width}
          height={frontArtwork.height}
          decoding="async"
          draggable={false}
        />
      </div>
      <canvas ref={canvas} className="badge__canvas" aria-hidden="true" />
      <button
        ref={control}
        className="badge__control"
        type="button"
        aria-label="Virar o crachá de João Guilherme"
        hidden={!active || status !== 'ready'}
      />
    </div>
  )
}
