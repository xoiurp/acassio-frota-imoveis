import type {
  CreateOpportunityInput,
  Opportunity,
  OpportunityStage,
  OpportunityType,
} from '@/types/opportunity'

export type OpportunityFormState = {
  title: string
  clientId: string
  type: OpportunityType
  stage: OpportunityStage
  categoryIds: string
  regionIds: string
  minPrice: string
  maxPrice: string
  bedrooms: string
  interestNotes: string
  valueEstimate: string
  probability: string
  assignedTo: string
  nextActionAt: string
}

export type OpportunityFormErrors = Partial<Record<keyof OpportunityFormState, string>>

export const OPPORTUNITY_TYPE_OPTIONS: { value: OpportunityType; label: string }[] = [
  { value: 'buy', label: 'Compra' },
  { value: 'sell', label: 'Venda' },
  { value: 'rent', label: 'Locação' },
  { value: 'invest', label: 'Investimento' },
  { value: 'development', label: 'Lançamento' },
  { value: 'other', label: 'Outro' },
]

export const OPPORTUNITY_STAGE_OPTIONS: { value: OpportunityStage; label: string }[] = [
  { value: 'new', label: 'Novo' },
  { value: 'contacted', label: 'Contatado' },
  { value: 'qualified', label: 'Qualificado' },
  { value: 'visit_scheduled', label: 'Visita agendada' },
  { value: 'proposal', label: 'Proposta' },
  { value: 'negotiation', label: 'Negociação' },
  { value: 'won', label: 'Ganho' },
  { value: 'lost', label: 'Perdido' },
]

export const EMPTY_OPPORTUNITY_FORM: OpportunityFormState = {
  title: '',
  clientId: '',
  type: 'buy',
  stage: 'new',
  categoryIds: '',
  regionIds: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  interestNotes: '',
  valueEstimate: '',
  probability: '',
  assignedTo: '',
  nextActionAt: '',
}

export function opportunityToFormState(opportunity: Opportunity): OpportunityFormState {
  const numberToString = (value: number | undefined): string =>
    value === undefined || value === null ? '' : String(value)

  return {
    title: opportunity.title,
    clientId: opportunity.clientId,
    type: opportunity.type,
    stage: opportunity.stage,
    categoryIds: opportunity.interest.categoryIds.join(', '),
    regionIds: opportunity.interest.regionIds.join(', '),
    minPrice: numberToString(opportunity.interest.minPrice),
    maxPrice: numberToString(opportunity.interest.maxPrice),
    bedrooms: numberToString(opportunity.interest.bedrooms),
    interestNotes: opportunity.interest.notes ?? '',
    valueEstimate: numberToString(opportunity.valueEstimate),
    probability: numberToString(opportunity.probability),
    assignedTo: opportunity.assignedTo ?? '',
    nextActionAt: opportunity.nextActionAt ?? '',
  }
}

function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim()
  if (trimmed === '') return undefined
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : undefined
}

function parseList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

export type OpportunityFormValidation =
  | { ok: true; payload: CreateOpportunityInput }
  | { ok: false; errors: OpportunityFormErrors }

export function parseOpportunityForm(state: OpportunityFormState): OpportunityFormValidation {
  const errors: OpportunityFormErrors = {}

  if (state.title.trim() === '') errors.title = 'Campo obrigatório.'
  if (state.clientId.trim() === '') errors.clientId = 'Selecione o cliente.'

  const minPrice = parseOptionalNumber(state.minPrice)
  const maxPrice = parseOptionalNumber(state.maxPrice)
  if (minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice) {
    errors.maxPrice = 'Preço máximo deve ser maior ou igual ao mínimo.'
  }

  const probability = parseOptionalNumber(state.probability)
  if (probability !== undefined && (probability < 0 || probability > 100)) {
    errors.probability = 'Probabilidade deve ficar entre 0 e 100.'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreateOpportunityInput = {
    clientId: state.clientId,
    title: state.title.trim(),
    type: state.type,
    stage: state.stage,
    interest: {
      categoryIds: parseList(state.categoryIds),
      regionIds: parseList(state.regionIds),
      minPrice,
      maxPrice,
      bedrooms: parseOptionalNumber(state.bedrooms),
      notes: state.interestNotes.trim() || undefined,
    },
    valueEstimate: parseOptionalNumber(state.valueEstimate),
    probability,
    assignedTo: state.assignedTo.trim() || undefined,
    nextActionAt: state.nextActionAt.trim() || undefined,
  }

  return { ok: true, payload }
}
