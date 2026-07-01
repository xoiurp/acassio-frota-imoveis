import { describe, it, expect } from 'vitest'
import { parseLeadForm } from './lead-form'

describe('parseLeadForm', () => {
  it('trata honeypot preenchido como spam', () => {
    const r = parseLeadForm({ source: 'home', email: 'a@b.com', company: 'bot' })
    expect(r).toEqual({ ok: false, reason: 'spam' })
  })

  it('exige ao menos e-mail ou telefone', () => {
    const r = parseLeadForm({ source: 'home' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('invalid')
  })

  it('recusa e-mail com formato inválido', () => {
    const r = parseLeadForm({ source: 'home', email: 'invalido' })
    expect(r.ok).toBe(false)
  })

  it('recusa telefone sem DDD', () => {
    const r = parseLeadForm({ source: 'home', phone: '99999' })
    expect(r.ok).toBe(false)
  })

  it('mapeia lead da home (só e-mail) usando o contato como nome', () => {
    const r = parseLeadForm({ source: 'home', email: 'ana@x.com' })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.name).toBe('ana@x.com')
      expect(r.payload.type).toBe('other')
      expect(r.payload.email).toBe('ana@x.com')
      expect(r.payload.tags).toEqual(['lead-site', 'novo'])
      expect(r.payload.source).toBe('home')
    }
  })

  it('inclui mensagem e região nas notes (contato)', () => {
    const r = parseLeadForm({
      source: 'contato',
      name: 'João',
      email: 'joao@x.com',
      message: 'Quero um apê',
      region: 'Jurerê Internacional',
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.name).toBe('João')
      expect(r.payload.notes).toBe('Quero um apê — Região de interesse: Jurerê Internacional')
    }
  })
})
