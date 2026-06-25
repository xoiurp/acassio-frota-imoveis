import { SHOWCASES_SEED } from '../data/mock/showcases.seed'
import { getPublicPropertyBySlug, listPublicProperties } from './properties.repository'
import { draftId, mockPersist, slugify, type MockPersistResult } from './mock-persist'
import type { PublicProperty } from '../../types/property'
import type { CreateShowcaseInput, Showcase, UpdateShowcaseInput } from '../../types/showcase'

export type ShowcasePropertyItem = {
  itemType: 'property'
  item: PublicProperty
}

function isPublicProperty(property: PublicProperty | undefined): property is PublicProperty {
  return Boolean(property)
}

export function getShowcaseBySlug(slug: string) {
  return SHOWCASES_SEED.find((showcase) => showcase.slug === slug && showcase.status === 'published')
}

export function listShowcaseItems(slug: string): ShowcasePropertyItem[] {
  const showcase = getShowcaseBySlug(slug)

  if (!showcase) return []

  if (showcase.itemType === 'property') {
    if (showcase.type === 'manual') {
      return showcase.itemIds
        .map((id) => listPublicProperties().find((property) => property.id === id))
        .filter(isPublicProperty)
        .map((property) => ({ itemType: 'property', item: property }))
    }

    if (showcase.filters?.regionId && typeof showcase.filters.regionId === 'string') {
      return listPublicProperties({ regionId: showcase.filters.regionId }).map((property) => ({
        itemType: 'property',
        item: property,
      }))
    }
  }

  return showcase.itemIds
    .map((id) => getPublicPropertyBySlug(id))
    .filter(isPublicProperty)
    .map((property) => ({ itemType: 'property', item: property }))
}

/** Todas as vitrines do CRM (qualquer status), para o painel admin. */
export function listCrmShowcases(): Showcase[] {
  return [...SHOWCASES_SEED].sort((a, b) => a.order - b.order)
}

export function getShowcaseById(id: string): Showcase | undefined {
  return SHOWCASES_SEED.find((showcase) => showcase.id === id)
}

/**
 * Monta a Showcase que SERIA gravada a partir do payload do formulário.
 * Filtros dinâmicos são preservados do registro existente. Não persiste — Plano 4.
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

export function createShowcaseMock(input: CreateShowcaseInput): MockPersistResult<Showcase> {
  return mockPersist(buildShowcaseFromInput(input))
}

export function updateShowcaseMock(
  id: string,
  input: UpdateShowcaseInput,
): MockPersistResult<Showcase> {
  const existing = getShowcaseById(id)
  return mockPersist(buildShowcaseFromInput(input, { id, existing }))
}
