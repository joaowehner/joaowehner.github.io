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
  role: 'Desenvolvedor de Software Full-Stack',
  headline: 'Desenvolvo aplicações web, SaaS, APIs, automações e software para jogos.',
  subheadline:
    'Desenvolvedor de software full-stack na Wehner Technologies. Crio aplicações web e produtos SaaS, desenvolvo APIs e integrações, automatizo processos e também trabalho com software para jogos em C++.',
  location: 'Campo Grande · MS, Brasil',
  company: {
    name: 'Wehner Technologies',
    url: 'https://wehner.tech/',
  },
  about: [
    'Sou desenvolvedor de software full-stack e trabalho da concepção à entrega de aplicações web, produtos SaaS, APIs e integrações. Também crio automações para conectar serviços e reduzir tarefas manuais, sempre partindo das necessidades reais de cada produto.',
    'Minha atuação reúne frontend, backend e dados: construo interfaces e serviços, modelo fluxos de informação e integro sistemas. Uso React, TypeScript, Node.js, PostgreSQL e Supabase conforme a necessidade de cada projeto.',
    'Na WEHNER.tech, desenvolvo software e tecnologia para diferentes jogos, incluindo Counter-Strike, com C++. Também criei este portfólio em React e TypeScript, do zero, e mantenho seu código aberto no GitHub.',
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
      tagline: 'Software em C++ e tecnologia para jogos',
      description:
        'Desenvolvimento de software em C++ para diferentes jogos, incluindo Counter-Strike.',
      role: 'Desenvolvimento de software para jogos',
      tech: ['C++'],
      status: 'em evolução',
      url: 'https://wehner.tech/',
      urlLabel: 'wehner.tech',
    },
    {
      id: 'tsw-crm',
      path: '~/projects/tsw-crm',
      name: 'TSW CRM',
      tagline: 'CRM para gestão do processo comercial',
      description:
        'Sistema para gestão de contatos, leads, oportunidades e funil de vendas, com distribuição de leads para o time comercial.',
      role: 'Desenvolvimento full-stack',
      tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Supabase'],
      status: 'em produção',
    },
    {
      id: 'tsw-plataforma',
      path: '~/projects/tsw-plataforma',
      name: 'TSW: Site institucional',
      tagline: 'Site institucional com captação integrada de leads',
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
  ],
  stack: [
    {
      id: 'web',
      title: 'web e SaaS',
      note: 'desenvolvimento full-stack',
      items: ['HTML & CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Supabase'],
    },
    {
      id: 'integracoes',
      title: 'APIs e integrações',
      note: 'automações e infraestrutura',
      items: ['APIs REST', 'Automação', 'Git & GitHub', 'Cloud & Deploy', 'Hospedagem & Infra', 'IA aplicada a negócios', 'Python'],
    },
    {
      id: 'jogos',
      title: 'software para jogos',
      note: 'desenvolvimento com C++',
      items: ['C++', 'Software para jogos', 'Counter-Strike'],
    },
  ],
  siteUrl: 'https://joaowehner.github.io/',
  sourceUrl: 'https://github.com/joaowehner/joaowehner.github.io',
}
