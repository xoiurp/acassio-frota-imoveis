import { REGIONS_SEED } from '../data/mock/regions.seed'

export function listRegions() {
  return REGIONS_SEED.filter((region) => region.active).sort((a, b) => a.order - b.order)
}

export function getRegionBySlug(slug: string) {
  return listRegions().find((region) => region.slug === slug)
}
