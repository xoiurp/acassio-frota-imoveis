import { draftId, slugify } from './mock-persist'
import type { CreateProductInput, Product } from '../../types/product'

/**
 * Monta o Product que SERIA gravado a partir do payload do formulário.
 * Slug, imagem e SEO são preservados do registro existente (edição) ou
 * derivados/vazios (criação). No admin real o id vem do Firestore.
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
