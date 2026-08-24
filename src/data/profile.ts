// ─────────────────────────────────────────────────────────────
// Fonte única de conteúdo do site. Edite aqui — os componentes
// e o terminal leem tudo deste arquivo.
// ─────────────────────────────────────────────────────────────

export interface SocialLink {
  id: string
  label: string
  handle: string
  url: string
  /** Ação exibida na central de links */
  action: 'abrir' | 'copiar'
}

export type ProjectStatus = 'em produção' | 'em evolução' | 'privado'

export interface Project {
  id: string
  /** Caminho fictício exibido no card, ex.: ~/projects/tsw-plataforma */
  path: string
  name: string
  tagline: string
  description: string
  role: string
  tech: string[]
  status: ProjectStatus
  url?: string
  urlLabel?: string
  /** Texto do rodapé do card quando não há URL */
  footerNote?: string
}

export interface StackGroup {
  id: string
  title: string
  note: string
  items: string[]
}

export interface Profile {
  brand: string
  fullName: string
  displayName: string
  role: string
  headline: string
  subheadline: string
  location: string
  company: { name: string; url?: string }
  about: string[]
  email: string
  /** Link wa.me completo; omita para esconder o CTA de WhatsApp */
  whatsappUrl?: string
  social: SocialLink[]
  projects: Project[]
  stack: StackGroup[]
  siteUrl: string
  sourceUrl?: string
}

export const profile: Profile = {
  brand: 'joaowehner',
  fullName: 'João Guilherme Wehner Ricartes',
  displayName: 'João Guilherme',
  role: 'Desenvolvedor Full-Stack e CEO',
  headline: 'Construo produtos SaaS, automações e soluções para operações comerciais.',
  subheadline:
    'Desenvolvedor Full-Stack e CEO da Wehner Technologies. Desenvolvo produtos SaaS, integrações, automações e soluções digitais para operações comerciais, com forte aplicação no mercado imobiliário. Atualmente lidero o desenvolvimento da Wehner.tech.',
  location: 'Campo Grande · MS, Brasil',
  company: {
    name: 'Wehner Technologies',
    url: 'https://wehner.tech/',
  },
  about: [
    'Sou desenvolvedor full-stack e CEO da Wehner Technologies. Construo produtos SaaS, automações e soluções digitais para operações comerciais, com forte especialização no mercado imobiliário. Atuar entre produto, arquitetura e negócio muda o jeito de programar: cada decisão técnica precisa resolver um gargalo operacional real.',
    'Hoje lidero a evolução da Wehner.tech — uma plataforma CRM SaaS multi-tenant — além de arquitetar integrações de captação de leads, automações de atendimento e soluções em produção mantidas de ponta a ponta por mim, do layout ao deploy.',
    'Este site é parte desse ecossistema: construído do zero com React e TypeScript, sem template e com o código aberto no GitHub.',
  ],
  email: 'joaowehner@gmail.com',
  whatsappUrl: 'https://wa.me/5567998575834',
  social: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'joaowehner',
      url: 'https://github.com/joaowehner',
      action: 'abrir',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/joaowehner',
      url: 'https://www.linkedin.com/in/joaowehner',
      action: 'abrir',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@joaowehner',
      url: 'https://www.instagram.com/joaowehner',
      action: 'abrir',
    },
    {
      id: 'wehner-tech',
      label: 'Wehner.tech',
      handle: 'wehner.tech',
      url: 'https://wehner.tech/',
      action: 'abrir',
    },
    {
      id: 'email',
      label: 'E-mail',
      handle: 'joaowehner@gmail.com',
      url: 'mailto:joaowehner@gmail.com',
      action: 'copiar',
    },
  ],
  projects: [
    {
      id: 'wehner-tech',
      path: '~/projects/wehner-tech',
      name: 'WEHNER.tech',
      tagline: 'Plataforma CRM SaaS multi-tenant para operações comerciais',
      description:
        'CRM SaaS multi-tenant com gestão de contatos e leads, distribuição com posse temporária, pipelines de vendas, WhatsApp oficial, Inbox compartilhada, campanhas e automações.',
      role: 'Produto, arquitetura e desenvolvimento full-stack',
      tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase'],
      status: 'em produção',
      url: 'https://wehner.tech/',
      urlLabel: 'wehner.tech',
    },
    {
      id: 'tsw-plataforma',
      path: '~/projects/tsw-plataforma',
      name: 'TSW — Site institucional',
      tagline: 'Presença digital desenvolvida para a TSW Soluções Inteligentes',
      description:
        'Presença digital desenvolvida para a TSW Soluções Inteligentes, cliente da Wehner Technologies: serviços, metodologia e captação de clientes para consultoria de negócios imobiliários e crédito.',
      role: 'Desenvolvimento completo, do layout ao deploy',
      tech: ['HTML', 'CSS', 'JavaScript', 'Hostinger'],
      status: 'em produção',
      url: 'https://tswsolucoesinteligentes.com.br',
      urlLabel: 'tswsolucoesinteligentes.com.br',
    },
    {
      id: 'tsw-leads',
      path: '~/projects/tsw-leads-bridge',
      name: 'TSW Leads API Bridge',
      tagline: 'Captação e entrega de leads para a operação da cliente TSW',
      description:
        'Integração desenvolvida para a operação da cliente TSW que centraliza leads do site, de formulários e de campanhas e os entrega direto ao fluxo comercial, com dashboard administrativo.',
      role: 'Arquitetura e implementação',
      tech: ['Node.js', 'JavaScript', 'PostgreSQL', 'APIs REST'],
      status: 'privado',
      footerNote: 'código privado, detalhes sob conversa',
    },
    {
      id: 'joaowehner-site',
      path: '~/projects/joaowehner-site',
      name: 'Este site',
      tagline: 'Portfólio-terminal construído do zero, sem template',
      description:
        'Página única em React 19 + TypeScript strict, CSS autoral com design tokens e terminal interativo testado. Lighthouse 99·100·100·100 e deploy contínuo no GitHub Pages.',
      role: 'Design e desenvolvimento completos',
      tech: ['React', 'TypeScript', 'Vite', 'GitHub Actions'],
      status: 'em produção',
      url: 'https://github.com/joaowehner/joaowehner.github.io',
      urlLabel: 'código no GitHub',
    },
  ],
  stack: [
    {
      id: 'principal',
      title: 'principal',
      note: 'uso diário',
      items: ['HTML & CSS', 'JavaScript', 'APIs REST', 'Git & GitHub', 'PostgreSQL', 'Cloud & Deploy', 'Hospedagem & Infra'],
    },
    {
      id: 'pratica',
      title: 'experiência prática',
      note: 'ferramentas do trabalho real',
      items: ['TypeScript', 'React', 'Next.js', 'Node.js'],
    },
    {
      id: 'explorando',
      title: 'explorando',
      note: 'estudo ativo e aplicação gradual',
      items: ['IA aplicada a negócios', 'Automação de atendimento', 'Python'],
    },
  ],
  siteUrl: 'https://joaowehner.github.io/',
  sourceUrl: 'https://github.com/joaowehner/joaowehner.github.io',
}
