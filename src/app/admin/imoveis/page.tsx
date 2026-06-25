import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listPublicProperties } from '@/lib/repositories/properties.repository'
import type { Property } from '@/types/property'

export default function AdminPropertiesPage() {
  const properties = listPublicProperties()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Catálogo"
        title="Imóveis"
        description="Lista read-only dos imóveis que hoje alimentam o site público. O futuro CRUD deve criar, editar, publicar, reservar, vender e arquivar estes registros."
      />
      <AdminDataTable<Property>
        rows={properties}
        getRowKey={(property) => property.id}
        columns={[
          { header: 'Código', render: (property) => property.code },
          { header: 'Título', render: (property) => property.title },
          { header: 'Categoria', render: (property) => property.categoryName },
          { header: 'Região', render: (property) => property.regionName },
          { header: 'Valor', render: (property) => formatPrice(property.price, property.priceVisible) },
          { header: 'Status', render: (property) => property.status },
        ]}
      />
    </>
  )
}
