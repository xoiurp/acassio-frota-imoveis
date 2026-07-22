'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { listAllCategories } from '@/lib/repositories/categories.admin'
import { listAllRegions } from '@/lib/repositories/regions.admin'
import { listCrmProperties, deleteProperty } from '@/lib/repositories/properties.admin'
import { PROPERTY_STATUS_OPTIONS } from '@/domain/property-form'
import type { CrmProperty } from '@/types/property'

function statusLabel(status: CrmProperty['status']): string {
  return PROPERTY_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
}

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<CrmProperty[] | null>(null)
  const [error, setError] = useState(false)
  const [categoryNames, setCategoryNames] = useState<Map<string, string>>(new Map())
  const [regionNames, setRegionNames] = useState<Map<string, string>>(new Map())

  useEffect(() => {
    listCrmProperties().then(setProperties).catch(() => setError(true))
    listAllCategories()
      .then((cs) => setCategoryNames(new Map(cs.map((c) => [c.slug, c.name]))))
      .catch(() => {})
    listAllRegions()
      .then((rs) => setRegionNames(new Map(rs.map((r) => [r.slug, r.name]))))
      .catch(() => {})
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader eyebrow="/ Catálogo" title="Imóveis" description="Gestão dos imóveis do CRM." />
        <Link
          href="/admin/imoveis/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo imóvel
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar imóveis.</p>
      ) : properties === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : properties.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhum imóvel cadastrado.</p>
      ) : (
        <AdminDataTable<CrmProperty>
          rows={properties}
          getRowKey={(p) => p.id}
          columns={[
            { header: 'Código', render: (p) => p.code },
            { header: 'Título', render: (p) => p.title },
            { header: 'Categoria', render: (p) => categoryNames.get(p.categoryId) ?? p.categoryId },
            { header: 'Região', render: (p) => regionNames.get(p.regionId) ?? p.regionId },
            { header: 'Valor', render: (p) => formatPrice(p.price, p.priceVisible) },
            { header: 'Status', render: (p) => statusLabel(p.status) },
            {
              header: 'Ações',
              render: (p) => (
                <div className="flex items-center gap-4">
                  <Link href={`/admin/imoveis/${p.id}/editar`} className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline">
                    Editar
                  </Link>
                  <AdminDeleteButton
                    onConfirm={() => deleteProperty(p.id)}
                    onDone={() => setProperties((prev) => prev?.filter((x) => x.id !== p.id) ?? null)}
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
