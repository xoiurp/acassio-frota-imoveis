import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { getPropertyCategoryBySlug } from '@/lib/repositories/categories.repository'
import { getRegionBySlug } from '@/lib/repositories/regions.repository'
import { listCrmProperties } from '@/lib/repositories/properties.repository'
import { PROPERTY_STATUS_OPTIONS } from '@/domain/property-form'
import type { CrmProperty } from '@/types/property'

function statusLabel(status: CrmProperty['status']): string {
  return PROPERTY_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export default function AdminPropertiesPage() {
  const properties = listCrmProperties()

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Catálogo"
          title="Imóveis"
          description="Gestão dos imóveis do CRM. O cadastro e a edição já validam os dados no client; a gravação real entra com o Firebase no Plano 4."
        />
        <Link
          href="/admin/imoveis/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo imóvel
        </Link>
      </div>
      <AdminDataTable<CrmProperty>
        rows={properties}
        getRowKey={(property) => property.id}
        columns={[
          { header: 'Código', render: (property) => property.code },
          { header: 'Título', render: (property) => property.title },
          {
            header: 'Categoria',
            render: (property) =>
              getPropertyCategoryBySlug(property.categoryId)?.name ?? property.categoryId,
          },
          {
            header: 'Região',
            render: (property) => getRegionBySlug(property.regionId)?.name ?? property.regionId,
          },
          { header: 'Valor', render: (property) => formatPrice(property.price, property.priceVisible) },
          { header: 'Status', render: (property) => statusLabel(property.status) },
          {
            header: 'Ações',
            render: (property) => (
              <Link
                href={`/admin/imoveis/${property.id}/editar`}
                className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
              >
                Editar
              </Link>
            ),
          },
        ]}
      />
    </>
  )
}
