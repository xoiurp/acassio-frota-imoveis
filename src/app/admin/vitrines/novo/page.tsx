import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ShowcaseForm } from '@/components/admin/ShowcaseForm'

export default function NewShowcasePage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Editorial / Vitrines"
        title="Nova vitrine"
        description="Crie uma nova vitrine para o site público. O formulário valida os dados no client e monta o registro, sem gravar — a persistência entra com o Firebase no Plano 4."
      />
      <ShowcaseForm mode="create" />
    </>
  )
}
