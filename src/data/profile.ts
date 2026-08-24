// ─────────────────────────────────────────────────────────────
// Fonte de conteúdo do site. Os componentes e o terminal
// leem as informações deste arquivo.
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
  headline: 'Construo produtos SaaS, automações e integrações para operações comerciais.',
  subheadline:
    'Desenvolvedor full-stack e CEO da Wehner Technologies. Crio produtos SaaS, automações e integrações voltados para operações comerciais e mercado imobiliário, liderando a engenharia da Wehner.tech.',
  location: 'Campo Grande · MS, Brasil',
  company: {
    name: 'Wehner Technologies',
    url: 'https://wehner.tech/',
  },
  about: [
    'Sou desenvolvedor full-stack e CEO da Wehner Technologies. Trabalho na criação de produtos SaaS, automações e integrações para operações comerciais, com foco prático no mercado imobiliário. Participar do produto e da engenharia muda as prioridades: cada linha de código precisa resolver um gargalo real da operação.',
    'Meu foco principal é a Wehner.tech, plataforma CRM SaaS multi-tenant que desenvolvo e mantenho em produção. Também construo integrações de leads, fluxos de atendimento com IA e aplicações web usadas no dia a dia de empresas clientes.',
    'Este site foi feito do zero com React e TypeScript, sem templates, com código aberto no GitHub para quem quiser ver como foi estruturado.',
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
        'CRM SaaS multi-tenant para gestão de contatos, distribuição de leads com posse temporária, funis de vendas, WhatsApp oficial, caixa de entrada compartilhada e automações.',
      role: 'Produto, arquitetura e desenvolvimento full-stack',
      tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase'],
      status: 'em produção',
      url: 'https://wehner.tech/',
      urlLabel: 'wehner.tech',
    },
    {
      id: 'tsw-plataforma',
      path: '~/projects/tsw-plataforma',
      name: 'TSW: Site institucional',
      tagline: 'Presença digital para consultoria imobiliária e de crédito',
      description:
        'Site institucional desenvolvido para a cliente TSW Soluções Inteligentes, com apresentação de serviços, curadoria de negócios e formulários conectados à captação de leads.',
      role: 'Desenvolvimento frontend e deploy',
      tech: ['HTML', 'CSS', 'JavaScript', 'Hostinger'],
      status: 'em produção',
      url: 'https://tswsolucoesinteligentes.com.br',
      urlLabel: 'tswsolucoesinteligentes.com.br',
    },
    {
      id: 'tsw-leads',
      path: '~/projects/tsw-leads-bridge',
      name: 'TSW Leads API Bridge',
      tagline: 'Centralização e roteamento de leads para atendimento',
      description:
        'API em Node.js com painel administrativo criada para a cliente TSW. Recebe leads de campanhas e formulários, grava no banco de dados e entrega direto ao time comercial.',
      role: 'Arquitetura de backend e implementação',
      tech: ['Node.js', 'JavaScript', 'PostgreSQL', 'APIs REST'],
      status: 'privado',
      footerNote: 'código privado, detalhes sob conversa',
    },
    {
      id: 'joaowehner-site',
      path: '~/projects/joaowehner-site',
      name: 'Este site',
      tagline: 'Portfólio interativo em estética de terminal',
      description:
        'Interface em React 19 e TypeScript com tema terminal, tokens de CSS próprios, comandos interativos testados e pipeline de deploy no GitHub Pages.',
      role: 'Design de interface e desenvolvimento',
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
      note: 'tecnologias em produção',
      items: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Supabase'],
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
