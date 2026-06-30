'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useQueryState } from 'nuqs'
import { Bed, Bath, Maximize, Search } from 'lucide-react'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'
import { applyListingFilters, PRICE_RANGES, type ListingItem, type ListingTab } from './data'

const TIPOS = listPropertyCategories()
const REGIOES = listRegions()
const QUARTOS = ['1', '2', '3', '4', '5']
const PAGE = 6

const DEFAULT_TITLES: Record<ListingTab, string> = {
  todos: 'Todos os imóveis',
  imovel: 'Imóveis disponíveis',
  empreendimento: 'Lançamentos e empreendimentos',
}

const labelStyle: React.CSSProperties = {
  font: "600 10px 'Hanken Grotesk', sans-serif",
  letterSpacing: '0.14em',
  color: '#9aa3a6',
  marginBottom: 8,
  textTransform: 'uppercase',
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  appearance: 'none',
  border: '1px solid #DDE2E2',
  borderRadius: 9,
  padding: '13px 15px',
  font: "500 14px 'Hanken Grotesk', sans-serif",
  color: '#182A33',
  background: '#fff',
  cursor: 'pointer',
  outline: 'none',
}

export type ListingResultsProps = {
  items: ListingItem[]
  /** Abas (segmented). Omita para esconder e travar numa categoria. */
  tabs?: { id: ListingTab; label: string }[]
  /** Aba inicial / categoria travada quando não há abas. */
  defaultTab?: ListingTab
  /** Mostra o filtro "Tipo de imóvel" (categorias). Lançamentos não têm categoria. */
  showTypeFilter?: boolean
  /** Título dos resultados quando não há abas. */
  resultsTitle?: string
  loadMoreLabel?: string
}

export function ListingResults({
  items,
  tabs,
  defaultTab = 'todos',
  showTypeFilter = true,
  resultsTitle,
  loadMoreLabel = 'Carregar mais ↓',
}: ListingResultsProps) {
  const [tab, setTab] = useState<ListingTab>(defaultTab)
  const [visible, setVisible] = useState(PAGE)
  const [tipo, setTipo] = useQueryState('tipo')
  const [regiao, setRegiao] = useQueryState('regiao')
  const [quartos, setQuartos] = useQueryState('quartos')
  const [preco, setPreco] = useQueryState('preco')
  const [ordem, setOrdem] = useQueryState('ordem')
  const resultsRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(
    () =>
      applyListingFilters(items, {
        tab,
        tipo: showTypeFilter ? tipo : null,
        regiao,
        quartos,
        preco,
        ordem,
      }),
    [items, tab, tipo, regiao, quartos, preco, ordem, showTypeFilter],
  )

  const shown = filtered.slice(0, visible)
  const title = tabs ? DEFAULT_TITLES[tab] : resultsTitle ?? DEFAULT_TITLES[defaultTab]

  function changeTab(id: ListingTab) {
    setTab(id)
    setVisible(PAGE)
  }

  return (
    <>
      {/* BARRA DE FILTROS (flutuante, sobre o hero) */}
      <div style={{ maxWidth: 1280, margin: '-78px auto 0', padding: '0 clamp(20px,5vw,48px)', position: 'relative', zIndex: 5 }}>
        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 26px 60px rgba(24,42,51,.16)', border: '1px solid #E4E9E9', padding: '22px clamp(16px,3vw,26px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 16, flexWrap: 'wrap' }}>
            <span style={{ font: "600 11px 'Hanken Grotesk', sans-serif", letterSpacing: '0.24em', color: '#AD8246' }}>FILTROS</span>
            {tabs ? (
              <div style={{ marginLeft: 'auto', display: 'inline-flex', gap: 4, background: '#F1F4F4', border: '1px solid #E4E9E9', borderRadius: 30, padding: 4 }}>
                {tabs.map((t) => {
                  const active = tab === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => changeTab(t.id)}
                      style={{
                        font: "600 12.5px 'Hanken Grotesk', sans-serif",
                        padding: '8px 18px',
                        borderRadius: 30,
                        cursor: 'pointer',
                        border: 'none',
                        transition: 'background .3s, color .3s',
                        background: active ? '#1F4E5F' : 'transparent',
                        color: active ? '#fff' : '#5b6770',
                      }}
                    >
                      {t.label}
                    </button>
                  )
                })}
              </div>
            ) : null}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, alignItems: 'end' }}>
            {showTypeFilter ? (
              <div>
                <div style={labelStyle}>Tipo de imóvel</div>
                <select aria-label="Tipo de imóvel" value={tipo ?? ''} onChange={(e) => setTipo(e.target.value || null)} style={selectStyle}>
                  <option value="">Todos</option>
                  {TIPOS.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
            ) : null}
            <div>
              <div style={labelStyle}>Região</div>
              <select aria-label="Região" value={regiao ?? ''} onChange={(e) => setRegiao(e.target.value || null)} style={selectStyle}>
                <option value="">Todas</option>
                {REGIOES.map((r) => (
                  <option key={r.slug} value={r.slug}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={labelStyle}>Quartos</div>
              <select aria-label="Quartos" value={quartos ?? ''} onChange={(e) => setQuartos(e.target.value || null)} style={selectStyle}>
                <option value="">Qualquer</option>
                {QUARTOS.map((q) => (
                  <option key={q} value={q}>{q}+</option>
                ))}
              </select>
            </div>
            <div>
              <div style={labelStyle}>Faixa de preço</div>
              <select aria-label="Faixa de preço" value={preco ?? ''} onChange={(e) => setPreco(e.target.value || null)} style={selectStyle}>
                {PRICE_RANGES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#1F4E5F', color: '#fff', font: "600 14px 'Hanken Grotesk', sans-serif", padding: '13px 26px', borderRadius: 9, cursor: 'pointer', height: 48, border: 'none' }}
            >
              <Search size={16} strokeWidth={2.2} />
              Buscar
            </button>
          </div>
        </div>
      </div>

      {/* RESULTADO + ORDENAÇÃO */}
      <div ref={resultsRef} style={{ maxWidth: 1280, margin: '0 auto', padding: '38px clamp(20px,5vw,48px) 6px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 26, color: '#182A33' }}>{title}</div>
          <div style={{ font: "500 13px 'Hanken Grotesk', sans-serif", color: '#76828a', marginTop: 3 }}>
            {filtered.length} resultado{filtered.length === 1 ? '' : 's'} encontrado{filtered.length === 1 ? '' : 's'}
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, font: "500 13px 'Hanken Grotesk', sans-serif", color: '#76828a' }}>
          Ordenar por
          <select value={ordem ?? 'recente'} onChange={(e) => setOrdem(e.target.value === 'recente' ? null : e.target.value)} style={{ ...selectStyle, width: 'auto', padding: '10px 15px' }}>
            <option value="recente">Mais recentes</option>
            <option value="preco_asc">Menor preço</option>
            <option value="preco_desc">Maior preço</option>
            <option value="area_desc">Maior área</option>
          </select>
        </label>
      </div>

      {/* GRID */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '22px clamp(20px,5vw,48px) 40px' }}>
        {shown.length === 0 ? (
          <p style={{ padding: '64px 0', textAlign: 'center', font: "500 15px 'Hanken Grotesk', sans-serif", color: '#76828a' }}>
            Nenhum resultado para os filtros selecionados.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 26 }}>
            {shown.map((p) => (
              <ListingCard key={p.id} item={p} />
            ))}
          </div>
        )}

        {visible < filtered.length && (
          <div style={{ textAlign: 'center', marginTop: 46 }}>
            <button
              type="button"
              onClick={() => setVisible((v) => v + PAGE)}
              className="busca-loadmore"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 9, border: '1px solid #1F4E5F', color: '#1F4E5F', font: "600 13.5px 'Hanken Grotesk', sans-serif", borderRadius: 30, padding: '14px 32px', cursor: 'pointer', background: 'transparent', transition: 'background .3s, color .3s' }}
            >
              {loadMoreLabel}
            </button>
          </div>
        )}
      </div>
    </>
  )
}

function ListingCard({ item }: { item: ListingItem }) {
  return (
    <Link
      href={item.href}
      className="busca-card"
      style={{ display: 'block', background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid #E4E9E9', textDecoration: 'none', color: 'inherit', transition: 'transform .45s cubic-bezier(.2,.7,.2,1), box-shadow .45s' }}
    >
      <div style={{ position: 'relative', aspectRatio: '3 / 2', background: '#E7ECEC' }}>
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : null}
        <span
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            background: item.badgeAccent ? '#E6CC9A' : 'rgba(20,39,48,.86)',
            color: item.badgeAccent ? '#15323d' : '#fff',
            font: "700 9.5px 'Hanken Grotesk', sans-serif",
            letterSpacing: '0.1em',
            padding: '7px 13px',
            borderRadius: 30,
            textTransform: 'uppercase',
            backdropFilter: 'blur(4px)',
          }}
        >
          {item.badge}
        </span>
      </div>
      <div style={{ padding: '18px 20px 22px' }}>
        <div style={{ font: "500 11px 'Hanken Grotesk', sans-serif", letterSpacing: '0.08em', color: '#9aa3a6', textTransform: 'uppercase' }}>{item.loc}</div>
        <h3 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 22, lineHeight: 1.18, marginTop: 8, minHeight: 52, color: '#182A33' }}>{item.title}</h3>
        <div style={{ font: "700 20px 'Hanken Grotesk', sans-serif", color: '#182A33', marginTop: 6 }}>
          {item.prefix ? <span style={{ font: "500 12px 'Hanken Grotesk', sans-serif", color: '#9aa3a6' }}>{item.prefix}</span> : null}
          {item.price}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 16, paddingTop: 15, borderTop: '1px solid #EDF0F0', font: "500 12.5px 'Hanken Grotesk', sans-serif", color: '#5b6770', flexWrap: 'wrap' }}>
          {item.beds ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Bed size={17} stroke="#1F4E5F" strokeWidth={1.7} />{item.beds}</span>
          ) : null}
          {item.baths ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Bath size={17} stroke="#1F4E5F" strokeWidth={1.7} />{item.baths}</span>
          ) : null}
          {item.area ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Maximize size={17} stroke="#1F4E5F" strokeWidth={1.7} />{item.area}</span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
