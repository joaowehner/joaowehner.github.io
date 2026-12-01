import SectionDisclosure from './SectionDisclosure'
import { profile } from '../data/profile'
import Terminal from './Terminal'
import './About.css'

export default function About() {
  return (
    <section className="section container section--collapsible" id="sobre" aria-labelledby="sobre-titulo">
      <SectionDisclosure id="sobre" command="cat about.md" title="Sobre">
        <div className="about">
          <div className="about__text">
            {profile.about.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <Terminal />
        </div>
      </SectionDisclosure>
    </section>
  )
}
