import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DevelopmentForm } from '@/components/admin/DevelopmentForm'
import { listRegions } from '@/lib/repositories/regions.repository'
import {
  getDevelopmentById,
  listCrmDevelopments,
} from '@/lib/repositories/developments.repository'
import { developmentToFormState } from '@/domain/development-form'

export function generateStaticParams() {
  return listCrmDevelopments().map((development) => ({ id: development.id }))
}

export default async function EditDevelopmentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const development = getDevelopmentById(id)

  if (!development) {
    notFound()
  }

  const regionOptions = listRegions().map((region) => ({
    value: region.slug,
    label: region.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos / Lançamentos"
        title={`Editar: ${development.title}`}
        description="Edite os dados do empreendimento. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <DevelopmentForm
        mode="edit"
        developmentId={development.id}
        initialState={developmentToFormState(development)}
        regionOptions={regionOptions}
      />
    </>
  )
}
