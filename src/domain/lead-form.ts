import type { CreateClientInput } from '@/types/client'

/** Origem do lead: 'home' | 'contato' | 'imovel:<slug>' (string livre). */
export type LeadInput = {
  source: string
  name?: string
  email?: string
  phone?: string
  message?: string
  region?: string // nome da região; vai para as notes (Client não tem regionId)
  objetivo?: string // 'Morar' | 'Investir' | 'Airbnb' (rótulo); vai para as notes
  company?: string // honeypot — humanos deixam vazio
}

export type LeadParseResult =
  | { ok: true; payload: CreateClientInput }
  | { ok: false; reason: 'spam' }
  | { ok: false; reason: 'invalid'; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Normaliza um campo vindo de JSON não confiável: só string, aparada e limitada. */
function field(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function parseLeadForm(input: LeadInput): LeadParseResult {
  if (field(input.company, 100) !== '') {
    return { ok: false, reason: 'spam' }
  }

  const email = field(input.email, 200)
  const phone = field(input.phone, 40)

  if (email === '' && phone === '') {
    return { ok: false, reason: 'invalid', error: 'Informe e-mail ou telefone.' }
  }
  if (email !== '' && !EMAIL_RE.test(email)) {
    return { ok: false, reason: 'invalid', error: 'E-mail inválido.' }
  }
  if (phone !== '' && phone.replace(/\D/g, '').length < 10) {
    return { ok: false, reason: 'invalid', error: 'Telefone inválido (inclua DDD).' }
  }

  const name = field(input.name, 120) || email || phone
  const message = field(input.message, 2000)
  const region = field(input.region, 120)
  const objetivo = field(input.objetivo, 40)
  const notes =
    [
      objetivo ? `Objetivo: ${objetivo}` : '',
      message,
      region ? `Região de interesse: ${region}` : '',
    ]
      .filter(Boolean)
      .join(' — ') || undefined

  const payload: CreateClientInput = {
    name,
    type: 'other',
    email: email || undefined,
    phone: phone || undefined,
    tags: ['lead-site', 'novo'],
    source: field(input.source, 60),
    notes,
  }

  return { ok: true, payload }
}
