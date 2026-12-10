import type {
  CreateDevelopmentInput,
  Development,
  DevelopmentStatus,
} from '@/types/development'

export type DevelopmentFormState = {
  title: string
  code: string
  developerName: string
  description: string
  status: DevelopmentStatus
  regionId: string
  city: string
  neighborhood: string
  lat: string
  lng: string
  deliveryDate: string
  priceFrom: string
  areaFrom: string
  areaTo: string
  bedroomsFrom: string
  bedroomsTo: string
  unitsAvailable: string
  amenities: string
}

export type DevelopmentFormErrors = Partial<Record<keyof DevelopmentFormState, string>>

export const DEVELOPMENT_STATUS_OPTIONS: { value: DevelopmentStatus; label: string }[] = [
  { value: 'draft', label: 'Rascunho' },
  { value: 'published', label: 'Publicado' },
  { value: 'launched', label: 'Lançado' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'hidden', label: 'Oculto' },
  { value: 'archived', label: 'Arquivado' },
]

export const EMPTY_DEVELOPMENT_FORM: DevelopmentFormState = {
  title: '',
  code: '',
  developerName: '',
  description: '',
  status: 'draft',
  regionId: '',
  city: '',
  neighborhood: '',
  lat: '',
  lng: '',
  deliveryDate: '',
  priceFrom: '',
  areaFrom: '',
  areaTo: '',
  bedroomsFrom: '',
  bedroomsTo: '',
  unitsAvailable: '',
  amenities: '',
}

/** priceFrom no estado do form = dígitos de CENTAVOS (o AdminCurrencyField
 *  formata pra R$ 1.590.000,00). No doc continua reais (com centavos se houver). */
export function reaisToCentsDigits(reais: number | undefined): string {
  if (reais === undefined || reais === null) return ''
  return String(Math.round(reais * 100))
}
export function centsDigitsToReais(digits: string): number | undefined {
  const d = digits.replace(/\D/g, '')
  if (d === '') return undefined
  return Number(d) / 100
}

/** deliveryDate: armazena ISO (AAAA-MM-DD / AAAA-MM); form exibe BR (DD-MM-AAAA / MM-AAAA). */
export function isoToBrDate(iso: string | undefined): string {
  if (!iso) return ''
  const full = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (full) return `${full[3]}-${full[2]}-${full[1]}`
  const ym = iso.match(/^(\d{4})-(\d{2})$/)
  if (ym) return `${ym[2]}-${ym[1]}`
  return iso
}
export function brToIsoDate(br: string): string | undefined {
  const t = br.trim()
  if (t === '') return undefined
  const full = t.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  if (full) return `${full[3]}-${full[2]}-${full[1]}`
  const my = t.match(/^(\d{2})-(\d{4})$/)
  if (my) return `${my[2]}-${my[1]}`
  return t
}

export function developmentToFormState(development: Development): DevelopmentFormState {
  const numberToString = (value: number | undefined): string =>
    value === undefined || value === null ? '' : String(value)

  return {
    title: development.title,
    code: development.code,
    developerName: development.developerName ?? '',
    description: development.description,
    status: development.status,
    regionId: development.regionId,
    city: development.city,
    neighborhood: development.neighborhood,
    lat: numberToString(development.lat),
    lng: numberToString(development.lng),
    deliveryDate: isoToBrDate(development.deliveryDate),
    priceFrom: reaisToCentsDigits(development.priceFrom),
    areaFrom: numberToString(development.areaFrom),
    areaTo: numberToString(development.areaTo),
    bedroomsFrom: numberToString(development.bedroomsFrom),
    bedroomsTo: numberToString(development.bedroomsTo),
    unitsAvailable: numberToString(development.unitsAvailable),
    amenities: development.amenities.join(', '),
  }
}

function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim()
  if (trimmed === '') return undefined
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : undefined
}

function parseAmenities(raw: string): string[] {
  // vírgula ou ponto e vírgula: colar de PDF/materiais traz os diferenciais
  // separados por ";" e, sem isso, viravam um único item gigante na lista.
  return raw
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

export type DevelopmentFormValidation =
  | { ok: true; payload: CreateDevelopmentInput }
  | { ok: false; errors: DevelopmentFormErrors }

export function parseDevelopmentForm(state: DevelopmentFormState): DevelopmentFormValidation {
  const errors: DevelopmentFormErrors = {}

  const required: (keyof DevelopmentFormState)[] = [
    'title',
    'code',
    'description',
    'regionId',
    'city',
    'neighborhood',
  ]

  for (const field of required) {
    if (String(state[field]).trim() === '') {
      errors[field] = 'Campo obrigatório.'
    }
  }

  const areaFrom = parseOptionalNumber(state.areaFrom)
  const areaTo = parseOptionalNumber(state.areaTo)
  if (areaFrom !== undefined && areaTo !== undefined && areaTo < areaFrom) {
    errors.areaTo = 'Área final deve ser maior ou igual à inicial.'
  }

  const bedroomsFrom = parseOptionalNumber(state.bedroomsFrom)
  const bedroomsTo = parseOptionalNumber(state.bedroomsTo)
  if (bedroomsFrom !== undefined && bedroomsTo !== undefined && bedroomsTo < bedroomsFrom) {
    errors.bedroomsTo = 'Máximo de dormitórios deve ser maior ou igual ao mínimo.'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreateDevelopmentInput = {
    title: state.title.trim(),
    code: state.code.trim(),
    developerName: state.developerName.trim() || undefined,
    description: state.description.trim(),
    status: state.status,
    regionId: state.regionId,
    city: state.city.trim(),
    neighborhood: state.neighborhood.trim(),
    lat: parseOptionalNumber(state.lat),
    lng: parseOptionalNumber(state.lng),
    deliveryDate: brToIsoDate(state.deliveryDate),
    priceFrom: centsDigitsToReais(state.priceFrom),
    areaFrom,
    areaTo,
    bedroomsFrom,
    bedroomsTo,
    unitsAvailable: parseOptionalNumber(state.unitsAvailable),
    amenities: parseAmenities(state.amenities),
  }

  return { ok: true, payload }
}
