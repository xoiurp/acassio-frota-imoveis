import type { MetadataRoute } from 'next'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { listPublicProperties } from '@/lib/repositories/properties.public'

const SITE_URL = 'https://www.frotaimoveis.net.br'

// Revalida o sitemap no máximo 1x por hora — lançamentos e imóveis novos
// entram sem precisar de novo deploy.
export const revalidate = 3600

function validDate(value: unknown): Date | undefined {
  if (typeof value === 'string' || value instanceof Date) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? undefined : date
  }
  if (value && typeof value === 'object') {
    const timestamp = value as { toDate?: () => Date; seconds?: number }
    if (typeof timestamp.toDate === 'function') return validDate(timestamp.toDate())
    if (typeof timestamp.seconds === 'number') return validDate(new Date(timestamp.seconds * 1000))
  }
  return undefined
}

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
  { url: `${SITE_URL}/busca`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${SITE_URL}/lancamentos`, changeFrequency: 'weekly', priority: 0.9 },
  { url: `${SITE_URL}/sobre`, changeFrequency: 'monthly', priority: 0.6 },
  { url: `${SITE_URL}/contato`, changeFrequency: 'monthly', priority: 0.6 },
  { url: `${SITE_URL}/regioes/florianopolis`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/jurere`, changeFrequency: 'weekly', priority: 0.7 },
  {
    url: `${SITE_URL}/regioes/balneario-camboriu`,
    changeFrequency: 'weekly',
    priority: 0.7,
  },
  { url: `${SITE_URL}/regioes/campeche`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/agronomica`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/trindade`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/centro`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/canasvieiras`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/kobrasol`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/sao-jose`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/regioes/porto-belo`, changeFrequency: 'weekly', priority: 0.7 },
  {
    url: `${SITE_URL}/guia/quanto-rende-studio-florianopolis-airbnb`,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const [developments, properties] = await Promise.all([
      listPublicDevelopments(),
      listPublicProperties(),
    ])
    return [
      ...STATIC_PAGES,
      ...developments.map((d) => ({
        url: `${SITE_URL}/lancamento/${d.slug}`,
        lastModified: validDate(d.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...properties.map((p) => ({
        url: `${SITE_URL}/imovel/${p.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ]
  } catch {
    // Se o Firestore estiver indisponível, o sitemap continua servindo
    // ao menos as páginas principais em vez de retornar erro.
    return STATIC_PAGES
  }
}
