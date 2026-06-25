import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'
import {
  getCrmPropertyById,
  listCrmProperties,
} from '@/lib/repositories/properties.repository'
import { propertyToFormState } from '@/domain/property-form'

export function generateStaticParams() {
  return listCrmProperties().map((property) => ({ id: property.id }))
}

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const property = getCrmPropertyById(id)

  if (!property) {
    notFound()
  }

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
        title={`Editar: ${property.title}`}
        description="Edite os dados do imóvel. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <PropertyForm
        mode="edit"
        propertyId={property.id}
        initialState={propertyToFormState(property)}
        categoryOptions={categoryOptions}
        regionOptions={regionOptions}
      />
    </>
  )
}
