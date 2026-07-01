import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'

export default function NewPropertyPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Catálogo / Imóveis"
        title="Novo imóvel"
        description="Cadastre um novo imóvel."
      />
      <PropertyForm mode="create" />
    </>
  )
}
