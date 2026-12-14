import { formatLocation, normalizeAmenities } from '@/lib/public-format'
import type {
  CreatePropertyInput,
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

export type TaxonomyLookups = {
  regionName: Map<string, string>
  categoryName: Map<string, string>
}

export function toPublicProperty(
  property: CrmProperty,
  lookups: TaxonomyLookups,
): PublicProperty | null {
  if (property.status !== 'published') return null

  const regionName = lookups.regionName.get(property.regionId)
  const categoryName = lookups.categoryName.get(property.categoryId)

  if (!regionName || !categoryName) {
    // ponytail: aviso operacional para o admin não "perder" imóveis sem saber.
    console.warn(
      `[public] imóvel ${property.id} (${property.slug}) oculto: ` +
        `${!regionName ? `região "${property.regionId}"` : `categoria "${property.categoryId}"`} ` +
        `não existe nas taxonomias.`,
    )
    return null
  }

  // Capa primeiro: todo consumo público (cards, mapa, OG) lê `images[0]` como
  // destaque, então a ordenação na fonte é o que faz o `isCover` valer.
  const orderedImages = [...property.images].sort(
    (a, b) => Number(b.isCover ?? false) - Number(a.isCover ?? false) || a.order - b.order,
  )

  return {
    id: property.id,
    slug: property.slug,
    code: property.code,
    title: property.title,
    description: property.description,
    shortDescription: property.shortDescription,
    status: 'published',
    purpose: property.purpose,
    categoryId: property.categoryId,
    categoryName,
    regionId: property.regionId,
    regionName,
    city: property.city,
    neighborhood: property.neighborhood,
    // endereço público é texto livre do admin — pode repetir um trecho
    // ("Trindade, Florianópolis, Trindade"); a repetição é removida na
    // exibição, sem tocar no dado gravado.
    publicLocation: formatLocation(property.addressPublic.split(',')),
    lat: property.lat,
    lng: property.lng,
    price: property.price,
    priceVisible: property.priceVisible,
    bedrooms: property.bedrooms,
    suites: property.suites,
    bathrooms: property.bathrooms,
    parkingSpaces: property.parkingSpaces,
    areaPrivate: property.areaPrivate,
    areaTotal: property.areaTotal,
    // diferenciais podem vir como um item único separado por ";" (colar de
    // PDF); normalizeAmenities divide em lista de verdade.
    amenities: normalizeAmenities(property.amenities),
    images: orderedImages.map((image) => image.url),
    imageAssets: orderedImages,
    featured: property.featured,
    showcaseIds: property.showcaseIds,
    seo: property.seo,
    whatsappMessage:
      property.whatsappMessage ??
      `Olá! Tenho interesse no imóvel ${property.title} (código ${property.code}). Podemos conversar?`,
    // criado em: usado para ordenar o público por mais recente primeiro.
    createdAt: property.createdAt,
  }
}

export function filterPublicProperties(
  properties: PublicProperty[],
  filters: PublicPropertyFilters = {},
): PublicProperty[] {
  let result = properties
  if (filters.categoryId) result = result.filter((p) => p.categoryId === filters.categoryId)
  if (filters.regionId) result = result.filter((p) => p.regionId === filters.regionId)
  if (filters.minBedrooms !== null && filters.minBedrooms !== undefined) {
    result = result.filter((p) => p.bedrooms >= Number(filters.minBedrooms))
  }
  switch (filters.orderBy) {
    case 'price_asc':
      return [...result].sort((a, b) => a.price - b.price)
    case 'price_desc':
      return [...result].sort((a, b) => b.price - a.price)
    case 'area_desc':
      return [...result].sort((a, b) => b.areaPrivate - a.areaPrivate)
    default:
      return result
  }
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Monta o objeto CrmProperty que SERIA persistido a partir do payload do
 * formulário. NÃO grava em lugar nenhum — Firestore/Storage entram no Plano 4.
 * Retornar o objeto montado permite testar o mapeamento e mostrar um preview.
 */
export function buildCrmPropertyFromInput(
  input: CreatePropertyInput,
  options: { id?: string; existing?: CrmProperty } = {},
): CrmProperty {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? `draft-${Date.now()}`

  return {
    id,
    slug: existing?.slug ?? (slugifyTitle(input.title) || id),
    code: input.code,
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    shortDescription: input.shortDescription,
    status: input.status,
    purpose: input.purpose,
    categoryId: input.categoryId,
    regionId: input.regionId,
    city: input.city,
    neighborhood: input.neighborhood,
    addressPublic: input.addressPublic,
    addressPrivate: input.addressPrivate,
    lat: input.lat,
    lng: input.lng,
    ownerId: existing?.ownerId,
    price: input.price,
    priceVisible: input.priceVisible,
    condominiumPrice: input.condominiumPrice,
    iptu: input.iptu,
    bedrooms: input.bedrooms,
    suites: input.suites,
    bathrooms: input.bathrooms,
    parkingSpaces: input.parkingSpaces,
    areaPrivate: input.areaPrivate,
    areaTotal: input.areaTotal,
    amenities: input.amenities,
    images: existing?.images ?? [],
    featured: input.featured,
    showcaseIds: existing?.showcaseIds ?? [],
    seo: existing?.seo,
    whatsappMessage: input.whatsappMessage,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt:
      input.status === 'published' ? existing?.publishedAt ?? now : existing?.publishedAt,
    createdBy: existing?.createdBy,
    updatedBy: existing?.updatedBy,
  }
}
