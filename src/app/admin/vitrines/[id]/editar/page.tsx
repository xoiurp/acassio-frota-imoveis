import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ShowcaseForm } from '@/components/admin/ShowcaseForm'
import { getShowcaseById, listCrmShowcases } from '@/lib/repositories/showcases.repository'
import { showcaseToFormState } from '@/domain/showcase-form'

export function generateStaticParams() {
  return listCrmShowcases().map((showcase) => ({ id: showcase.id }))
}

export default async function EditShowcasePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const showcase = getShowcaseById(id)

  if (!showcase) {
    notFound()
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Editorial / Vitrines"
        title={`Editar: ${showcase.title}`}
        description="Edite os dados da vitrine. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <ShowcaseForm
        mode="edit"
        showcaseId={showcase.id}
        initialState={showcaseToFormState(showcase)}
      />
    </>
  )
}
