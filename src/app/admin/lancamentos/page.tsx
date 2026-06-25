import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listCrmDevelopments } from '@/lib/repositories/developments.repository'
import { DEVELOPMENT_STATUS_OPTIONS } from '@/domain/development-form'
import type { Development } from '@/types/development'

function statusLabel(status: Development['status']): string {
  return DEVELOPMENT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export default function AdminDevelopmentsPage() {
  const developments = listCrmDevelopments()

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Empreendimentos"
          title="Lançamentos"
          description="Gestão de empreendimentos, plantas e unidades. O cadastro e a edição já validam os dados no client; gravação e upload de materiais entram com o Firebase no Plano 4."
        />
        <Link
          href="/admin/lancamentos/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo lançamento
        </Link>
      </div>
      <AdminDataTable<Development>
        rows={developments}
        getRowKey={(development) => development.id}
        columns={[
          { header: 'Código', render: (development) => development.code },
          { header: 'Título', render: (development) => development.title },
          { header: 'Bairro', render: (development) => development.neighborhood },
          {
            header: 'A partir de',
            render: (development) =>
              development.priceFrom ? formatPrice(development.priceFrom) : 'Sob consulta',
          },
          { header: 'Unidades', render: (development) => development.unitsAvailable ?? '-' },
          { header: 'Status', render: (development) => statusLabel(development.status) },
          {
            header: 'Ações',
            render: (development) => (
              <Link
                href={`/admin/lancamentos/${development.id}/editar`}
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
