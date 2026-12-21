import { NextRequest, NextResponse, after } from 'next/server'
import { parseLeadForm, type LeadInput } from '@/domain/lead-form'
import { createLeadAsClient } from '@/lib/repositories/clients.public'
import { notifyNewLead } from '@/lib/notify-lead'

export async function POST(request: NextRequest) {
  let body: LeadInput
  try {
    body = (await request.json()) as LeadInput
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 })
  }

  if (!body || typeof body.source !== 'string' || body.source.trim() === '') {
    return NextResponse.json({ error: 'source obrigatório' }, { status: 400 })
  }

  const parsed = parseLeadForm(body)
  if (!parsed.ok) {
    // honeypot: 200 silencioso para não sinalizar ao bot que foi barrado
    if (parsed.reason === 'spam') return NextResponse.json({ ok: true })
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  try {
    const { isNew, opportunityIsNew } = await createLeadAsClient(parsed.payload)
    // notifica o corretor só em lead novo (dedup evita spam de retorno)
    if (isNew || opportunityIsNew) after(() => notifyNewLead(parsed.payload))
  } catch {
    return NextResponse.json({ error: 'Falha ao registrar o contato.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
