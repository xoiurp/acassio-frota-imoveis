'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ADMIN_NAV_ITEMS } from '@/domain/admin-navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { AdminStatCard } from '@/components/admin/AdminStatCard'
import {
  getAdminDashboardSummary,
  type AdminDashboardSummary,
} from '@/lib/repositories/admin-dashboard.repository'

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    getAdminDashboardSummary().then(setSummary).catch(() => setError(true))
  }, [])

  const statCards = summary
    ? [
        { label: 'Imóveis publicados', value: summary.publicProperties, hint: 'Projeção pública atual' },
        { label: 'Lançamentos', value: summary.developments, hint: 'Seeds prontos para futuro CRUD' },
        { label: 'Produtos', value: summary.products, hint: 'Ofertas comerciais/editoriais' },
        { label: 'Vitrines', value: summary.showcases, hint: 'Blocos gerenciáveis do site' },
        { label: 'Clientes', value: summary.clients, hint: 'Base CRM mockada' },
        { label: 'Oportunidades abertas', value: summary.openOpportunities, hint: 'Funil comercial ativo' },
      ]
    : []

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Dashboard"
        title="Central CRM"
        description="Prévia da operação alimentada por Firebase/Firestore. As contagens refletem os registros atuais de cada módulo."
      />

      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar o resumo do dashboard.</p>
      ) : summary === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {statCards.map((card) => (
            <AdminStatCard key={card.label} {...card} />
          ))}
        </div>
      )}

      <section className="mt-10 rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] p-6">
        <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
          Módulos preparados
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ADMIN_NAV_ITEMS.filter((item) => item.id !== 'dashboard').map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="rounded-[var(--radius-md)] border border-[var(--color-smolka-border-light)] p-4 transition-colors hover:border-[var(--color-smolka-accent)]"
            >
              <p className="font-body text-sm font-medium text-[var(--color-smolka-primary)]">{item.label}</p>
              <p className="mt-1 font-body text-xs leading-relaxed text-[var(--color-smolka-text-muted)]">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
