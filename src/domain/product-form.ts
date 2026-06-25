import type { CreateProductInput, Product, ProductType } from '@/types/product'
import type { EntityStatus } from '@/types/common'

export type ProductFormState = {
  title: string
  type: ProductType
  status: EntityStatus
  description: string
  ctaLabel: string
  ctaUrl: string
  order: string
}

export type ProductFormErrors = Partial<Record<keyof ProductFormState, string>>

export const PRODUCT_TYPE_OPTIONS: { value: ProductType; label: string }[] = [
  { value: 'investment', label: 'Investimento' },
  { value: 'curation', label: 'Curadoria' },
  { value: 'off-market', label: 'Off-market' },
  { value: 'seller-service', label: 'Serviço ao vendedor' },
  { value: 'developer-service', label: 'Serviço à incorporadora' },
  { value: 'other', label: 'Outro' },
]

export const PRODUCT_STATUS_OPTIONS: { value: EntityStatus; label: string }[] = [
  { value: 'draft', label: 'Rascunho' },
  { value: 'published', label: 'Publicado' },
  { value: 'hidden', label: 'Oculto' },
  { value: 'archived', label: 'Arquivado' },
]

export const EMPTY_PRODUCT_FORM: ProductFormState = {
  title: '',
  type: 'curation',
  status: 'draft',
  description: '',
  ctaLabel: '',
  ctaUrl: '',
  order: '',
}

export function productToFormState(product: Product): ProductFormState {
  return {
    title: product.title,
    type: product.type,
    status: product.status,
    description: product.description,
    ctaLabel: product.ctaLabel ?? '',
    ctaUrl: product.ctaUrl ?? '',
    order: String(product.order),
  }
}

function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim()
  if (trimmed === '') return undefined
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : undefined
}

export type ProductFormValidation =
  | { ok: true; payload: CreateProductInput }
  | { ok: false; errors: ProductFormErrors }

export function parseProductForm(state: ProductFormState): ProductFormValidation {
  const errors: ProductFormErrors = {}

  if (state.title.trim() === '') errors.title = 'Campo obrigatório.'
  if (state.description.trim() === '') errors.description = 'Campo obrigatório.'

  // CTA: label e url andam juntos — se um vier, o outro também
  const hasLabel = state.ctaLabel.trim() !== ''
  const hasUrl = state.ctaUrl.trim() !== ''
  if (hasLabel !== hasUrl) {
    const field = hasLabel ? 'ctaUrl' : 'ctaLabel'
    errors[field] = 'Preencha rótulo e link do CTA juntos.'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreateProductInput = {
    title: state.title.trim(),
    description: state.description.trim(),
    type: state.type,
    status: state.status,
    ctaLabel: state.ctaLabel.trim() || undefined,
    ctaUrl: state.ctaUrl.trim() || undefined,
    order: parseOptionalNumber(state.order) ?? 0,
  }

  return { ok: true, payload }
}
