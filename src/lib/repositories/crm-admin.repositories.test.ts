import { describe, expect, it } from 'vitest'
import { listClients } from './clients.repository'
import { listDevelopments } from './developments.repository'
import { listOpportunities } from './opportunities.repository'
import { listProducts } from './products.repository'

describe('CRM admin read-only repositories', () => {
  it('lists developments prepared for the future admin route', () => {
    const developments = listDevelopments()

    expect(developments.length).toBeGreaterThanOrEqual(2)
    expect(developments.every((development) => development.status === 'published')).toBe(true)
  })

  it('lists products as editorial/commercial CRM records', () => {
    const products = listProducts()

    expect(products.map((product) => product.slug)).toContain('curadoria-imoveis-luxo')
  })

  it('lists clients without requiring Firebase yet', () => {
    const clients = listClients()

    expect(clients.length).toBeGreaterThanOrEqual(3)
    expect(clients.every((client) => client.name.length > 0)).toBe(true)
  })

  it('lists open opportunities for the CRM funnel', () => {
    const opportunities = listOpportunities({ onlyOpen: true })

    expect(opportunities.length).toBeGreaterThanOrEqual(2)
    expect(opportunities.every((opportunity) => !['won', 'lost'].includes(opportunity.stage))).toBe(true)
  })
})
