import { useEffect, useState } from 'react'

/** Faixa horizontal da viewport usada para eleger a seção ativa. */
const BAND_START = 0.3
const BAND_END = 0.45

/**
 * Destaca a seção que ocupa a maior parte de uma faixa da viewport.
 * A comparação por área (em vez de "primeira visível") evita que uma
 * seção alta logo acima roube o destaque de quem está em foco.
 */
export function useActiveSection(sectionIds: string[]): string {
  const [active, setActive] = useState('')

  useEffect(() => {
    let frame = 0

    const measure = () => {
      frame = 0
      const bandTop = window.innerHeight * BAND_START
      const bandBottom = window.innerHeight * BAND_END
      let current = ''
      let best = 0

      for (const id of sectionIds) {
        const element = document.getElementById(id)
        if (!element) continue
        const rect = element.getBoundingClientRect()
        const overlap = Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop)
        if (overlap > best) {
          best = overlap
          current = id
        }
      }

      setActive((previous) => (previous === current ? previous : current))
    }

    const schedule = () => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    // Expansão e recolhimento mudam o layout sem gerar scroll.
    const resizeObserver = new ResizeObserver(schedule)
    for (const id of sectionIds) {
      const element = document.getElementById(id)
      if (element) resizeObserver.observe(element)
    }

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resizeObserver.disconnect()
    }
  }, [sectionIds])

  return active
}
