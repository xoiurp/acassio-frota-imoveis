export const SMOLKA_DATA = {
  brand: {
    name: 'Smolka Imóveis',
    slogan: '4× eleita melhor imobiliária de Florianópolis',
    creci: 'CRECI 7090 J',
    founded: 2010,
    awards: 4,
  },
  matriz: {
    name: 'Smolka Matriz',
    address: 'Avenida Prefeito Osmar Cunha, 505, Centro',
    city: 'Florianópolis - SC',
    cep: '88015-100',
    phone: '(48) 3307-9001',
    email: 'contato@smolkaimoveis.com.br',
  },
  jurere: {
    name: 'Smolka Jurerê',
    address: 'Rua dos Polvos, 92, Jurerê',
    city: 'Florianópolis - SC',
    cep: '88053-565',
    phone: '(48) 3500-0244',
    email: 'contatojurere@smolkaimoveis.com.br',
  },
  whatsapp: {
    number: '5548999409000',
    display: '(48) 99940-9000',
    default: 'Olá! Tenho interesse em imóveis da Smolka. Podemos conversar?',
    url: (msg: string) =>
      `https://wa.me/5548999409000?text=${encodeURIComponent(msg)}`,
  },
  social: {
    instagram: 'https://instagram.com/smolkaimoveis',
    youtube: '',
    linkedin: '',
  },
} as const

export const ACASSIO = {
  name: 'Acássio Frota',
  // TODO: confirmar telefone real do Acássio (placeholder herdado da Smolka)
  phone: '(48) 99940-9000',
  whatsapp: '5548999409000',
  email: 'contato@acassiofrota.com.br',
  instagram: '@acassiofrota',
  instagramUrl: 'https://instagram.com/acassiofrota',
  creci: 'CRECI-SC 62293-F',
  location: 'Florianópolis · Santa Catarina',
  whatsappUrl: (msg: string) =>
    `https://wa.me/5548999409000?text=${encodeURIComponent(msg)}`,
} as const

export const NAV_LINKS = [
  { label: 'Imóveis', href: '/busca' },
  { label: 'Lançamentos', href: '/lancamentos' },
  {
    label: 'Regiões',
    href: '#regioes',
    submenu: [
      { label: 'Jurerê Internacional', href: '/regioes/jurere' },
      { label: 'Balneário Camboriú', href: '/regioes/balneario-camboriu' },
      { label: 'Florianópolis', href: '/regioes/florianopolis' },
    ],
  },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
] as const

export const REGIONS = [
  {
    name: 'Florianópolis',
    shortName: 'FLORIPA',
    description:
      'A ilha da magia. Capital catarinense que combina praias paradisíacas, natureza preservada e qualidade de vida incomparável.',
    href: '/regioes/florianopolis',
    image:
      'https://images.unsplash.com/photo-1599946347371-68eb71b16afc?w=800&q=80',
    stats: { minPrice: 'R$ 500K', avgM2: 'R$ 15.000/m²' },
  },
  {
    name: 'Balneário Camboriú',
    shortName: 'BALNEÁRIO',
    description:
      'O metro quadrado mais caro do Brasil. Arranha-céus recordistas, praias urbanas e um skyline que rivaliza com Dubai.',
    href: '/regioes/balneario-camboriu',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    stats: { minPrice: 'R$ 1.5M', avgM2: 'R$ 35.000/m²' },
  },
  {
    name: 'Litoral de Santa Catarina',
    shortName: 'LITORAL SC',
    description:
      'Jurerê Internacional, Sambaqui, Canasvieiras e as praias mais exclusivas do sul do Brasil.',
    href: '/regioes/jurere',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    stats: { minPrice: 'R$ 2M', avgM2: 'R$ 28.000/m²' },
  },
] as const

export const TESTIMONIALS = [
  {
    name: 'Marcos & Carolina Ventura',
    role: 'Proprietários em Jurerê Internacional',
    text: 'Encontrar o Endrie foi encontrar alguém que entende que comprar em Jurerê não é uma transação — é uma decisão de vida. A Smolka cuidou de cada detalhe com a discrição e a excelência que esperávamos.',
  },
  {
    name: 'Dr. Ricardo Fontana',
    role: 'Investidor em Balneário Camboriú',
    text: 'Depois de trabalhar com imobiliárias em São Paulo e Miami, posso dizer: a Smolka opera no mesmo nível. Profissionalismo impecável e um conhecimento do mercado catarinense que ninguém mais tem.',
  },
  {
    name: 'Família Pellegrini',
    role: 'Residentes em Sambaqui',
    text: 'A Smolka não nos vendeu uma casa. Nos apresentou um estilo de vida. Três anos depois, Sambaqui é exatamente o que precisávamos. Gratidão eterna ao Endrie e sua equipe.',
  },
  {
    name: 'Luciana & André Bastos',
    role: 'Proprietários em Jurerê',
    text: 'Quatro vezes melhor imobiliária de Florianópolis não é título à toa. A atenção ao cliente, o follow-up, o carinho com cada etapa — isso não se compra, se constrói com anos de dedicação.',
  },
] as const

export const AWARDS = [
  { year: '2024', title: 'Melhor Imobiliária de Florianópolis' },
  { year: '2023', title: 'Melhor Imobiliária de Florianópolis' },
  { year: '2022', title: 'Melhor Imobiliária de Florianópolis' },
  { year: '2021', title: 'Melhor Imobiliária de Florianópolis' },
] as const

export const FOUNDER = {
  label: '/ O Fundador',
  headline:
    'Florianópolis não é apenas onde trabalho. É onde escolho viver.',
  body: 'Há 14 anos acompanho famílias encontrando o lugar certo nesta ilha. Aprendi que imóvel de luxo não se vende: se apresenta, se cuida, se entrega com responsabilidade. Cada chave que entrego carrega a reputação de quem a Smolka se tornou.',
  signature: 'Endrie Smolka',
  role: 'Fundador & CEO — Smolka Imóveis',
  stats: [
    { value: '14', label: 'anos de mercado' },
    { value: '4×', label: 'melhor de Floripa' },
    { value: '350+', label: 'imóveis entregues' },
  ],
} as const
