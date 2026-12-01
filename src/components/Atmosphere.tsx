import { useEffect, useRef } from 'react'
import { mountAmbientParticles } from './ambientParticles'
import './Atmosphere.css'

function revealSections(portfolio: HTMLElement) {
  // Cabeçalhos e o cartão de contato entram ao rolar. O conteúdo das
  // seções tem animação própria de expansão (SectionDisclosure.css).
  const targets = portfolio.querySelectorAll<HTMLElement>(
    'main > .section > .section-head, #contato > .contact',
  )
  const animations = new Set<Animation>()

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const target = entry.target as HTMLElement
      observer.unobserve(target)
      const animation = target.animate(
        [{ opacity: 0.76, translate: '0 9px' }, { opacity: 1, translate: '0 0' }],
        { duration: 460, easing: 'cubic-bezier(.2, .68, .3, 1)' },
      )
      animations.add(animation)
      animation.finished.then(
        () => animations.delete(animation),
        () => animations.delete(animation),
      )
    }
  }, { threshold: 0.09 })

  for (const target of targets) observer.observe(target)
  return () => {
    observer.disconnect()
    for (const animation of animations) animation.cancel()
    animations.clear()
  }
}

export default function Atmosphere({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = root.current
    const portfolio = element?.closest<HTMLElement>('.portfolio')
    if (!active || !element || !portfolio) return

    const syncVisibility = () => { element.toggleAttribute('data-paused', document.hidden) }
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()
    const stopReveals = revealSections(portfolio)

    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      stopReveals()
    }
  }, [active])

  useEffect(() => {
    if (active && field.current) return mountAmbientParticles(field.current)
  }, [active])

  return (
    <div
      ref={root}
      className="atmosphere"
      data-active={active || undefined}
      aria-hidden="true"
    >
      <div className="atmosphere__wash atmosphere__wash--blue" />
      <div className="atmosphere__wash atmosphere__wash--teal" />
      <canvas ref={field} className="atmosphere__field" width={1} height={1} />
      <div className="atmosphere__trace atmosphere__trace--north" />
      <div className="atmosphere__trace atmosphere__trace--center" />
      <div className="atmosphere__trace atmosphere__trace--south" />
    </div>
  )
}
