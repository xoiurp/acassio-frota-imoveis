import { listClients } from './clients.admin'
import { listCrmDevelopments } from './developments.admin'
import { listOpportunities } from './opportunities.admin'
import { listCrmProducts } from './products.admin'
import { listCrmProperties } from './properties.admin'
import { listCrmShowcases } from './showcases.admin'

export type AdminDashboardSummary = {
  publicProperties: number
  developments: number
  products: number
  showcases: number
  clients: number
  openOpportunities: number
}

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  const [properties, developments, products, showcases, clients, openOpportunities] =
    await Promise.all([
      listCrmProperties(),
      listCrmDevelopments(),
      listCrmProducts(),
      listCrmShowcases(),
      listClients(),
      listOpportunities({ onlyOpen: true }),
    ])

  return {
    publicProperties: properties.filter((property) => property.status === 'published').length,
    developments: developments.filter((development) => development.status === 'published').length,
    products: products.filter((product) => product.status === 'published').length,
    showcases: showcases.filter((showcase) => showcase.status === 'published').length,
    clients: clients.length,
    openOpportunities: openOpportunities.length,
  }
}
