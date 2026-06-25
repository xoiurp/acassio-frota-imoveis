import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'

export default function NewPropertyPage() {
  const categoryOptions = listPropertyCategories().map((category) => ({
    value: category.slug,
    label: category.name,
  }))
  const regionOptions = listRegions().map((region) => ({
    value: region.slug,
    label: region.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Catálogo / Imóveis"
        title="Novo imóvel"
        description="Cadastre um novo imóvel. O formulário valida os campos no client e monta o registro, mas ainda não grava — a persistência entra com o Firebase no Plano 4."
      />
      <PropertyForm mode="create" categoryOptions={categoryOptions} regionOptions={regionOptions} />
    </>
  )
}
