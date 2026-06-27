import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DevelopmentForm } from '@/components/admin/DevelopmentForm'
import { listRegions } from '@/lib/repositories/regions.repository'

export default function NewDevelopmentPage() {
  const regionOptions = listRegions().map((region) => ({
    value: region.slug,
    label: region.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos / Lançamentos"
        title="Novo lançamento"
        description="Cadastre um novo lançamento."
      />
      <DevelopmentForm mode="create" regionOptions={regionOptions} />
    </>
  )
}
