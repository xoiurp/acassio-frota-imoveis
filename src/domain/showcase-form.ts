import type {
  CreateShowcaseInput,
  Showcase,
  ShowcaseItemType,
  ShowcaseMode,
  ShowcasePlacement,
} from '@/types/showcase'
import type { EntityStatus } from '@/types/common'

export type ShowcaseFormState = {
  title: string
  description: string
  type: ShowcaseMode
  status: EntityStatus
  placement: ShowcasePlacement
  itemType: ShowcaseItemType
  itemIds: string
  order: string
}

export type ShowcaseFormErrors = Partial<Record<keyof ShowcaseFormState, string>>

export const SHOWCASE_MODE_OPTIONS: { value: ShowcaseMode; label: string }[] = [
  { value: 'manual', label: 'Manual' },
  { value: 'dynamic', label: 'Dinâmica (por filtro)' },
]

export const SHOWCASE_STATUS_OPTIONS: { value: EntityStatus; label: string }[] = [
  { value: 'draft', label: 'Rascunho' },
  { value: 'published', label: 'Publicada' },
  { value: 'hidden', label: 'Oculta' },
  { value: 'archived', label: 'Arquivada' },
]

export const SHOWCASE_PLACEMENT_OPTIONS: { value: ShowcasePlacement; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'search', label: 'Busca' },
  { value: 'region', label: 'Região' },
  { value: 'custom', label: 'Customizada' },
]

export const SHOWCASE_ITEM_TYPE_OPTIONS: { value: ShowcaseItemType; label: string }[] = [
  { value: 'property', label: 'Imóveis' },
  { value: 'development', label: 'Lançamentos' },
  { value: 'product', label: 'Produtos' },
  { value: 'mixed', label: 'Misto' },
]

export const EMPTY_SHOWCASE_FORM: ShowcaseFormState = {
  title: '',
  description: '',
  type: 'manual',
  status: 'draft',
  placement: 'home',
  itemType: 'property',
  itemIds: '',
  order: '',
}

export function showcaseToFormState(showcase: Showcase): ShowcaseFormState {
  return {
    title: showcase.title,
    description: showcase.description ?? '',
    type: showcase.type,
    status: showcase.status,
    placement: showcase.placement,
    itemType: showcase.itemType,
    itemIds: showcase.itemIds.join(', '),
    order: String(showcase.order),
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

export type ShowcaseFormValidation =
  | { ok: true; payload: CreateShowcaseInput }
  | { ok: false; errors: ShowcaseFormErrors }

export function parseShowcaseForm(state: ShowcaseFormState): ShowcaseFormValidation {
  const errors: ShowcaseFormErrors = {}

  if (state.title.trim() === '') errors.title = 'Campo obrigatório.'

  const itemIds = parseList(state.itemIds)
  // Vitrine manual precisa de pelo menos um item; dinâmica usa filtros (Plano 4)
  if (state.type === 'manual' && itemIds.length === 0) {
    errors.itemIds = 'Vitrine manual precisa de ao menos um item.'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreateShowcaseInput = {
    title: state.title.trim(),
    description: state.description.trim() || undefined,
    type: state.type,
    status: state.status,
    placement: state.placement,
    itemType: state.itemType,
    itemIds: state.type === 'manual' ? itemIds : [],
    order: parseOptionalNumber(state.order) ?? 0,
  }

  return { ok: true, payload }
}
