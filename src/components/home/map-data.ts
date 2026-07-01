import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'
import type { Development } from '@/types/development'

export type MapPin = {
  title: string
  loc: string
  x: number
  y: number
  badge: string
  image: string | null
  price: string
  priceShort: string
  specs: string
  href: string
  whatsappTitle: string
}

/** Pontos x/y (coords de design do mapa) por slug de região da ilha de Floripa. */
export const REGION_POINTS: Record<string, { x: number; y: number }> = {
  jurere: { x: 845, y: 295 },
  canasvieiras: { x: 1015, y: 225 },
  sambaqui: { x: 770, y: 460 },
  florianopolis: { x: 905, y: 565 },
}

// espalhamento determinístico para não sobrepor pins da mesma região.
// Ordem das colunas: centro (0), esquerda (-1), direita (+1) — primeiro pin cai
// exatamente sobre o ponto base da região.
const COL_ORDER = [1, 0, 2] // mapeia índice 0→col 1 (centro), 1→col 0, 2→col 2
function spread(base: { x: number; y: number }, i: number): { x: number; y: number } {
  const col = COL_ORDER[i % 3]
  const row = Math.floor(i / 3)
  return { x: base.x + (col - 1) * 46, y: base.y + row * 44 }
}

export function buildMapPins(
  properties: PublicProperty[],
  developments: Development[],
): MapPin[] {
  const pins: MapPin[] = []
  const perRegion = new Map<string, number>()

  const place = (regionId: string): { x: number; y: number } | null => {
    const base = REGION_POINTS[regionId]
    if (!base) return null
    const i = perRegion.get(regionId) ?? 0
    perRegion.set(regionId, i + 1)
    return spread(base, i)
  }

  for (const p of properties) {
    const pos = place(p.regionId)
    if (!pos) continue
    const price = p.priceVisible ? formatPrice(p.price) : 'Sob consulta'
    pins.push({
      title: p.title,
      loc: p.regionName || p.city,
      x: pos.x,
      y: pos.y,
      badge: p.featured ? 'ALTO PADRÃO' : p.categoryName.toUpperCase(),
      image: p.images[0] ?? null,
      price,
      priceShort: price,
      specs: [p.bedrooms ? `${p.bedrooms} dorm` : '', p.areaPrivate ? `${p.areaPrivate} m²` : '']
        .filter(Boolean)
        .join(' · '),
      href: `/imovel/${p.slug}`,
      whatsappTitle: p.title,
    })
  }

  for (const d of developments) {
    const pos = place(d.regionId)
    if (!pos) continue
    const price = d.priceFrom != null ? `a partir de ${formatPrice(d.priceFrom)}` : 'Sob consulta'
    const cover = d.images.find((img) => img.isCover) ?? d.images[0]
    pins.push({
      title: d.title,
      loc: [d.neighborhood, d.city].filter(Boolean).join(', '),
      x: pos.x,
      y: pos.y,
      badge: 'LANÇAMENTO',
      image: cover?.url ?? null,
      price,
      priceShort: price,
      specs: '',
      href: `/lancamento/${d.slug}`,
      whatsappTitle: d.title,
    })
  }

  return pins
}
