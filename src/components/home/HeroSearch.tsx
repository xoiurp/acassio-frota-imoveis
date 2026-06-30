'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

type Option = { slug: string; name: string }

const PRIMARY = 'var(--home-primary)'
const BORDER = 'rgba(244,241,234,0.16)'

const selectStyle: React.CSSProperties = {
  appearance: 'none',
  width: '100%',
  background: 'rgba(16,15,14,0.35)',
  border: `1px solid ${BORDER}`,
  borderRadius: 10,
  color: '#F4F1EA',
  padding: '14px 16px',
  fontSize: 14,
  fontFamily: 'var(--font-hanken)',
  cursor: 'pointer',
  outline: 'none',
}

const QUARTOS = ['1', '2', '3', '4', '5']

export function HeroSearch({
  categories,
  regions,
}: {
  categories: Option[]
  regions: Option[]
}) {
  const router = useRouter()
  const [tipo, setTipo] = useState('')
  const [quartos, setQuartos] = useState('')
  const [regiao, setRegiao] = useState('')

  function handleSearch() {
    const params = new URLSearchParams()
    if (tipo) params.set('tipo', tipo)
    if (regiao) params.set('regiao', regiao)
    if (quartos) params.set('quartos', quartos)
    const query = params.toString()
    router.push(query ? `/busca?${query}` : '/busca')
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: 12,
        alignItems: 'end',
        width: '100%',
        maxWidth: 880,
        background: 'rgba(16,15,14,0.45)',
        backdropFilter: 'blur(14px)',
        border: `1px solid ${BORDER}`,
        borderRadius: 16,
        padding: 16,
      }}
      className="hero-search"
    >
      <Field label="Tipo">
        <select
          aria-label="Tipo de imóvel"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          style={selectStyle}
        >
          <option value="">Todos os tipos</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug} style={{ color: '#1c1813' }}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Quartos">
        <select
          aria-label="Quartos"
          value={quartos}
          onChange={(e) => setQuartos(e.target.value)}
          style={selectStyle}
        >
          <option value="">Qualquer</option>
          {QUARTOS.map((q) => (
            <option key={q} value={q} style={{ color: '#1c1813' }}>
              {q}+
            </option>
          ))}
        </select>
      </Field>

      <Field label="Região">
        <select
          aria-label="Região"
          value={regiao}
          onChange={(e) => setRegiao(e.target.value)}
          style={selectStyle}
        >
          <option value="">Todas as regiões</option>
          {regions.map((r) => (
            <option key={r.slug} value={r.slug} style={{ color: '#1c1813' }}>
              {r.name}
            </option>
          ))}
        </select>
      </Field>

      <button
        type="button"
        onClick={handleSearch}
        aria-label="Buscar imóveis"
        style={{
          gridColumn: '1 / -1',
          height: 50,
          width: '100%',
          borderRadius: 10,
          border: 'none',
          background: PRIMARY,
          color: '#F4F1EA',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: '0.02em',
          fontFamily: 'var(--font-hanken)',
          transition: 'background 0.25s ease',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--primary-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = PRIMARY)}
      >
        <Search size={18} strokeWidth={2.2} />
        Buscar
      </button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', textAlign: 'left' }}>
      <span
        style={{
          display: 'block',
          fontSize: 10,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'rgba(244,241,234,0.5)',
          marginBottom: 8,
          paddingLeft: 4,
        }}
      >
        {label}
      </span>
      {children}
    </label>
  )
}
