import type { TimestampLike } from './common'

export type OpportunityType = 'buy' | 'sell' | 'rent' | 'invest' | 'development' | 'other'
export type OpportunityStage =
  | 'new'
  | 'welcome'
  | 'in_service'
  | 'qualified'
  | 'call_visit'
  | 'proposal'
  | 'negotiation'
  | 'signature'
  | 'feedback'
  | 'won'
  | 'lost'
  // Legado: registros antigos continuam válidos e são exibidos na etapa equivalente.
  | 'contacted'
  | 'visit_scheduled'

export type OpportunityTemperature = 'frio' | 'morno' | 'quente'

export type OpportunityStageHistoryItem = {
  from?: OpportunityStage
  to: OpportunityStage
  at: TimestampLike
  reason?: string
}

export type Opportunity = {
  id: string
  clientId: string
  title: string
  type: OpportunityType
  stage: OpportunityStage
  interest: {
    categoryIds: string[]
    regionIds: string[]
    minPrice?: number
    maxPrice?: number
    bedrooms?: number
    notes?: string
  }
  relatedPropertyIds: string[]
  relatedDevelopmentIds: string[]
  valueEstimate?: number
  probability?: number
  assignedTo?: string
  nextActionAt?: TimestampLike
  source?: string
  temperature?: OpportunityTemperature
  lostReason?: string
  lastInteractionAt?: TimestampLike
  lastLeadNote?: string
  stageHistory?: OpportunityStageHistoryItem[]
  createdAt: TimestampLike
  updatedAt: TimestampLike
}

/**
 * Payload de criação/edição de oportunidade. Relações com imóveis/lançamentos
 * são mantidas pela persistência; aqui o formulário cobre o essencial do funil.
 */
export type CreateOpportunityInput = {
  clientId: string
  title: string
  type: OpportunityType
  stage: OpportunityStage
  interest: {
    categoryIds: string[]
    regionIds: string[]
    minPrice?: number
    maxPrice?: number
    bedrooms?: number
    notes?: string
  }
  valueEstimate?: number
  probability?: number
  assignedTo?: string
  nextActionAt?: TimestampLike
  source?: string
  temperature?: OpportunityTemperature
  lostReason?: string
  lastInteractionAt?: TimestampLike
  lastLeadNote?: string
  stageHistory?: OpportunityStageHistoryItem[]
}

export type UpdateOpportunityInput = CreateOpportunityInput
