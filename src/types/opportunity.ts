import type { TimestampLike } from './common'

export type OpportunityType = 'buy' | 'sell' | 'rent' | 'invest' | 'development' | 'other'
export type OpportunityStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'visit_scheduled'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost'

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
  createdAt: TimestampLike
  updatedAt: TimestampLike
}
