import { OPPORTUNITIES_SEED } from '../data/mock/opportunities.seed'
import type { OpportunityStage } from '../../types/opportunity'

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
