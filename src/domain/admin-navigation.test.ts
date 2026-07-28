import { describe, expect, it } from 'vitest'
import { ADMIN_NAV_ITEMS } from './admin-navigation'

describe('admin navigation', () => {
  it('exposes the CRM-first admin sections in the intended order', () => {
    expect(ADMIN_NAV_ITEMS.map((item) => item.href)).toEqual([
      '/admin',
      '/admin/lancamentos/importar',
      '/admin/imoveis',
      '/admin/lancamentos',
      '/admin/produtos',
      '/admin/vitrines',
      '/admin/clientes',
      '/admin/oportunidades',
    ])
  })

  it('keeps UI labels in Portuguese while code uses stable ids', () => {
    expect(ADMIN_NAV_ITEMS.map((item) => item.id)).toEqual([
      'dashboard',
      'launch-builder',
      'properties',
      'developments',
      'products',
      'showcases',
      'clients',
      'opportunities',
    ])
    expect(ADMIN_NAV_ITEMS.find((item) => item.id === 'opportunities')?.label).toBe('Oportunidades')
  })
})
