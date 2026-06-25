import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { OpportunityForm } from '@/components/admin/OpportunityForm'
import { listClients } from '@/lib/repositories/clients.repository'
import {
  getOpportunityById,
  listOpportunities,
} from '@/lib/repositories/opportunities.repository'
import { opportunityToFormState } from '@/domain/opportunity-form'

export function generateStaticParams() {
  return listOpportunities().map((opportunity) => ({ id: opportunity.id }))
}

export default async function EditOpportunityPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const opportunity = getOpportunityById(id)

  if (!opportunity) {
    notFound()
  }

  const clientOptions = listClients().map((client) => ({
    value: client.id,
    label: client.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Funil / Oportunidades"
        title={`Editar: ${opportunity.title}`}
        description="Edite os dados da negociação. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <OpportunityForm
        mode="edit"
        opportunityId={opportunity.id}
        initialState={opportunityToFormState(opportunity)}
        clientOptions={clientOptions}
      />
    </>
  )
}
