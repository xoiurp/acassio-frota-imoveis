import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ClientForm } from '@/components/admin/ClientForm'

export default function NewClientPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Relacionamento / Clientes"
        title="Novo cliente"
        description="Cadastre um novo contato."
      />
      <ClientForm mode="create" />
    </>
  )
}
