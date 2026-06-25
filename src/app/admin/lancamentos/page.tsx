import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listDevelopments } from '@/lib/repositories/developments.repository'
import type { Development } from '@/types/development'

export default function AdminDevelopmentsPage() {
  const developments = listDevelopments()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos"
        title="Lançamentos"
        description="Base inicial para empreendimentos, plantas e unidades futuras. Ainda sem CRUD real ou upload de materiais."
      />
      <AdminDataTable<Development>
        rows={developments}
        getRowKey={(development) => development.id}
        columns={[
          { header: 'Código', render: (development) => development.code },
          { header: 'Título', render: (development) => development.title },
          { header: 'Bairro', render: (development) => development.neighborhood },
          { header: 'A partir de', render: (development) => development.priceFrom ? formatPrice(development.priceFrom) : 'Sob consulta' },
          { header: 'Unidades', render: (development) => development.unitsAvailable ?? '-' },
          { header: 'Status', render: (development) => development.status },
        ]}
      />
    </>
  )
}
