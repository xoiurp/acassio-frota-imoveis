import { formatPrice } from '@/lib/formatters'
import { formatLocation } from '@/lib/public-format'
import { createdAtMs } from '@/lib/sort-by-recent'
import type { PublicProperty } from '@/types/property'
import type { Development } from '@/types/development'

/**
 * Item unificado da listagem (/busca) — imóveis e empreendimentos no mesmo grid,
 * com abas Todos/Imóveis/Lançamentos. Traduz o design "Listagem.dc.html".
 */
export type ListingCat = 'imovel' | 'empreendimento'

export type ListingItem = {
  id: string
  cat: ListingCat
  href: string
  image: string | null
  badge: string
  badgeAccent: boolean
  loc: string
  title: string
  prefix: string
  price: string
  beds: string
  baths: string
  area: string
  // campos para filtro/ordenação
  categoryId: string | null
  regionId: string
  bedroomsValue: number
  priceValue: number
  areaValue: number
  /** ms desde epoch do createdAt — null quando sem data (vai pro fim). */
  createdAtMs: number | null
}

function range(from?: number, to?: number, suffix = ''): string {
  if (from && to && from !== to) return `${from}–${to}${suffix}`
  if (from) return `${from}${suffix}`
  if (to) return `${to}${suffix}`
  return ''
}

export function mapProperty(p: PublicProperty): ListingItem {
  return {
    id: `imovel-${p.id}`,
    cat: 'imovel',
    href: `/imovel/${p.slug}`,
    image: p.images[0] ?? null,
    badge: p.categoryName,
    badgeAccent: false,
    loc: p.publicLocation,
    title: p.title,
    prefix: '',
    price: p.priceVisible ? formatPrice(p.price) : 'Sob consulta',
    beds: p.bedrooms > 0 ? String(p.bedrooms) : '',
    baths: p.bathrooms > 0 ? String(p.bathrooms) : '',
    area: p.areaPrivate > 0 ? `${p.areaPrivate} m²` : '',
    categoryId: p.categoryId,
    regionId: p.regionId,
    bedroomsValue: p.bedrooms,
    priceValue: p.price,
    areaValue: p.areaTotal ?? p.areaPrivate,
    createdAtMs: createdAtMs(p.createdAt),
  }
}

export function mapDevelopment(d: Development, regionName: Map<string, string>): ListingItem {
  const cover = d.images.find((i) => i.isCover) ?? d.images[0]
  const regionLabel = regionName.get(d.regionId)
  const loc = formatLocation([d.neighborhood, d.city, regionLabel])
  return {
    id: `emp-${d.id}`,
    cat: 'empreendimento',
    href: `/lancamento/${d.slug}`,
    image: cover?.url ?? null,
    badge: 'Lançamento',
    badgeAccent: true,
    loc,
    title: d.title,
    prefix: 'a partir de ',
    price: d.priceFrom != null ? formatPrice(d.priceFrom) : 'Sob consulta',
    beds: range(d.bedroomsFrom, d.bedroomsTo),
    baths: '',
    area: range(d.areaFrom, d.areaTo, ' m²'),
    categoryId: null,
    regionId: d.regionId,
    bedroomsValue: d.bedroomsTo ?? d.bedroomsFrom ?? 0,
    priceValue: d.priceFrom ?? 0,
    areaValue: d.areaTo ?? d.areaFrom ?? 0,
    createdAtMs: createdAtMs(d.createdAt),
  }
}

export const PRICE_RANGES = [
  { value: '', label: 'Qualquer' },
  { value: '0-500000', label: 'Até R$ 500 mil' },
  { value: '500000-1000000', label: 'R$ 500 mil – 1 mi' },
  { value: '1000000-3000000', label: 'R$ 1 mi – 3 mi' },
  { value: '3000000-5000000', label: 'R$ 3 mi – 5 mi' },
  { value: '5000000-', label: 'Acima de R$ 5 mi' },
] as const

export type ListingTab = 'todos' | ListingCat

/**
 * Intercala imóveis + lançamentos por createdAt decrescente (mais recente
 * primeiro) — é a ordem padrão da aba "Todos" da /busca. Sem createdAt vai
 * pro fim. Não muta a lista original.
 */
export function sortListingByRecent(items: ListingItem[]): ListingItem[] {
  return [...items].sort((a, b) => {
    if (a.createdAtMs === null && b.createdAtMs === null) return 0
    if (a.createdAtMs === null) return 1
    if (b.createdAtMs === null) return -1
    return b.createdAtMs - a.createdAtMs
  })
}

export type ListingQuery = {
  tab: ListingTab
  tipo: string | null
  regiao: string | null
  quartos: string | null
  preco: string | null
  ordem: string | null
}

export function applyListingFilters(items: ListingItem[], q: ListingQuery): ListingItem[] {
  let out = items
  if (q.tab !== 'todos') out = out.filter((i) => i.cat === q.tab)
  if (q.tipo) out = out.filter((i) => i.categoryId === q.tipo)
  if (q.regiao) out = out.filter((i) => i.regionId === q.regiao)
  if (q.quartos) {
    const min = parseInt(q.quartos, 10)
    out = out.filter((i) => i.bedroomsValue >= min)
  }
  if (q.preco) {
    const [a, b] = q.preco.split('-')
    const min = a ? Number(a) : 0
    const max = b ? Number(b) : Infinity
    out = out.filter((i) => i.priceValue >= min && i.priceValue <= max)
  }
  switch (q.ordem) {
    case 'preco_asc':
      out = [...out].sort((x, y) => x.priceValue - y.priceValue)
      break
    case 'preco_desc':
      out = [...out].sort((x, y) => y.priceValue - x.priceValue)
      break
    case 'area_desc':
      out = [...out].sort((x, y) => y.areaValue - x.areaValue)
      break
  }
  return out
}
