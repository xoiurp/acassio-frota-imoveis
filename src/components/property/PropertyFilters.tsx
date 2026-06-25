'use client'

import { useQueryState } from 'nuqs'
import { SlidersHorizontal, X } from 'lucide-react'

const TIPOS = [
  'Apartamento',
  'Apartamento Garden',
  'Cobertura',
  'Casa',
  'Casa em Condomínio',
  'Terreno',
  'Hotel',
  'Pousada',
]

const REGIOES = [
  { label: 'Jurerê Internacional', value: 'jurere' },
  { label: 'Balneário Camboriú', value: 'balneario-camboriu' },
  { label: 'Florianópolis', value: 'florianopolis' },
  { label: 'Sambaqui', value: 'sambaqui' },
  { label: 'Canasvieiras', value: 'canasvieiras' },
]

const QUARTOS = ['1', '2', '3', '4', '5']

const ORDENACAO = [
  { label: 'Mais recentes', value: 'recente' },
  { label: 'Menor preço', value: 'preco_asc' },
  { label: 'Maior preço', value: 'preco_desc' },
  { label: 'Maior área', value: 'area_desc' },
]

export function PropertyFilters() {
  const [tipo, setTipo] = useQueryState('tipo')
  const [regiao, setRegiao] = useQueryState('regiao')
  const [quartos, setQuartos] = useQueryState('quartos')
  const [ordem, setOrdem] = useQueryState('ordem')

  const hasFilters = tipo || regiao || quartos

  const clearFilters = () => {
    setTipo(null)
    setRegiao(null)
    setQuartos(null)
    setOrdem(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[var(--color-smolka-text-muted)]">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="font-body text-xs uppercase tracking-[0.15em]">
            Filtros
          </span>
        </div>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 font-body text-xs text-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent-dark)]"
          >
            <X className="h-3 w-3" />
            Limpar
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {/* Tipo */}
        <div>
          <label className="block pb-1.5 font-body text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]">
            Tipo de imóvel
          </label>
          <select
            value={tipo ?? ''}
            onChange={(e) => setTipo(e.target.value || null)}
            className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] cursor-pointer"
          >
            <option value="">Todos</option>
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Região */}
        <div>
          <label className="block pb-1.5 font-body text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]">
            Região
          </label>
          <select
            value={regiao ?? ''}
            onChange={(e) => setRegiao(e.target.value || null)}
            className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] cursor-pointer"
          >
            <option value="">Todas</option>
            {REGIOES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Quartos */}
        <div>
          <label className="block pb-1.5 font-body text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]">
            Quartos
          </label>
          <select
            value={quartos ?? ''}
            onChange={(e) => setQuartos(e.target.value || null)}
            className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] cursor-pointer"
          >
            <option value="">Qualquer</option>
            {QUARTOS.map((q) => (
              <option key={q} value={q}>
                {q}+
              </option>
            ))}
          </select>
        </div>

        {/* Ordenação */}
        <div>
          <label className="block pb-1.5 font-body text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]">
            Ordenar por
          </label>
          <select
            value={ordem ?? 'recente'}
            onChange={(e) => setOrdem(e.target.value || null)}
            className="w-full appearance-none rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] cursor-pointer"
          >
            {ORDENACAO.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
