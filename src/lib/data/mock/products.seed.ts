import type { Product } from '../../../types/product'

export const PRODUCTS_SEED: Product[] = [
  {
    id: 'product-curadoria-luxo',
    slug: 'curadoria-imoveis-luxo',
    title: 'Curadoria de Imóveis de Luxo',
    description:
      'Serviço consultivo para encontrar imóveis alinhados ao perfil patrimonial, familiar e de lifestyle do cliente.',
    type: 'curation',
    status: 'published',
    ctaLabel: 'Solicitar curadoria',
    ctaUrl: '/contato',
    order: 1,
  },
  {
    id: 'product-off-market',
    slug: 'acesso-off-market',
    title: 'Acesso Off-market',
    description:
      'Seleção reservada de oportunidades que não entram no portfólio público por discrição comercial.',
    type: 'off-market',
    status: 'published',
    ctaLabel: 'Conversar com especialista',
    ctaUrl: '/contato',
    order: 2,
  },
  {
    id: 'product-investimento-bc',
    slug: 'investimento-balneario-camboriu',
    title: 'Investimento em Balneário Camboriú',
    description:
      'Análise de lançamentos e imóveis de alto padrão com tese de valorização no litoral catarinense.',
    type: 'investment',
    status: 'published',
    ctaLabel: 'Avaliar oportunidades',
    ctaUrl: '/regioes/balneario-camboriu',
    order: 3,
  },
]
