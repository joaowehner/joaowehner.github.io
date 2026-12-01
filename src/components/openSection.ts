/** Atalhos explícitos também podem revelar a seção de destino, sem fechá-la. */
export function openSection(id: string): void {
  const toggle = document.getElementById(`${id}-toggle`)
  if (toggle instanceof HTMLButtonElement && toggle.getAttribute('aria-expanded') === 'false') {
    toggle.click()
  }
}
