import { PRODUCTS_SEED } from '../data/mock/products.seed'
import { draftId, mockPersist, slugify, type MockPersistResult } from './mock-persist'
import type { CreateProductInput, Product, UpdateProductInput } from '../../types/product'

export function listProducts() {
  return PRODUCTS_SEED.filter((product) => product.status === 'published').sort(
    (a, b) => a.order - b.order,
  )
}

export function getProductBySlug(slug: string) {
  return listProducts().find((product) => product.slug === slug)
}

/** Todos os produtos do CRM (qualquer status), para o painel admin. */
export function listCrmProducts(): Product[] {
  return [...PRODUCTS_SEED].sort((a, b) => a.order - b.order)
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS_SEED.find((product) => product.id === id)
}

/**
 * Monta o Product que SERIA gravado a partir do payload do formulário.
 * Não persiste — Plano 4.
 */
export function buildProductFromInput(
  input: CreateProductInput,
  options: { id?: string; existing?: Product } = {},
): Product {
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('product')

  return {
    id,
    slug: existing?.slug ?? (slugify(input.title) || id),
    title: input.title,
    description: input.description,
    type: input.type,
    status: input.status,
    image: existing?.image,
    ctaLabel: input.ctaLabel,
    ctaUrl: input.ctaUrl,
    order: input.order,
    seo: existing?.seo,
  }
}

export function createProductMock(input: CreateProductInput): MockPersistResult<Product> {
  return mockPersist(buildProductFromInput(input))
}

export function updateProductMock(
  id: string,
  input: UpdateProductInput,
): MockPersistResult<Product> {
  const existing = getProductById(id)
  return mockPersist(buildProductFromInput(input, { id, existing }))
}
