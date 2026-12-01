import { useEffect, useState } from 'react'
import Intro from './components/Intro'
import { readIntroGate } from './components/introGate'
import { revealSectionFromHash } from './components/openSection'
import CursorTrail from './components/CursorTrail'
import Atmosphere from './components/Atmosphere'
import TopBar from './components/TopBar'
import Hero from './components/Hero'
import Badge from './components/badge/Badge'
import About from './components/About'
import Projects from './components/Projects'
import Stack from './components/Stack'
import LinksHub from './components/LinksHub'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './styles/portfolio.css'

// 'none': sem intro (retorno na mesma sessão).
// 'active': intro cobrindo a página; hero aguarda invisível.
// 'done': cortina subiu; hero entra em stagger ao encontro dela.
type IntroState = 'none' | 'active' | 'done'

export default function App() {
  const [intro, setIntro] = useState<IntroState>(() => (readIntroGate() ? 'active' : 'none'))

  // Links diretos (#projetos etc.) abrem a seção de destino, inclusive
  // quando a navegação acontece com o conteúdo já montado.
  useEffect(() => {
    if (intro === 'active') return
    revealSectionFromHash()
    window.addEventListener('hashchange', revealSectionFromHash)
    return () => window.removeEventListener('hashchange', revealSectionFromHash)
  }, [intro])

  const appClass =
    intro === 'active' ? 'app--intro-active' : intro === 'done' ? 'app--intro-done' : ''

  return (
    <div className={appClass}>
      {intro === 'active' && <Intro onDone={() => setIntro('done')} />}
      <CursorTrail />
      <div className="portfolio">
        <Atmosphere active={intro !== 'active'} />
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <TopBar />
        <main id="conteudo" tabIndex={-1} inert={intro === 'active' ? true : undefined}>
          <Hero badge={<Badge active={intro !== 'active'} animateEntry={intro === 'done'} />} />
          <p className="container section-disclosure-hint">
            Clique nos títulos para expandir ou recolher as seções.
          </p>
          <About />
          <Projects />
          <Stack />
          <LinksHub />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}
