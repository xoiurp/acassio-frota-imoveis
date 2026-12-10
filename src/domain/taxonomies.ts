import type { PropertyCategory } from '../types/category'
import type { Region } from '../types/region'

export const REGIONS: Region[] = [
  {
    id: 'region-jurere',
    slug: 'jurere',
    name: 'Jurerê Internacional',
    shortName: 'JURERÊ',
    description:
      'Jurerê Internacional, Sambaqui, Canasvieiras e as praias mais exclusivas do sul do Brasil.',
    href: '/regioes/jurere',
    city: 'Florianópolis',
    state: 'SC',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    stats: { minPrice: 'R$ 2M', avgM2: 'R$ 28.000/m²' },
    order: 1,
    active: true,
  },
  {
    id: 'region-balneario-camboriu',
    slug: 'balneario-camboriu',
    name: 'Balneário Camboriú',
    shortName: 'BALNEÁRIO',
    description:
      'O metro quadrado mais caro do Brasil. Arranha-céus recordistas, praias urbanas e um skyline que rivaliza com Dubai.',
    href: '/regioes/balneario-camboriu',
    city: 'Balneário Camboriú',
    state: 'SC',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    stats: { minPrice: 'R$ 1.5M', avgM2: 'R$ 35.000/m²' },
    order: 2,
    active: true,
  },
  {
    id: 'region-florianopolis',
    slug: 'florianopolis',
    name: 'Florianópolis',
    shortName: 'FLORIPA',
    description:
      'A ilha da magia. Capital catarinense que combina praias paradisíacas, natureza preservada e qualidade de vida incomparável.',
    href: '/regioes/florianopolis',
    city: 'Florianópolis',
    state: 'SC',
    image: 'https://images.unsplash.com/photo-1599946347371-68eb71b16afc?w=800&q=80',
    stats: { minPrice: 'R$ 500K', avgM2: 'R$ 15.000/m²' },
    order: 3,
    active: true,
  },
  {
    id: 'region-sambaqui',
    slug: 'sambaqui',
    name: 'Sambaqui',
    shortName: 'SAMBAQUI',
    description: 'Vila tranquila no norte da ilha, com vista para a baía norte e lifestyle reservado.',
    href: '/busca?regiao=sambaqui',
    city: 'Florianópolis',
    state: 'SC',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80',
    stats: { minPrice: 'R$ 1M', avgM2: 'R$ 18.000/m²' },
    order: 4,
    active: true,
  },
  {
    id: 'region-canasvieiras',
    slug: 'canasvieiras',
    name: 'Canasvieiras',
    shortName: 'CANAS',
    description: 'Região tradicional do norte da ilha com forte vocação residencial e turística.',
    href: '/busca?regiao=canasvieiras',
    city: 'Florianópolis',
    state: 'SC',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    stats: { minPrice: 'R$ 700K', avgM2: 'R$ 14.000/m²' },
    order: 5,
    active: true,
  },
  {
    id: 'region-campeche',
    slug: 'campeche',
    name: 'Campeche',
    shortName: 'CAMPECHE',
    description: 'Bairro do sul da ilha de Florianópolis, entre a praia do Campeche e a Lagoa do Peri.',
    href: '/busca?regiao=campeche',
    city: 'Florianópolis',
    state: 'SC',
    order: 6,
    active: true,
  },
  {
    id: 'region-santo-antonio-de-lisboa',
    slug: 'santo-antonio-de-lisboa',
    name: 'Santo Antônio de Lisboa',
    shortName: 'STO. ANTÔNIO',
    description: 'Bairro histórico do norte da ilha de Florianópolis, na Baía Norte.',
    href: '/busca?regiao=santo-antonio-de-lisboa',
    city: 'Florianópolis',
    state: 'SC',
    order: 7,
    active: true,
  },
]

export const PROPERTY_CATEGORIES: PropertyCategory[] = [
  { id: 'category-apartamento', slug: 'apartamento', name: 'Apartamento', order: 1, active: true },
  {
    id: 'category-apartamento-garden',
    slug: 'apartamento-garden',
    name: 'Apartamento Garden',
    order: 2,
    active: true,
  },
  { id: 'category-cobertura', slug: 'cobertura', name: 'Cobertura', order: 3, active: true },
  { id: 'category-casa', slug: 'casa', name: 'Casa', order: 4, active: true },
  {
    id: 'category-casa-em-condominio',
    slug: 'casa-em-condominio',
    name: 'Casa em Condomínio',
    order: 5,
    active: true,
  },
  { id: 'category-terreno', slug: 'terreno', name: 'Terreno', order: 6, active: true },
  { id: 'category-hotel', slug: 'hotel', name: 'Hotel', order: 7, active: true },
  { id: 'category-pousada', slug: 'pousada', name: 'Pousada', order: 8, active: true },
]

export const PROPERTY_STATUS = ['draft', 'published', 'hidden', 'sold', 'reserved', 'archived'] as const
export const DEVELOPMENT_STATUS = ['draft', 'published', 'hidden', 'launched', 'delivered', 'archived'] as const
export const OPPORTUNITY_STAGES = [
  'new',
  'contacted',
  'qualified',
  'visit_scheduled',
  'proposal',
  'negotiation',
  'won',
  'lost',
] as const
export const LEAD_SOURCES = ['website', 'whatsapp', 'instagram', 'referral', 'manual', 'other'] as const

export function getRegionBySlug(slug: string): Region | undefined {
  return REGIONS.find((region) => region.slug === slug)
}

export function getPropertyCategoryBySlug(slug: string): PropertyCategory | undefined {
  return PROPERTY_CATEGORIES.find((category) => category.slug === slug)
}
