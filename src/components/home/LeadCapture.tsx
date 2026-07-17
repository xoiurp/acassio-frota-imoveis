'use client'

import { useState } from 'react'

const ERROR = '#d98a6a'
const OBJETIVOS = ['Morar', 'Investir', 'Airbnb'] as const

export function LeadCapture() {
  const [name, setName] = useState('')
  const [whats, setWhats] = useState('')
  const [objetivo, setObjetivo] = useState<string>('Morar')
  const [company, setCompany] = useState('') // honeypot
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim() === '') {
      setError('Informe seu nome.')
      return
    }
    if (whats.replace(/\D/g, '').length < 10) {
      setError('Informe um WhatsApp válido com DDD.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'home', name, phone: whats, objetivo, company }),
      })
      if (!res.ok) throw new Error('request failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.12)',
    border: `1px solid ${error ? ERROR : 'rgba(255,255,255,0.3)'}`,
    borderRadius: 10,
    padding: '14px 18px',
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'var(--font-hanken)',
    outline: 'none',
    width: '100%',
  }

  return (
    <section style={{ background: 'var(--home-primary)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#E6CC9A', marginBottom: 16 }}>
          Lista prioritária
        </p>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 500, lineHeight: 1.1, color: '#FFFFFF', margin: '0 0 18px' }}>
          Receba oportunidades antes de irem ao mercado.
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', margin: '0 auto 32px', maxWidth: 540 }}>
          Lançamentos selecionados, pré-vendas e imóveis de alto padrão direto com a Frota Imóveis. Deixe só seu contato.
        </p>

        {sent ? (
          <div style={{ background: 'var(--primary-900)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 14, padding: '28px 24px', color: '#FFFFFF' }}>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 24, margin: 0 }}>Pronto! Você está na lista.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 460, margin: '0 auto' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); if (error) setError(null) }}
                placeholder="Seu nome"
                aria-label="Seu nome"
                style={inputStyle}
              />
              <input
                type="tel"
                value={whats}
                onChange={(e) => { setWhats(e.target.value); if (error) setError(null) }}
                placeholder="(48) 99999-9999"
                aria-label="Seu WhatsApp"
                style={inputStyle}
              />
              <select
                value={objetivo}
                onChange={(e) => setObjetivo(e.target.value)}
                aria-label="Objetivo"
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                {OBJETIVOS.map((o) => (
                  <option key={o} value={o} style={{ color: '#182A33' }}>{o}</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={submitting}
                style={{ background: '#FFFFFF', color: 'var(--home-primary)', border: 'none', borderRadius: 10, padding: '14px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {submitting ? 'Enviando…' : 'Quero receber →'}
              </button>
            </div>

            {error && <p style={{ color: ERROR, fontSize: 13, margin: '12px 0 0' }}>{error}</p>}
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', margin: '18px 0 0' }}>
              Sem spam. Você pode sair da lista quando quiser.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
