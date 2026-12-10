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

  it('não quebra com campos de tipo inesperado (JSON malformado)', () => {
    // @ts-expect-error simulando body não confiável vindo de JSON
    const r = parseLeadForm({ source: 'home', email: 123, company: {} })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('invalid')
  })

  it('trunca mensagem muito longa (limite de tamanho)', () => {
    const r = parseLeadForm({ source: 'home', email: 'a@b.com', message: 'x'.repeat(5000) })
    expect(r.ok).toBe(true)
    if (r.ok) expect((r.payload.notes ?? '').length).toBeLessThanOrEqual(2000)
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

  it('inclui objetivo nas notes', () => {
    const r = parseLeadForm({ source: 'home', name: 'Ana', phone: '48999998888', objetivo: 'Investir' })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.notes).toContain('Objetivo: Investir')
      expect(r.payload.name).toBe('Ana')
    }
  })

  it('aceita lead de /contato só com WhatsApp (e-mail opcional)', () => {
    const r = parseLeadForm({ source: 'contato', name: 'João', phone: '48999998888', message: 'Quero um apê' })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.phone).toBe('48999998888')
      expect(r.payload.email).toBeUndefined()
      expect(r.payload.source).toBe('contato')
    }
  })

  it('origem de lançamento usa o slug (padrão da ficha legada e da landing)', () => {
    const r = parseLeadForm({ source: 'lancamento:residencial-erondina-bruggemann', name: 'Ana', email: 'ana@x.com' })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.payload.source).toBe('lancamento:residencial-erondina-bruggemann')
  })
})
