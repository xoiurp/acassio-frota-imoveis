import type { Client, ClientType, CreateClientInput } from '@/types/client'

export type ClientFormState = {
  name: string
  type: ClientType
  email: string
  phone: string
  whatsapp: string
  document: string
  source: string
  tags: string
  assignedTo: string
  notes: string
}

export type ClientFormErrors = Partial<Record<keyof ClientFormState, string>>

export const CLIENT_TYPE_OPTIONS: { value: ClientType; label: string }[] = [
  { value: 'buyer', label: 'Comprador' },
  { value: 'seller', label: 'Vendedor' },
  { value: 'investor', label: 'Investidor' },
  { value: 'owner', label: 'Proprietário' },
  { value: 'tenant', label: 'Locatário' },
  { value: 'other', label: 'Outro' },
]

export const EMPTY_CLIENT_FORM: ClientFormState = {
  name: '',
  type: 'buyer',
  email: '',
  phone: '',
  whatsapp: '',
  document: '',
  source: '',
  tags: '',
  assignedTo: '',
  notes: '',
}

export function clientToFormState(client: Client): ClientFormState {
  return {
    name: client.name,
    type: client.type,
    email: client.email ?? '',
    phone: client.phone ?? '',
    whatsapp: client.whatsapp ?? '',
    document: client.document ?? '',
    source: client.source ?? '',
    tags: client.tags.join(', '),
    assignedTo: client.assignedTo ?? '',
    notes: client.notes ?? '',
  }
}

function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ClientFormValidation =
  | { ok: true; payload: CreateClientInput }
  | { ok: false; errors: ClientFormErrors }

export function parseClientForm(state: ClientFormState): ClientFormValidation {
  const errors: ClientFormErrors = {}

  if (state.name.trim() === '') {
    errors.name = 'Campo obrigatório.'
  }

  const hasContact =
    state.email.trim() !== '' || state.phone.trim() !== '' || state.whatsapp.trim() !== ''
  if (!hasContact) {
    errors.email = 'Informe ao menos um contato (e-mail, telefone ou WhatsApp).'
  }

  if (state.email.trim() !== '' && !EMAIL_RE.test(state.email.trim())) {
    errors.email = 'E-mail inválido.'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  const payload: CreateClientInput = {
    name: state.name.trim(),
    type: state.type,
    email: state.email.trim() || undefined,
    phone: state.phone.trim() || undefined,
    whatsapp: state.whatsapp.trim() || undefined,
    document: state.document.trim() || undefined,
    source: state.source.trim() || undefined,
    tags: parseTags(state.tags),
    assignedTo: state.assignedTo.trim() || undefined,
    notes: state.notes.trim() || undefined,
  }

  return { ok: true, payload }
}
