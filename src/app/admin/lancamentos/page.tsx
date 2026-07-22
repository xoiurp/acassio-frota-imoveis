'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listCrmDevelopments, deleteDevelopment } from '@/lib/repositories/developments.admin'
import { DEVELOPMENT_STATUS_OPTIONS } from '@/domain/development-form'
import type { Development } from '@/types/development'

function statusLabel(status: Development['status']): string {
  return DEVELOPMENT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export default function AdminDevelopmentsPage() {
  const [developments, setDevelopments] = useState<Development[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listCrmDevelopments().then(setDevelopments).catch(() => setError(true))
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Empreendimentos"
          title="Lançamentos"
          description="Gestão de empreendimentos, plantas e unidades."
        />
        <Link
          href="/admin/lancamentos/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo lançamento
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar lançamentos.</p>
      ) : developments === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : developments.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhum lançamento cadastrado.</p>
      ) : (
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
            {
              header: 'Status',
              render: (development) =>
                development.landingStatus === 'processing'
                  ? 'Processando…'
                  : development.landingStatus === 'failed'
                    ? 'Falha na landing'
                    : statusLabel(development.status),
            },
            {
              header: 'Ações',
              render: (development) => (
                <div className="flex gap-3">
                  <Link
                    href={`/admin/lancamentos/${development.id}/editar`}
                    className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
                  >
                    Editar dados
                  </Link>
                  {development.landingStatus ? (
                    <Link
                      href={
                        development.landingStatus === 'processing'
                          ? `/admin/lancamentos/${development.id}/processando`
                          : `/admin/lancamentos/${development.id}/editor`
                      }
                      className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
                    >
                      Editar landing
                    </Link>
                  ) : null}
                  <AdminDeleteButton
                    onConfirm={() => deleteDevelopment(development.id)}
                    onDone={() => setDevelopments((prev) => prev?.filter((x) => x.id !== development.id) ?? null)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  )
}
