import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DevelopmentForm } from '@/components/admin/DevelopmentForm'

export default function NewDevelopmentPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos / Lançamentos"
        title="Novo lançamento"
        description="Cadastre um novo lançamento."
      />
      <DevelopmentForm mode="create" />
    </>
  )
}
