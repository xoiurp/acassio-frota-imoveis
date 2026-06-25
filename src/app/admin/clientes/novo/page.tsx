import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ClientForm } from '@/components/admin/ClientForm'

export default function NewClientPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Relacionamento / Clientes"
        title="Novo cliente"
        description="Cadastre um novo contato. O formulário valida os dados no client e monta o registro, sem gravar — a persistência entra com o Firebase no Plano 4."
      />
      <ClientForm mode="create" />
    </>
  )
}
