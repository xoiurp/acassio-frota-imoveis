import { listClients } from './clients.repository'
import { listDevelopments } from './developments.repository'
import { listOpportunities } from './opportunities.repository'
import { listProducts } from './products.repository'
import { listPublicProperties } from './properties.repository'
import { SHOWCASES_SEED } from '../data/mock/showcases.seed'

export type AdminDashboardSummary = {
  publicProperties: number
  developments: number
  products: number
  showcases: number
  clients: number
  openOpportunities: number
}

export function getAdminDashboardSummary(): AdminDashboardSummary {
  return {
    publicProperties: listPublicProperties().length,
    developments: listDevelopments().length,
    products: listProducts().length,
    showcases: SHOWCASES_SEED.filter((showcase) => showcase.status === 'published').length,
    clients: listClients().length,
    openOpportunities: listOpportunities({ onlyOpen: true }).length,
  }
}
