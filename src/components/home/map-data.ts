import { formatPrice } from '@/lib/formatters'
import { formatLocation } from '@/lib/public-format'
import type { PublicProperty } from '@/types/property'
import type { Development } from '@/types/development'

export type MapPin = {
  title: string
  loc: string
  lat: number
  lng: number
  badge: string
  image: string | null
  price: string
  priceShort: string
  specs: string
  href: string
  whatsappTitle: string
}

/** Coordenadas geográficas por slug de região (mapa híbrido real). */
export const REGION_POINTS: Record<string, { lat: number; lng: number }> = {
  jurere: { lat: -27.4378, lng: -48.4923 },
  canasvieiras: { lat: -27.427, lng: -48.462 },
  sambaqui: { lat: -27.4925, lng: -48.5115 },
  florianopolis: { lat: -27.5954, lng: -48.548 },
}

// espalhamento determinístico para não sobrepor pins da mesma região.
// Ordem das colunas: centro (0), esquerda (-1), direita (+1) — primeiro pin cai
// exatamente sobre o ponto base da região.
const COL_ORDER = [1, 0, 2] // mapeia índice 0→col 1 (centro), 1→col 0, 2→col 2
function spread(base: { lat: number; lng: number }, i: number): { lat: number; lng: number } {
  const col = COL_ORDER[i % 3]
  const row = Math.floor(i / 3)
  return { lat: base.lat - row * 0.005, lng: base.lng + (col - 1) * 0.007 }
}

export function buildMapPins(
  properties: PublicProperty[],
  developments: Development[],
): MapPin[] {
  const pins: MapPin[] = []
  const perRegion = new Map<string, number>()

  const place = (regionId: string): { lat: number; lng: number } | null => {
    const base = REGION_POINTS[regionId]
    if (!base) return null
    const i = perRegion.get(regionId) ?? 0
    perRegion.set(regionId, i + 1)
    return spread(base, i)
  }

  for (const p of properties) {
    // pino escolhido no admin tem prioridade; sem ele, cai no ponto da região
    const pos =
      p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : place(p.regionId)
    if (!pos) continue
    const price = p.priceVisible ? formatPrice(p.price) : 'Sob consulta'
    pins.push({
      title: p.title,
      loc: p.regionName || p.city,
      lat: pos.lat,
      lng: pos.lng,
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
    const pos =
      d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : place(d.regionId)
    if (!pos) continue
    const price = d.priceFrom != null ? `a partir de ${formatPrice(d.priceFrom)}` : 'Sob consulta'
    const cover = d.images.find((img) => img.isCover) ?? d.images[0]
    pins.push({
      title: d.title,
      loc: formatLocation([d.neighborhood, d.city]),
      lat: pos.lat,
      lng: pos.lng,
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
