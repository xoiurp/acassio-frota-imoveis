'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listCrmShowcases, deleteShowcase } from '@/lib/repositories/showcases.admin'
import {
  SHOWCASE_MODE_OPTIONS,
  SHOWCASE_PLACEMENT_OPTIONS,
  SHOWCASE_STATUS_OPTIONS,
} from '@/domain/showcase-form'
import type { Showcase } from '@/types/showcase'

function modeLabel(mode: Showcase['type']): string {
  return SHOWCASE_MODE_OPTIONS.find((option) => option.value === mode)?.label ?? mode
}

function placementLabel(placement: Showcase['placement']): string {
  return SHOWCASE_PLACEMENT_OPTIONS.find((option) => option.value === placement)?.label ?? placement
}

function statusLabel(status: Showcase['status']): string {
  return SHOWCASE_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export default function AdminShowcasesPage() {
  const [showcases, setShowcases] = useState<Showcase[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listCrmShowcases().then(setShowcases).catch(() => setError(true))
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Editorial"
          title="Vitrines"
          description="Vitrines controlam blocos do site público: destaques da home, regiões e listas editoriais."
        />
        <Link
          href="/admin/vitrines/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Nova vitrine
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar vitrines.</p>
      ) : showcases === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : showcases.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhuma vitrine cadastrada.</p>
      ) : (
        <AdminDataTable<Showcase>
          rows={showcases}
          getRowKey={(showcase) => showcase.id}
          columns={[
            { header: 'Título', render: (showcase) => showcase.title },
            { header: 'Slug', render: (showcase) => showcase.slug },
            { header: 'Modo', render: (showcase) => modeLabel(showcase.type) },
            { header: 'Posição', render: (showcase) => placementLabel(showcase.placement) },
            { header: 'Itens', render: (showcase) => showcase.itemIds.length || 'dinâmico' },
            { header: 'Status', render: (showcase) => statusLabel(showcase.status) },
            {
              header: 'Ações',
              render: (showcase) => (
                <div className="flex items-center gap-4">
                  <Link
                    href={`/admin/vitrines/${showcase.id}/editar`}
                    className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminDeleteButton
                    onConfirm={() => deleteShowcase(showcase.id)}
                    onDone={() => setShowcases((prev) => prev?.filter((x) => x.id !== showcase.id) ?? null)}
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
