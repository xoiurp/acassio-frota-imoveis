import { describe, expect, it } from 'vitest'
import {
  EMPTY_DEVELOPMENT_FORM,
  developmentToFormState,
  parseDevelopmentForm,
  type DevelopmentFormState,
} from './development-form'
import type { Development } from '@/types/development'

function validForm(overrides: Partial<DevelopmentFormState> = {}): DevelopmentFormState {
  return {
    ...EMPTY_DEVELOPMENT_FORM,
    title: 'Aurora Jurerê',
    code: 'LAN-1001',
    description: 'Empreendimento boutique.',
    regionId: 'jurere',
    city: 'Florianópolis',
    neighborhood: 'Jurerê Internacional',
    priceFrom: '240000000', // centavos → R$ 2.400.000,00
    areaFrom: '124',
    areaTo: '286',
    bedroomsFrom: '2',
    bedroomsTo: '4',
    unitsAvailable: '18',
    amenities: 'Rooftop, Piscina aquecida',
    ...overrides,
  }
}

describe('parseDevelopmentForm', () => {
  it('converts a valid form into a CreateDevelopmentInput payload', () => {
    const result = parseDevelopmentForm(validForm())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.priceFrom).toBe(2400000)
    expect(result.payload.amenities).toEqual(['Rooftop', 'Piscina aquecida'])
    expect(result.payload.unitsAvailable).toBe(18)
  })

  it('splits amenities on ";" too (paste from PDF/materials)', () => {
    const result = parseDevelopmentForm(
      validForm({ amenities: 'Rooftop; Piscina aquecida; Spa' }),
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.amenities).toEqual(['Rooftop', 'Piscina aquecida', 'Spa'])
  })

  it('flags required fields when empty', () => {
    const result = parseDevelopmentForm(validForm({ title: '', regionId: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.title).toBeDefined()
    expect(result.errors.regionId).toBeDefined()
  })

  it('rejects an area range where max < min', () => {
    const result = parseDevelopmentForm(validForm({ areaFrom: '300', areaTo: '120' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.areaTo).toBeDefined()
  })

  it('rejects a bedroom range where max < min', () => {
    const result = parseDevelopmentForm(validForm({ bedroomsFrom: '4', bedroomsTo: '2' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.bedroomsTo).toBeDefined()
  })

  it('maps empty optional numbers to undefined', () => {
    const result = parseDevelopmentForm(
      validForm({ priceFrom: '', areaFrom: '', areaTo: '', unitsAvailable: '' }),
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.priceFrom).toBeUndefined()
    expect(result.payload.unitsAvailable).toBeUndefined()
  })

  it('converts BR delivery date (DD-MM-AAAA) back to ISO', () => {
    const result = parseDevelopmentForm(validForm({ deliveryDate: '01-12-2028' }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.deliveryDate).toBe('2028-12-01')
  })
})

describe('developmentToFormState', () => {
  it('round-trips a development back into a valid editable form', () => {
    const development: Development = {
      id: 'dev-1',
      slug: 'aurora-jurere',
      code: 'LAN-1001',
      title: 'Aurora Jurerê',
      description: 'Empreendimento boutique.',
      status: 'published',
      regionId: 'jurere',
      city: 'Florianópolis',
      neighborhood: 'Jurerê Internacional',
      priceFrom: 2400000,
      areaFrom: 124,
      areaTo: 286,
      bedroomsFrom: 2,
      bedroomsTo: 4,
      unitsAvailable: 18,
      deliveryDate: '2028-12-01',
      images: [],
      floorPlans: [],
      amenities: ['Rooftop', 'Spa'],
      relatedPropertyIds: [],
      showcaseIds: [],
      createdAt: '2026-06-25T00:00:00.000Z',
      updatedAt: '2026-06-25T00:00:00.000Z',
    }

    const state = developmentToFormState(development)
    expect(state.amenities).toBe('Rooftop, Spa')
    expect(state.priceFrom).toBe('240000000') // reais → centavos
    expect(state.deliveryDate).toBe('01-12-2028') // ISO → BR

    const result = parseDevelopmentForm(state)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.code).toBe('LAN-1001')
    expect(result.payload.priceFrom).toBe(2400000) // volta a reais
    expect(result.payload.deliveryDate).toBe('2028-12-01') // volta a ISO
  })
})
