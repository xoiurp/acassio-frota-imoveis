import { PRODUCTS_SEED } from '../data/mock/products.seed'

export function listProducts() {
  return PRODUCTS_SEED.filter((product) => product.status === 'published').sort((a, b) => a.order - b.order)
}

export function getProductBySlug(slug: string) {
  return listProducts().find((product) => product.slug === slug)
}
