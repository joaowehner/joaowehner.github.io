import SectionDisclosure from './SectionDisclosure'
import { profile } from '../data/profile'
import CopyButton from './CopyButton'
import './Contact.css'

export default function Contact() {
  return (
    <section className="section container section--collapsible" id="contato" aria-labelledby="contato-titulo">
      <div className="contact">
        <SectionDisclosure id="contato" command="contact --email" title="Vamos conversar">
          <p className="contact__text">
            Projeto, parceria ou uma ideia para automatizar? A caixa de entrada está aberta,
            respondo mais rápido por WhatsApp ou e-mail.
          </p>

          <div className="contact__actions">
            {profile.whatsappUrl && (
              <a
                className="contact__cta"
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            )}
            <a className="contact__secondary" href={`mailto:${profile.email}`}>
              enviar e-mail
            </a>
            <CopyButton value={profile.email} label={`copiar ${profile.email}`} />
          </div>
        </SectionDisclosure>
      </div>
    </section>
  )
}
