import { useEffect, useState, type ReactNode } from 'react'
import { SECTION_OPEN_EVENT } from './openSection'
import './SectionDisclosure.css'

interface SectionDisclosureProps {
  id: string
  command: string
  title: string
  children: ReactNode
}

export default function SectionDisclosure({ id, command, title, children }: SectionDisclosureProps) {
  const [expanded, setExpanded] = useState(false)
  const panelId = `${id}-conteudo`

  // Atalhos (nav, hero, terminal, hash) pedem a expansão por evento,
  // sem depender do estado do botão no DOM — evita corrida entre renders.
  useEffect(() => {
    const onOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) setExpanded(true)
    }
    window.addEventListener(SECTION_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(SECTION_OPEN_EVENT, onOpen)
  }, [id])

  return (
    <>
      <header className="section-head section-disclosure__head">
        <h2 id={`${id}-titulo`}>
          <button
            id={`${id}-toggle`}
            type="button"
            className="section-disclosure__toggle"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((value) => !value)}
          >
            <span className="section-disclosure__label">
              <span className="section-head__cmd" aria-hidden="true">{command}</span>
              <span>{title}</span>
            </span>
            <svg
              className="section-disclosure__chevron"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </h2>
      </header>
      <div
        id={panelId}
        className="section-disclosure__panel"
        data-expanded={expanded}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div className="section-disclosure__clip">
          <div className="section-disclosure__content">{children}</div>
        </div>
      </div>
    </>
  )
}
