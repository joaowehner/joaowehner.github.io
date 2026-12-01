import { profile } from '../data/profile'
import Terminal from './Terminal'
import './About.css'

export default function About() {
  return (
    <section className="section container" id="sobre" aria-labelledby="sobre-titulo">
      <header className="section-head">
        <p className="section-head__cmd">cat about.md</p>
        <h2 id="sobre-titulo">Sobre</h2>
      </header>

      <div className="about">
        <div className="about__text">
          {profile.about.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <Terminal />
      </div>
    </section>
  )
}
