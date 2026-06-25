import { OPPORTUNITIES_SEED } from '../data/mock/opportunities.seed'
import { draftId, mockPersist, type MockPersistResult } from './mock-persist'
import type {
  CreateOpportunityInput,
  Opportunity,
  OpportunityStage,
  UpdateOpportunityInput,
} from '../../types/opportunity'

const CLOSED_STAGES: OpportunityStage[] = ['won', 'lost']

export function listOpportunities(options: { onlyOpen?: boolean } = {}) {
  if (options.onlyOpen) {
    return OPPORTUNITIES_SEED.filter((opportunity) => !CLOSED_STAGES.includes(opportunity.stage))
  }

  return OPPORTUNITIES_SEED
}

export function getOpportunityById(id: string) {
  return OPPORTUNITIES_SEED.find((opportunity) => opportunity.id === id)
}

/**
 * Monta a Opportunity que SERIA gravada a partir do payload do formulário.
 * Relações com imóveis/lançamentos são preservadas do registro existente.
 * Não persiste — Plano 4.
 */
export function buildOpportunityFromInput(
  input: CreateOpportunityInput,
  options: { id?: string; existing?: Opportunity } = {},
): Opportunity {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('opportunity')

  return {
    id,
    clientId: input.clientId,
    title: input.title,
    type: input.type,
    stage: input.stage,
    interest: input.interest,
    relatedPropertyIds: existing?.relatedPropertyIds ?? [],
    relatedDevelopmentIds: existing?.relatedDevelopmentIds ?? [],
    valueEstimate: input.valueEstimate,
    probability: input.probability,
    assignedTo: input.assignedTo,
    nextActionAt: input.nextActionAt,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export function createOpportunityMock(
  input: CreateOpportunityInput,
): MockPersistResult<Opportunity> {
  return mockPersist(buildOpportunityFromInput(input))
}

export function updateOpportunityMock(
  id: string,
  input: UpdateOpportunityInput,
): MockPersistResult<Opportunity> {
  const existing = getOpportunityById(id)
  return mockPersist(buildOpportunityFromInput(input, { id, existing }))
}
