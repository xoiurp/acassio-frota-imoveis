import { describe, expect, it } from 'vitest'
import { formatLocation, normalizeAmenities } from './public-format'

describe('formatLocation', () => {
  it('remove a repetição bairro == região ("Trindade, Florianópolis, Trindade")', () => {
    expect(formatLocation(['Trindade', 'Florianópolis', 'Trindade'])).toBe(
      'Trindade, Florianópolis',
    )
  })

  it('mantém a ordem e ignora vazios', () => {
    expect(formatLocation(['Campeche', '', 'Florianópolis', undefined])).toBe(
      'Campeche, Florianópolis',
    )
  })

  it('a repetição vale sem diferenciar maiúsculas/minúsculas', () => {
    expect(formatLocation(['trindade', 'Florianópolis', 'Trindade'])).toBe(
      'trindade, Florianópolis',
    )
  })

  it('não altera localização sem repetição', () => {
    expect(formatLocation(['Saco dos Limões', 'Florianópolis', 'Sul da Ilha'])).toBe(
      'Saco dos Limões, Florianópolis, Sul da Ilha',
    )
  })
})

describe('normalizeAmenities', () => {
  it('divide um item único separado por ";" em vários diferenciais', () => {
    expect(normalizeAmenities(['Piscina aquecida; Academia; Rooftop'])).toEqual([
      'Piscina aquecida',
      'Academia',
      'Rooftop',
    ])
  })

  it('divide por "," também e descarta vazios', () => {
    expect(normalizeAmenities(['Piscina, , Academia; ', 'Rooftop'])).toEqual([
      'Piscina',
      'Academia',
      'Rooftop',
    ])
  })

  it('aceita string solta e remove repetições', () => {
    expect(normalizeAmenities('Piscina; piscina; Academia')).toEqual([
      'Piscina',
      'Academia',
    ])
  })

  it('mantém lista já limpa intacta e ignora não-string', () => {
    expect(normalizeAmenities(['Rooftop', 'Spa'])).toEqual(['Rooftop', 'Spa'])
    expect(normalizeAmenities(undefined)).toEqual([])
    expect(normalizeAmenities(null)).toEqual([])
  })
})
