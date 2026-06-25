import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listOpportunities } from '@/lib/repositories/opportunities.repository'
import type { Opportunity } from '@/types/opportunity'

export default function AdminOpportunitiesPage() {
  const opportunities = listOpportunities()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Funil"
        title="Oportunidades"
        description="Prévia do funil comercial para compradores, investidores, captações e negociações. Ainda sem movimentação de etapas."
      />
      <AdminDataTable<Opportunity>
        rows={opportunities}
        getRowKey={(opportunity) => opportunity.id}
        columns={[
          { header: 'Oportunidade', render: (opportunity) => opportunity.title },
          { header: 'Tipo', render: (opportunity) => opportunity.type },
          { header: 'Etapa', render: (opportunity) => opportunity.stage },
          { header: 'Regiões', render: (opportunity) => opportunity.interest.regionIds.join(', ') },
          { header: 'Valor estimado', render: (opportunity) => opportunity.valueEstimate ? formatPrice(opportunity.valueEstimate) : '-' },
          { header: 'Prob.', render: (opportunity) => opportunity.probability ? `${opportunity.probability}%` : '-' },
        ]}
      />
    </>
  )
}
