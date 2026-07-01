import type { CreateClientInput } from '@/types/client'

/** Origem do lead: 'home' | 'contato' | 'imovel:<slug>' (string livre). */
export type LeadInput = {
  source: string
  name?: string
  email?: string
  phone?: string
  message?: string
  region?: string // nome da região; vai para as notes (Client não tem regionId)
  company?: string // honeypot — humanos deixam vazio
}

export type LeadParseResult =
  | { ok: true; payload: CreateClientInput }
  | { ok: false; reason: 'spam' }
  | { ok: false; reason: 'invalid'; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parseLeadForm(input: LeadInput): LeadParseResult {
  if (input.company && input.company.trim() !== '') {
    return { ok: false, reason: 'spam' }
  }

  const email = input.email?.trim() ?? ''
  const phone = input.phone?.trim() ?? ''

  if (email === '' && phone === '') {
    return { ok: false, reason: 'invalid', error: 'Informe e-mail ou telefone.' }
  }
  if (email !== '' && !EMAIL_RE.test(email)) {
    return { ok: false, reason: 'invalid', error: 'E-mail inválido.' }
  }
  if (phone !== '' && phone.replace(/\D/g, '').length < 10) {
    return { ok: false, reason: 'invalid', error: 'Telefone inválido (inclua DDD).' }
  }

  const name = input.name?.trim() || email || phone
  const message = input.message?.trim() ?? ''
  const region = input.region?.trim() ?? ''
  const notes =
    [message, region ? `Região de interesse: ${region}` : ''].filter(Boolean).join(' — ') ||
    undefined

  const payload: CreateClientInput = {
    name,
    type: 'other',
    email: email || undefined,
    phone: phone || undefined,
    tags: ['lead-site', 'novo'],
    source: input.source,
    notes,
  }

  return { ok: true, payload }
}
