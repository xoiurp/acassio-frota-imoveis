import { describe, expect, it } from 'vitest'
import {
  canonicalStage,
  isStalled,
  leadOpportunityTitle,
  normalizeEmail,
  normalizePhone,
  normalizeSource,
} from './crm'

describe('CRM fase 1', () => {
  it('normaliza email e telefone brasileiro', () => {
    expect(normalizeEmail(' Ana@Exemplo.COM ')).toBe('ana@exemplo.com')
    expect(normalizePhone('+55 (48) 99999-8888')).toBe('48999998888')
    expect(normalizePhone('48 99999 8888')).toBe('48999998888')
    expect(normalizePhone('9999')).toBeUndefined()
  })

  it('mantém compatibilidade com etapas antigas', () => {
    expect(canonicalStage('contacted')).toBe('welcome')
    expect(canonicalStage('visit_scheduled')).toBe('call_visit')
    expect(canonicalStage('proposal')).toBe('proposal')
  })

  it('gera título e origem comparável da oportunidade automática', () => {
    expect(normalizeSource(' Lancamento:Bleu-Living-JP ')).toBe('lancamento:bleu-living-jp')
    expect(leadOpportunityTitle('lancamento:bleu-living-jp', 'Ana')).toContain('Bleu Living Jp')
    expect(leadOpportunityTitle('contato', 'Ana')).toBe('Lead de contato · Ana')
  })

  it('marca parado só oportunidade aberta há mais de 24 horas', () => {
    const now = Date.parse('2026-12-21T12:00:00.000Z')
    expect(isStalled('2026-12-20T11:00:00.000Z', 'new', now)).toBe(true)
    expect(isStalled('2026-12-20T11:00:00.000Z', 'lost', now)).toBe(false)
    expect(isStalled('2026-12-21T11:00:00.000Z', 'new', now)).toBe(false)
  })
})
