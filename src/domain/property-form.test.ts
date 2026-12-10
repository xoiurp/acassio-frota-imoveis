import { describe, expect, it } from 'vitest'
import {
  EMPTY_PROPERTY_FORM,
  parsePropertyForm,
  propertyToFormState,
  type PropertyFormState,
} from './property-form'
import type { CrmProperty } from '@/types/property'

function validForm(overrides: Partial<PropertyFormState> = {}): PropertyFormState {
  return {
    ...EMPTY_PROPERTY_FORM,
    title: 'Casa em Jurerê',
    code: '9999',
    description: 'Casa ampla com piscina.',
    categoryId: 'casa',
    regionId: 'jurere',
    city: 'Florianópolis',
    neighborhood: 'Jurerê Internacional',
    addressPublic: 'Jurerê Internacional, Florianópolis - SC',
    price: '4500000',
    priceVisible: true,
    bedrooms: '4',
    bathrooms: '5',
    areaPrivate: '420',
    amenities: 'Piscina, Churrasqueira ,  Jardim ',
    ...overrides,
  }
}

describe('parsePropertyForm', () => {
  it('converts a valid form into a CreatePropertyInput payload', () => {
    const result = parsePropertyForm(validForm())

    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.payload.title).toBe('Casa em Jurerê')
    expect(result.payload.price).toBe(4500000)
    expect(result.payload.bedrooms).toBe(4)
    expect(result.payload.areaPrivate).toBe(420)
    // amenities are trimmed and empty entries dropped
    expect(result.payload.amenities).toEqual(['Piscina', 'Churrasqueira', 'Jardim'])
  })

  it('splits amenities on ";" too (paste from PDF/materials)', () => {
    const result = parsePropertyForm(validForm({ amenities: 'Piscina; Churrasqueira; Jardim' }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.amenities).toEqual(['Piscina', 'Churrasqueira', 'Jardim'])
  })

  it('flags required text fields when empty', () => {
    const result = parsePropertyForm(validForm({ title: '', addressPublic: '   ' }))

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.title).toBeDefined()
    expect(result.errors.addressPublic).toBeDefined()
  })

  it('requires a positive price when the value is visible', () => {
    const result = parsePropertyForm(validForm({ price: '0', priceVisible: true }))

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.price).toBeDefined()
  })

  it('does not require a price when the value is under consultation', () => {
    const result = parsePropertyForm(validForm({ price: '', priceVisible: false }))

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.price).toBe(0)
    expect(result.payload.priceVisible).toBe(false)
  })

  it('requires a positive private area', () => {
    const result = parsePropertyForm(validForm({ areaPrivate: '' }))

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.areaPrivate).toBeDefined()
  })

  it('maps empty optional numbers to undefined', () => {
    const result = parsePropertyForm(validForm({ iptu: '', condominiumPrice: '', suites: '' }))

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.iptu).toBeUndefined()
    expect(result.payload.condominiumPrice).toBeUndefined()
    expect(result.payload.suites).toBeUndefined()
  })
})

describe('propertyToFormState', () => {
  it('round-trips a CRM property back into a valid editable form', () => {
    const property: CrmProperty = {
      id: '1',
      slug: 'casa-jurere',
      code: '3747',
      title: 'Casa em Jurerê',
      description: 'Casa ampla.',
      status: 'published',
      purpose: 'sale',
      categoryId: 'casa',
      regionId: 'jurere',
      city: 'Florianópolis',
      neighborhood: 'Jurerê Internacional',
      addressPublic: 'Jurerê Internacional, Florianópolis - SC',
      price: 5500000,
      priceVisible: true,
      bedrooms: 4,
      suites: 4,
      bathrooms: 5,
      areaPrivate: 436,
      amenities: ['Piscina aquecida', 'Churrasqueira gourmet'],
      images: [],
      featured: true,
      showcaseIds: [],
      createdAt: '2026-06-25T00:00:00.000Z',
      updatedAt: '2026-06-25T00:00:00.000Z',
    }

    const state = propertyToFormState(property)
    expect(state.amenities).toBe('Piscina aquecida, Churrasqueira gourmet')
    expect(state.price).toBe('5500000')

    const result = parsePropertyForm(state)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.code).toBe('3747')
    expect(result.payload.amenities).toEqual(['Piscina aquecida', 'Churrasqueira gourmet'])
  })
})
