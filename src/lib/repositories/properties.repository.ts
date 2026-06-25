import { PROPERTIES_SEED } from '../data/mock/properties.seed'
import { getPropertyCategoryBySlug } from './categories.repository'
import { getRegionBySlug } from './regions.repository'
import type { CrmProperty, PublicProperty, PublicPropertyFilters } from '../../types/property'

function toPublicProperty(property: CrmProperty): PublicProperty | null {
  if (property.status !== 'published') return null

  const region = getRegionBySlug(property.regionId)
  const category = getPropertyCategoryBySlug(property.categoryId)

  if (!region || !category) return null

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
    categoryName: category.name,
    regionId: property.regionId,
    regionName: region.name,
    city: property.city,
    neighborhood: property.neighborhood,
    publicLocation: property.addressPublic,
    price: property.price,
    priceVisible: property.priceVisible,
    bedrooms: property.bedrooms,
    suites: property.suites,
    bathrooms: property.bathrooms,
    parkingSpaces: property.parkingSpaces,
    areaPrivate: property.areaPrivate,
    areaTotal: property.areaTotal,
    amenities: property.amenities,
    images: property.images.sort((a, b) => a.order - b.order).map((image) => image.url),
    imageAssets: property.images.sort((a, b) => a.order - b.order),
    featured: property.featured,
    showcaseIds: property.showcaseIds,
    seo: property.seo,
    whatsappMessage:
      property.whatsappMessage ??
      `Olá! Tenho interesse no imóvel ${property.title} (código ${property.code}). Podemos conversar?`,
  }
}

function publicProperties(): PublicProperty[] {
  return PROPERTIES_SEED.map(toPublicProperty).filter((property): property is PublicProperty => Boolean(property))
}

export function listPublicProperties(filters: PublicPropertyFilters = {}): PublicProperty[] {
  let properties = publicProperties()

  if (filters.categoryId) {
    properties = properties.filter((property) => property.categoryId === filters.categoryId)
  }

  if (filters.regionId) {
    properties = properties.filter((property) => property.regionId === filters.regionId)
  }

  if (filters.minBedrooms !== null && filters.minBedrooms !== undefined) {
    properties = properties.filter((property) => property.bedrooms >= Number(filters.minBedrooms))
  }

  switch (filters.orderBy) {
    case 'price_asc':
      return [...properties].sort((a, b) => a.price - b.price)
    case 'price_desc':
      return [...properties].sort((a, b) => b.price - a.price)
    case 'area_desc':
      return [...properties].sort((a, b) => b.areaPrivate - a.areaPrivate)
    default:
      return properties
  }
}

export function getPublicPropertyBySlug(slug: string): PublicProperty | undefined {
  return publicProperties().find((property) => property.slug === slug)
}

export function listFeaturedProperties(): PublicProperty[] {
  return publicProperties().filter((property) => property.featured)
}

export function listPropertiesByRegion(
  regionId: string,
  options: { excludeId?: string; limit?: number } = {},
): PublicProperty[] {
  let properties = listPublicProperties({ regionId })

  if (options.excludeId) {
    properties = properties.filter((property) => property.id !== options.excludeId)
  }

  if (options.limit) {
    properties = properties.slice(0, options.limit)
  }

  return properties
}

export function listPropertyStaticParams() {
  return publicProperties().map((property) => ({ slug: property.slug }))
}

export { toPublicProperty }
