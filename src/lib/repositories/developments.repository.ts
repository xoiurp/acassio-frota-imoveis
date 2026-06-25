import { DEVELOPMENTS_SEED } from '../data/mock/developments.seed'
import { draftId, mockPersist, slugify, type MockPersistResult } from './mock-persist'
import type {
  CreateDevelopmentInput,
  Development,
  UpdateDevelopmentInput,
} from '../../types/development'

export function listDevelopments() {
  return DEVELOPMENTS_SEED.filter((development) => development.status === 'published')
}

export function getDevelopmentBySlug(slug: string) {
  return listDevelopments().find((development) => development.slug === slug)
}

/** Todos os lançamentos do CRM (qualquer status), para o painel admin. */
export function listCrmDevelopments(): Development[] {
  return [...DEVELOPMENTS_SEED]
}

export function getDevelopmentById(id: string): Development | undefined {
  return DEVELOPMENTS_SEED.find((development) => development.id === id)
}

/**
 * Monta o Development que SERIA gravado a partir do payload do formulário.
 * Imagens, plantas e relações são preservadas do registro existente (edição)
 * ou ficam vazias (criação). Não persiste — Plano 4.
 */
export function buildDevelopmentFromInput(
  input: CreateDevelopmentInput,
  options: { id?: string; existing?: Development } = {},
): Development {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('development')

  return {
    id,
    slug: existing?.slug ?? (slugify(input.title) || id),
    code: input.code,
    title: input.title,
    developerName: input.developerName,
    description: input.description,
    status: input.status,
    regionId: input.regionId,
    city: input.city,
    neighborhood: input.neighborhood,
    deliveryDate: input.deliveryDate,
    priceFrom: input.priceFrom,
    areaFrom: input.areaFrom,
    areaTo: input.areaTo,
    bedroomsFrom: input.bedroomsFrom,
    bedroomsTo: input.bedroomsTo,
    unitsAvailable: input.unitsAvailable,
    images: existing?.images ?? [],
    floorPlans: existing?.floorPlans ?? [],
    amenities: input.amenities,
    relatedPropertyIds: existing?.relatedPropertyIds ?? [],
    showcaseIds: existing?.showcaseIds ?? [],
    seo: existing?.seo,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export function createDevelopmentMock(
  input: CreateDevelopmentInput,
): MockPersistResult<Development> {
  return mockPersist(buildDevelopmentFromInput(input))
}

export function updateDevelopmentMock(
  id: string,
  input: UpdateDevelopmentInput,
): MockPersistResult<Development> {
  const existing = getDevelopmentById(id)
  return mockPersist(buildDevelopmentFromInput(input, { id, existing }))
}
