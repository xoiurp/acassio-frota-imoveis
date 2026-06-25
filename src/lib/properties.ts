import type { Property } from '@/types/property'

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    slug: 'casa-jurere-internacional-4-suites',
    title: 'Casa em Jurerê Internacional — 4 suítes, mobiliada',
    description:
      'Casa residencial à venda em Jurerê Internacional, área construída 436m², área do terreno 612m². 4 dormitórios sendo 4 suítes, mobiliada e equipada. Piscina aquecida, churrasqueira gourmet e jardim tropical.',
    price: 5500000,
    category: 'Casa',
    location: 'Jurerê Internacional, Florianópolis - SC',
    region: 'jurere',
    bedrooms: 4,
    bathrooms: 5,
    areaPrivate: 436,
    areaTotal: 612,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    ],
    featured: true,
    code: '3747',
    whatsappMsg:
      'Olá! Tenho interesse na casa em Jurerê Internacional (código 3747). Podemos conversar?',
  },
  {
    id: '2',
    slug: 'cobertura-bc-frente-mar-3-suites',
    title: 'Cobertura Frente Mar — 3 suítes com vista panorâmica',
    description:
      'Cobertura duplex com vista 360° para o mar em Balneário Camboriú. 3 suítes, piscina privativa no rooftop, 4 vagas de garagem. Acabamento europeu.',
    price: 7500000,
    category: 'Cobertura',
    location: 'Barra Sul, Balneário Camboriú - SC',
    region: 'balneario-camboriu',
    bedrooms: 3,
    bathrooms: 4,
    areaPrivate: 320,
    areaTotal: 420,
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80',
    ],
    featured: true,
    code: '4521',
    whatsappMsg:
      'Olá! Tenho interesse na cobertura em Balneário Camboriú (código 4521). Podemos conversar?',
  },
  {
    id: '3',
    slug: 'apartamento-garden-jurere-2-suites',
    title: 'Apartamento Garden — 2 suítes com jardim privativo',
    description:
      'Apartamento Garden em condomínio fechado em Jurerê Internacional. 2 suítes, jardim privativo de 80m², churrasqueira e acesso direto à praia.',
    price: 2800000,
    category: 'Apartamento Garden',
    location: 'Jurerê Internacional, Florianópolis - SC',
    region: 'jurere',
    bedrooms: 2,
    bathrooms: 3,
    areaPrivate: 156,
    areaTotal: 236,
    images: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
      'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18f6b0a06?w=800&q=80',
    ],
    featured: true,
    code: '5102',
    whatsappMsg:
      'Olá! Tenho interesse no apartamento garden em Jurerê (código 5102). Podemos conversar?',
  },
  {
    id: '4',
    slug: 'apartamento-bc-centro-4-suites',
    title: 'Apartamento Alto Padrão — 4 suítes no centro de BC',
    description:
      'Apartamento de 280m² no coração de Balneário Camboriú. 4 suítes, sala ampla com 2 ambientes, varanda gourmet com vista mar. Condomínio com infraestrutura completa.',
    price: 4200000,
    category: 'Apartamento',
    location: 'Centro, Balneário Camboriú - SC',
    region: 'balneario-camboriu',
    bedrooms: 4,
    bathrooms: 5,
    areaPrivate: 280,
    images: [
      'https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=800&q=80',
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80',
      'https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=800&q=80',
    ],
    featured: false,
    code: '6233',
    whatsappMsg:
      'Olá! Tenho interesse no apartamento em BC (código 6233). Podemos conversar?',
  },
  {
    id: '5',
    slug: 'casa-condominio-jurere-5-suites',
    title: 'Casa em Condomínio — 5 suítes, terreno de 800m²',
    description:
      'Residência em condomínio fechado com segurança 24h em Jurerê Internacional. 5 suítes, cinema, adega climatizada, piscina com raia de 15m. Projeto arquitetônico assinado.',
    price: 6900000,
    category: 'Casa em Condomínio',
    location: 'Jurerê Internacional, Florianópolis - SC',
    region: 'jurere',
    bedrooms: 5,
    bathrooms: 6,
    areaPrivate: 520,
    areaTotal: 800,
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
    ],
    featured: true,
    code: '7558',
    whatsappMsg:
      'Olá! Tenho interesse na casa em condomínio em Jurerê (código 7558). Podemos conversar?',
  },
  {
    id: '6',
    slug: 'cobertura-jurere-open-3-suites',
    title: 'Cobertura Jurerê Open — 3 suítes, vista mar e lagoa',
    description:
      'Cobertura no Jurerê Open com vista dupla: mar e lagoa. 3 suítes, terraço de 120m² com jacuzzi e deck molhado. Ponto nobre de Jurerê Internacional.',
    price: 4800000,
    category: 'Cobertura',
    location: 'Jurerê Internacional, Florianópolis - SC',
    region: 'jurere',
    bedrooms: 3,
    bathrooms: 4,
    areaPrivate: 240,
    areaTotal: 360,
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
    ],
    featured: false,
    code: '8901',
    whatsappMsg:
      'Olá! Tenho interesse na cobertura em Jurerê Open (código 8901). Podemos conversar?',
  },
  {
    id: '7',
    slug: 'terreno-jurere-frente-mar',
    title: 'Terreno Frente Mar — 1.200m² em Jurerê Internacional',
    description:
      'Terreno plano com frente para o mar em Jurerê Internacional. 1.200m², pronto para construir. Documentação completa. Oportunidade rara.',
    price: 3200000,
    category: 'Terreno',
    location: 'Jurerê Internacional, Florianópolis - SC',
    region: 'jurere',
    bedrooms: 0,
    bathrooms: 0,
    areaPrivate: 1200,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80',
    ],
    featured: false,
    code: '9012',
    whatsappMsg:
      'Olá! Tenho interesse no terreno em Jurerê (código 9012). Podemos conversar?',
  },
  {
    id: '8',
    slug: 'apartamento-sambaqui-2-suites',
    title: 'Apartamento em Sambaqui — 2 suítes, vista baía norte',
    description:
      'Apartamento com vista permanente para a baía norte em Sambaqui. 2 suítes, varanda com churrasqueira, a 50m do mar. Tranquilidade de vila com infraestrutura completa.',
    price: 1450000,
    category: 'Apartamento',
    location: 'Sambaqui, Florianópolis - SC',
    region: 'florianopolis',
    bedrooms: 2,
    bathrooms: 2,
    areaPrivate: 98,
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80',
      'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800&q=80',
    ],
    featured: false,
    code: '3456',
    whatsappMsg:
      'Olá! Tenho interesse no apartamento em Sambaqui (código 3456). Podemos conversar?',
  },
]

export function getPropertyBySlug(slug: string): Property | undefined {
  return MOCK_PROPERTIES.find((p) => p.slug === slug)
}

export function getFeaturedProperties(): Property[] {
  return MOCK_PROPERTIES.filter((p) => p.featured)
}

export function getPropertiesByRegion(region: string): Property[] {
  return MOCK_PROPERTIES.filter((p) => p.region === region)
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}
