import { describe, it, expect } from 'vitest'
import { slugify } from './mock-persist'

describe('slugify', () => {
  it('gera o slug do Erondina usado na origem do lead (lancamento:<slug>)', () => {
    expect(slugify('Residencial Erondina Bruggemann')).toBe('residencial-erondina-bruggemann')
  })

  it('remove acentos e normaliza', () => {
    expect(slugify('Jardim Padre Rohr')).toBe('jardim-padre-rohr')
    expect(slugify('RISE')).toBe('rise')
  })
})
