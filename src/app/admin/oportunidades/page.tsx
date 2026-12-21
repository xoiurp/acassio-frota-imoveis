'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { CRM_STAGES, canonicalStage, isStalled, stageLabel } from '@/domain/crm'
import { formatPrice } from '@/lib/formatters'
import { listClients } from '@/lib/repositories/clients.admin'
import { deleteOpportunity, listOpportunities, moveOpportunityStage } from '@/lib/repositories/opportunities.admin'
import type { Client } from '@/types/client'
import type { Opportunity, OpportunityStage } from '@/types/opportunity'

function formatDate(value?: string): string {
  if (!value) return 'sem data'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export default function AdminOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[] | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [onlyStalled, setOnlyStalled] = useState(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [movingId, setMovingId] = useState<string | null>(null)
  const [pendingLost, setPendingLost] = useState<Opportunity | null>(null)
  const [lostReason, setLostReason] = useState('')

  useEffect(() => {
    Promise.all([listOpportunities(), listClients()])
      .then(([loadedOpportunities, loadedClients]) => {
        setOpportunities(loadedOpportunities)
        setClients(loadedClients)
      })
      .catch(() => setError('Erro ao carregar o funil.'))
  }, [])

  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [clients])
  const sources = useMemo(
    () => [...new Set((opportunities ?? []).map((item) => item.source).filter(Boolean) as string[])].sort(),
    [opportunities],
  )
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (opportunities ?? []).filter((opportunity) => {
      const client = clientById.get(opportunity.clientId)
      const haystack = [opportunity.title, opportunity.source, client?.name, client?.phone, client?.whatsapp, client?.email]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return (
        (!term || haystack.includes(term)) &&
        (!sourceFilter || opportunity.source === sourceFilter) &&
        (!stageFilter || canonicalStage(opportunity.stage) === stageFilter) &&
        (!onlyStalled || isStalled(opportunity.updatedAt, opportunity.stage))
      )
    })
  }, [opportunities, clientById, search, sourceFilter, stageFilter, onlyStalled])

  async function move(opportunity: Opportunity, stage: OpportunityStage, reason?: string) {
    if (canonicalStage(opportunity.stage) === stage && stage !== 'lost') return
    if (stage === 'lost' && !reason?.trim()) {
      setPendingLost(opportunity)
      setLostReason(opportunity.lostReason ?? '')
      return
    }
    setError('')
    setMovingId(opportunity.id)
    const previous = opportunities
    const now = new Date().toISOString()
    setOpportunities((current) =>
      current?.map((item) =>
        item.id === opportunity.id
          ? { ...item, stage, updatedAt: now, lastInteractionAt: now, lostReason: stage === 'lost' ? reason?.trim() : undefined }
          : item,
      ) ?? null,
    )
    try {
      await moveOpportunityStage(opportunity.id, stage, reason)
      setPendingLost(null)
      setLostReason('')
    } catch {
      setOpportunities(previous)
      setError('Não foi possível mover o card. Tente novamente.')
    } finally {
      setMovingId(null)
      setDraggingId(null)
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Funil"
          title="Oportunidades"
          description="Arraste os cards entre as etapas ou use o seletor de etapa em cada card."
        />
        <Link
          href="/admin/oportunidades/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Nova oportunidade
        </Link>
      </div>

      <div className="mb-5 grid gap-3 rounded-[var(--radius-md)] border border-black/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="font-body text-sm">
          Buscar
          <input className="mt-1 w-full rounded border border-black/15 px-3 py-2" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nome, telefone ou imóvel" />
        </label>
        <label className="font-body text-sm">
          Origem
          <select className="mt-1 w-full rounded border border-black/15 px-3 py-2" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
            <option value="">Todas</option>
            {sources.map((source) => <option key={source} value={source}>{source}</option>)}
          </select>
        </label>
        <label className="font-body text-sm">
          Etapa
          <select className="mt-1 w-full rounded border border-black/15 px-3 py-2" value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
            <option value="">Todas</option>
            {CRM_STAGES.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
          </select>
        </label>
        <label className="flex items-end gap-2 pb-2 font-body text-sm">
          <input type="checkbox" checked={onlyStalled} onChange={(event) => setOnlyStalled(event.target.checked)} />
          Parados há mais de 24h
        </label>
      </div>

      {error ? <p className="mb-4 font-body text-sm text-red-600">{error}</p> : null}
      {opportunities === null && !error ? <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p> : null}
      {opportunities !== null && filtered.length === 0 ? <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhuma oportunidade encontrada com esses filtros.</p> : null}

      {opportunities !== null && filtered.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-4" aria-label="Quadro de oportunidades por etapa">
          {CRM_STAGES.map((stage) => {
            const cards = filtered.filter((item) => canonicalStage(item.stage) === stage.value)
            return (
              <section
                key={stage.value}
                className="min-h-64 w-72 shrink-0 rounded-[var(--radius-md)] bg-black/[0.04] p-3"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const opportunity = opportunities.find((item) => item.id === draggingId)
                  if (opportunity) void move(opportunity, stage.value)
                }}
                aria-label={`${stage.label}: ${cards.length} oportunidades`}
              >
                <h2 className="mb-3 flex items-center justify-between font-body text-sm font-semibold">
                  {stage.label}<span className="rounded-full bg-white px-2 py-0.5 text-xs">{cards.length}</span>
                </h2>
                <div className="space-y-3">
                  {cards.map((opportunity) => {
                    const client = clientById.get(opportunity.clientId)
                    const phone = client?.whatsapp ?? client?.phone
                    const stalled = isStalled(opportunity.updatedAt, opportunity.stage)
                    return (
                      <article
                        key={opportunity.id}
                        draggable
                        onDragStart={() => setDraggingId(opportunity.id)}
                        onDragEnd={() => setDraggingId(null)}
                        className="rounded-[var(--radius-md)] border border-black/10 bg-white p-3 shadow-sm"
                      >
                        <p className="font-body text-sm font-semibold">{client?.name ?? opportunity.title}</p>
                        <p className="mt-1 font-body text-xs text-[var(--color-smolka-text-muted)]">{opportunity.title}</p>
                        <dl className="mt-3 space-y-1 font-body text-xs">
                          {opportunity.source ? <div><dt className="inline font-medium">Origem: </dt><dd className="inline">{opportunity.source}</dd></div> : null}
                          {phone ? <div><dt className="inline font-medium">Telefone: </dt><dd className="inline">{phone}</dd></div> : null}
                          {client?.email ? <div><dt className="inline font-medium">Email: </dt><dd className="inline">{client.email}</dd></div> : null}
                          {opportunity.temperature ? <div><dt className="inline font-medium">Temperatura: </dt><dd className="inline capitalize">{opportunity.temperature}</dd></div> : null}
                          <div><dt className="inline font-medium">Atualizado: </dt><dd className="inline">{formatDate(opportunity.lastInteractionAt ?? opportunity.updatedAt)}{stalled ? ' · parado' : ''}</dd></div>
                          {opportunity.nextActionAt ? <div><dt className="inline font-medium">Próxima ação: </dt><dd className="inline">{formatDate(opportunity.nextActionAt)}</dd></div> : null}
                          {opportunity.valueEstimate ? <div><dt className="inline font-medium">Valor: </dt><dd className="inline">{formatPrice(opportunity.valueEstimate)}</dd></div> : null}
                          {opportunity.lostReason ? <div><dt className="inline font-medium">Motivo: </dt><dd className="inline">{opportunity.lostReason}</dd></div> : null}
                        </dl>
                        <label className="mt-3 block font-body text-xs font-medium">
                          Mover para
                          <select
                            className="mt-1 w-full rounded border border-black/15 px-2 py-2 text-sm"
                            value={canonicalStage(opportunity.stage)}
                            disabled={movingId === opportunity.id}
                            onChange={(event) => void move(opportunity, event.target.value as OpportunityStage)}
                            aria-label={`Mover ${client?.name ?? opportunity.title}, etapa atual ${stageLabel(opportunity.stage)}`}
                          >
                            {CRM_STAGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                          </select>
                        </label>
                        <div className="mt-3 flex items-center gap-4">
                          <Link href={`/admin/oportunidades/${opportunity.id}/editar`} className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline">Editar</Link>
                          <AdminDeleteButton
                            onConfirm={() => deleteOpportunity(opportunity.id)}
                            onDone={() => setOpportunities((current) => current?.filter((item) => item.id !== opportunity.id) ?? null)}
                          />
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      ) : null}

      {pendingLost ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="lost-title">
          <form
            className="w-full max-w-md rounded-[var(--radius-md)] bg-white p-5"
            onSubmit={(event) => {
              event.preventDefault()
              void move(pendingLost, 'lost', lostReason)
            }}
          >
            <h2 id="lost-title" className="font-body text-lg font-semibold">Motivo da perda</h2>
            <p className="mt-1 font-body text-sm text-[var(--color-smolka-text-muted)]">Informe o motivo para mover este card para Perdido.</p>
            <label className="mt-4 block font-body text-sm font-medium">
              Motivo
              <textarea autoFocus required className="mt-1 w-full rounded border border-black/15 px-3 py-2" rows={3} value={lostReason} onChange={(event) => setLostReason(event.target.value)} />
            </label>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" className="rounded border border-black/15 px-4 py-2 font-body text-sm" onClick={() => setPendingLost(null)}>Cancelar</button>
              <button type="submit" className="rounded bg-[var(--color-smolka-primary)] px-4 py-2 font-body text-sm font-medium text-white">Mover para Perdido</button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}
