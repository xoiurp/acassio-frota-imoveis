import { draftId } from './mock-persist'
import type {
  CreateOpportunityInput,
  Opportunity,
  OpportunityStage,
} from '../../types/opportunity'

export const CLOSED_STAGES: OpportunityStage[] = ['won', 'lost']

/**
 * Monta a Opportunity que SERIA gravada a partir do payload do formulário.
 * Relações com imóveis/lançamentos são preservadas do registro existente
 * (edição) ou ficam vazias (criação). No admin real o id vem do Firestore.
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
    source: input.source ?? existing?.source,
    temperature: input.temperature ?? existing?.temperature,
    lostReason: input.stage === 'lost' ? input.lostReason ?? existing?.lostReason : undefined,
    lastInteractionAt: input.lastInteractionAt ?? existing?.lastInteractionAt,
    lastLeadNote: input.lastLeadNote ?? existing?.lastLeadNote,
    stageHistory: input.stageHistory ?? existing?.stageHistory,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}
