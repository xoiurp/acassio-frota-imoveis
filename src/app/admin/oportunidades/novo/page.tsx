import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { OpportunityForm } from '@/components/admin/OpportunityForm'
import { listClients } from '@/lib/repositories/clients.repository'

export default function NewOpportunityPage() {
  const clientOptions = listClients().map((client) => ({
    value: client.id,
    label: client.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Funil / Oportunidades"
        title="Nova oportunidade"
        description="Cadastre uma nova negociação. O formulário valida os dados no client e monta o registro, sem gravar — a persistência entra com o Firebase no Plano 4."
      />
      <OpportunityForm mode="create" clientOptions={clientOptions} />
    </>
  )
}
