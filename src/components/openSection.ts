/** Tempo máximo tentando alinhar a seção enquanto o layout cresce. */
const ALIGN_TIMEOUT_MS = 2000

/** Evento interno que pede a expansão de uma seção (idempotente). */
export const SECTION_OPEN_EVENT = 'joaowehner:open-section'

/**
 * Expande a seção de destino, se estiver recolhida.
 * Retorna true quando a seção precisa ser aberta.
 */
export function openSection(id: string): boolean {
  const toggle = document.getElementById(`${id}-toggle`)
  if (!(toggle instanceof HTMLButtonElement)) return false
  if (toggle.getAttribute('aria-expanded') === 'true') return false
  window.dispatchEvent(new CustomEvent(SECTION_OPEN_EVENT, { detail: id }))
  return true
}

/** Rola até o topo da seção respeitando o scroll-padding do documento. */
export function scrollToSection(id: string): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
}

/**
 * Insiste no alinhamento enquanto o layout cresce. Durante a transição
 * de expansão a página pode ainda não ter altura para rolar até o topo
 * da seção; assim que houver espaço, o scroll é disparado uma vez só.
 */
function alignSection(id: string): void {
  const element = document.getElementById(id)
  if (!element) return

  const padding =
    Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const deadline = performance.now() + ALIGN_TIMEOUT_MS

  const tick = () => {
    const top = element.getBoundingClientRect().top
    if (Math.abs(top - padding) <= 1) return

    const desired = window.scrollY + top - padding
    const maxY = document.documentElement.scrollHeight - window.innerHeight
    if (desired <= maxY + 1) {
      scrollToSection(id)
      return
    }
    if (performance.now() < deadline) window.requestAnimationFrame(tick)
  }

  window.requestAnimationFrame(tick)
}

/**
 * Expande a seção e garante que ela fique alinhada ao topo, mesmo que
 * a página só ganhe altura depois do fim da animação de expansão.
 */
export function revealSection(id: string): void {
  const expanded = openSection(id)
  window.requestAnimationFrame(() => scrollToSection(id))
  if (expanded) alignSection(id)
}

/** Expande a seção apontada pelo hash atual (links diretos e recarregamentos). */
export function revealSectionFromHash(): void {
  const id = window.location.hash.slice(1)
  if (id !== '') revealSection(id)
}
