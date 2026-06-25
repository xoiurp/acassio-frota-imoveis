import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listOpportunities } from '@/lib/repositories/opportunities.repository'
import {
  OPPORTUNITY_STAGE_OPTIONS,
  OPPORTUNITY_TYPE_OPTIONS,
} from '@/domain/opportunity-form'
import type { Opportunity } from '@/types/opportunity'

function typeLabel(type: Opportunity['type']): string {
  return OPPORTUNITY_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type
}

function stageLabel(stage: Opportunity['stage']): string {
  return OPPORTUNITY_STAGE_OPTIONS.find((option) => option.value === stage)?.label ?? stage
}

export default function AdminOpportunitiesPage() {
  const opportunities = listOpportunities()

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Funil"
          title="Oportunidades"
          description="Funil comercial: compradores, investidores, captações e negociações. Cadastro e edição já validam no client; gravação real entra com o Firebase no Plano 4."
        />
        <Link
          href="/admin/oportunidades/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Nova oportunidade
        </Link>
      </div>
      <AdminDataTable<Opportunity>
        rows={opportunities}
        getRowKey={(opportunity) => opportunity.id}
        columns={[
          { header: 'Oportunidade', render: (opportunity) => opportunity.title },
          { header: 'Tipo', render: (opportunity) => typeLabel(opportunity.type) },
          { header: 'Etapa', render: (opportunity) => stageLabel(opportunity.stage) },
          {
            header: 'Regiões',
            render: (opportunity) => opportunity.interest.regionIds.join(', '),
          },
          {
            header: 'Valor estimado',
            render: (opportunity) =>
              opportunity.valueEstimate ? formatPrice(opportunity.valueEstimate) : '-',
          },
          {
            header: 'Prob.',
            render: (opportunity) =>
              opportunity.probability ? `${opportunity.probability}%` : '-',
          },
          {
            header: 'Ações',
            render: (opportunity) => (
              <Link
                href={`/admin/oportunidades/${opportunity.id}/editar`}
                className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
              >
                Editar
              </Link>
            ),
          },
        ]}
      />
    </>
  )
}
