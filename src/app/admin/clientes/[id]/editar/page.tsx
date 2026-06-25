import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ClientForm } from '@/components/admin/ClientForm'
import { getClientById, listClients } from '@/lib/repositories/clients.repository'
import { clientToFormState } from '@/domain/client-form'

export function generateStaticParams() {
  return listClients().map((client) => ({ id: client.id }))
}

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const client = getClientById(id)

  if (!client) {
    notFound()
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Relacionamento / Clientes"
        title={`Editar: ${client.name}`}
        description="Edite os dados do contato. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <ClientForm mode="edit" clientId={client.id} initialState={clientToFormState(client)} />
    </>
  )
}
