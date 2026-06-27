import { draftId, slugify } from './mock-persist'
import type { CreateShowcaseInput, Showcase } from '../../types/showcase'

/**
 * Monta a Showcase que SERIA gravada a partir do payload do formulário.
 * Filtros dinâmicos são preservados do registro existente (edição) ou ficam
 * indefinidos (criação). No admin real o id vem do Firestore.
 */
export function buildShowcaseFromInput(
  input: CreateShowcaseInput,
  options: { id?: string; existing?: Showcase } = {},
): Showcase {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('showcase')

  return {
    id,
    slug: existing?.slug ?? (slugify(input.title) || id),
    title: input.title,
    description: input.description,
    type: input.type,
    status: input.status,
    placement: input.placement,
    itemType: input.itemType,
    itemIds: input.itemIds,
    filters: existing?.filters,
    order: input.order,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}
