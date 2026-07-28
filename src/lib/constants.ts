export const ACASSIO = {
  name: 'Frota Imóveis',
  phone: '(48) 98836-7473',
  whatsapp: '5548988367473',
  email: 'contato@acassiofrota.com.br',
  instagram: '@acassiofrota',
  instagramUrl: 'https://instagram.com/acassiofrota',
  creci: 'CRECI-SC 62293-F',
  location: 'Florianópolis · Santa Catarina',
  whatsappUrl: (msg: string) =>
    `https://wa.me/5548988367473?text=${encodeURIComponent(msg)}`,
} as const

/** Cor única dos pins de mapa (home, detalhe do imóvel e picker do admin). */
export const MAP_PIN_COLOR = '#E23744'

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

