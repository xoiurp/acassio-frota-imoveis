import { PROPERTY_CATEGORIES_SEED } from '../data/mock/categories.seed'

export function listPropertyCategories() {
  return PROPERTY_CATEGORIES_SEED.filter((category) => category.active).sort((a, b) => a.order - b.order)
}

export function getPropertyCategoryBySlug(slug: string) {
  return listPropertyCategories().find((category) => category.slug === slug)
}
