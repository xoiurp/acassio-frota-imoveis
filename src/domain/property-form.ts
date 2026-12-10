import type { CrmProperty, CreatePropertyInput, PropertyPurpose } from '@/types/property'
import type { PublishableStatus } from '@/types/common'

/**
 * Estado do formulário de imóvel.
 *
 * Tudo é string porque é assim que <input>/<select> entregam os valores. A
 * conversão para os tipos reais (number, boolean, string[]) acontece em
 * `parsePropertyForm`, junto com a validação. Isso mantém os componentes de UI
 * burros e concentra a regra de negócio aqui, onde é testável sem DOM.
 */
export type PropertyFormState = {
  title: string
  subtitle: string
  code: string
  description: string
  shortDescription: string
  status: PublishableStatus
  purpose: PropertyPurpose
  categoryId: string
  regionId: string
  city: string
  neighborhood: string
  addressPublic: string
  addressPrivate: string
  lat: string
  lng: string
  price: string
  priceVisible: boolean
  condominiumPrice: string
  iptu: string
  bedrooms: string
  suites: string
  bathrooms: string
  parkingSpaces: string
  areaPrivate: string
  areaTotal: string
  amenities: string
  featured: boolean
  whatsappMessage: string
}

export type PropertyFormErrors = Partial<Record<keyof PropertyFormState, string>>

export const PROPERTY_STATUS_OPTIONS: { value: PublishableStatus; label: string }[] = [
  { value: 'draft', label: 'Rascunho' },
  { value: 'published', label: 'Publicado' },
  { value: 'reserved', label: 'Reservado' },
  { value: 'sold', label: 'Vendido' },
  { value: 'hidden', label: 'Oculto' },
  { value: 'archived', label: 'Arquivado' },
]

export const PROPERTY_PURPOSE_OPTIONS: { value: PropertyPurpose; label: string }[] = [
  { value: 'sale', label: 'Venda' },
  { value: 'rent', label: 'Locação' },
  { value: 'seasonal', label: 'Temporada' },
]

export const EMPTY_PROPERTY_FORM: PropertyFormState = {
  title: '',
  subtitle: '',
  code: '',
  description: '',
  shortDescription: '',
  status: 'draft',
  purpose: 'sale',
  categoryId: '',
  regionId: '',
  city: '',
  neighborhood: '',
  addressPublic: '',
  addressPrivate: '',
  lat: '',
  lng: '',
  price: '',
  priceVisible: true,
  condominiumPrice: '',
  iptu: '',
  bedrooms: '',
  suites: '',
  bathrooms: '',
  parkingSpaces: '',
  areaPrivate: '',
  areaTotal: '',
  amenities: '',
  featured: false,
  whatsappMessage: '',
}

/** Converte um imóvel existente (CRM) no estado do formulário para edição. */
export function propertyToFormState(property: CrmProperty): PropertyFormState {
  const numberToString = (value: number | undefined): string =>
    value === undefined || value === null ? '' : String(value)

  return {
    title: property.title,
    subtitle: property.subtitle ?? '',
    code: property.code,
    description: property.description,
    shortDescription: property.shortDescription ?? '',
    status: property.status,
    purpose: property.purpose,
    categoryId: property.categoryId,
    regionId: property.regionId,
    city: property.city,
    neighborhood: property.neighborhood,
    addressPublic: property.addressPublic,
    addressPrivate: property.addressPrivate ?? '',
    lat: numberToString(property.lat),
    lng: numberToString(property.lng),
    price: numberToString(property.price),
    priceVisible: property.priceVisible,
    condominiumPrice: numberToString(property.condominiumPrice),
    iptu: numberToString(property.iptu),
    bedrooms: numberToString(property.bedrooms),
    suites: numberToString(property.suites),
    bathrooms: numberToString(property.bathrooms),
    parkingSpaces: numberToString(property.parkingSpaces),
    areaPrivate: numberToString(property.areaPrivate),
    areaTotal: numberToString(property.areaTotal),
    amenities: property.amenities.join(', '),
    featured: property.featured,
    whatsappMessage: property.whatsappMessage ?? '',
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

export type PropertyFormValidation =
  | { ok: true; payload: CreatePropertyInput }
  | { ok: false; errors: PropertyFormErrors }

/**
 * Valida + converte o estado do formulário em CreatePropertyInput.
 *
 * Regras client-side mínimas: campos textuais obrigatórios não vazios,
 * selects preenchidos, e os numéricos obrigatórios precisam ser >= 0 (área
 * privativa precisa ser > 0). Campos opcionais vazios viram undefined.
 */
export function parsePropertyForm(state: PropertyFormState): PropertyFormValidation {
  const errors: PropertyFormErrors = {}

  const required: (keyof PropertyFormState)[] = [
    'title',
    'code',
    'description',
    'categoryId',
    'regionId',
    'city',
    'neighborhood',
    'addressPublic',
  ]

  for (const field of required) {
    if (String(state[field]).trim() === '') {
      errors[field] = 'Campo obrigatório.'
    }
  }

  const price = parseOptionalNumber(state.price)
  if (state.priceVisible) {
    if (price === undefined || price <= 0) {
      errors.price = 'Informe um valor maior que zero ou marque "valor sob consulta".'
    }
  }

  const bedrooms = parseOptionalNumber(state.bedrooms)
  if (bedrooms === undefined || bedrooms < 0) {
    errors.bedrooms = 'Informe a quantidade de dormitórios.'
  }

  const bathrooms = parseOptionalNumber(state.bathrooms)
  if (bathrooms === undefined || bathrooms < 0) {
    errors.bathrooms = 'Informe a quantidade de banheiros.'
  }

  const areaPrivate = parseOptionalNumber(state.areaPrivate)
  if (areaPrivate === undefined || areaPrivate <= 0) {
    errors.areaPrivate = 'Informe a área privativa (m²).'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreatePropertyInput = {
    title: state.title.trim(),
    subtitle: state.subtitle.trim() || undefined,
    code: state.code.trim(),
    description: state.description.trim(),
    shortDescription: state.shortDescription.trim() || undefined,
    status: state.status,
    purpose: state.purpose,
    categoryId: state.categoryId,
    regionId: state.regionId,
    city: state.city.trim(),
    neighborhood: state.neighborhood.trim(),
    addressPublic: state.addressPublic.trim(),
    addressPrivate: state.addressPrivate.trim() || undefined,
    lat: parseOptionalNumber(state.lat),
    lng: parseOptionalNumber(state.lng),
    price: state.priceVisible ? (price as number) : 0,
    priceVisible: state.priceVisible,
    condominiumPrice: parseOptionalNumber(state.condominiumPrice),
    iptu: parseOptionalNumber(state.iptu),
    bedrooms: bedrooms as number,
    suites: parseOptionalNumber(state.suites),
    bathrooms: bathrooms as number,
    parkingSpaces: parseOptionalNumber(state.parkingSpaces),
    areaPrivate: areaPrivate as number,
    areaTotal: parseOptionalNumber(state.areaTotal),
    amenities: parseAmenities(state.amenities),
    featured: state.featured,
    whatsappMessage: state.whatsappMessage.trim() || undefined,
  }

  return { ok: true, payload }
}
