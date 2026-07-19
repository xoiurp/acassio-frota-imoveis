'use client'

import { useState } from 'react'

const GOLD = '#AD8246'
const INK = '#182A33'
const ERROR = '#d98a6a'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Captura de lead da landing de lançamento → /api/lead (mesmo pipeline do
 *  site: cria cliente com tags lead-site/novo). Prioriza e-mail. Folha client. */
export function LeadFormLancamento({
  source,
  titulo,
  descricao,
}: {
  source: string
  titulo: string
  descricao: string
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('') // honeypot
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim() === '') return setError('Informe seu nome.')
    if (!EMAIL_RE.test(email.trim())) return setError('Informe um e-mail válido.')
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: source || 'lancamento', name, email, company }),
      })
      if (!res.ok) throw new Error('failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.1)',
    border: `1px solid ${error ? ERROR : 'rgba(255,255,255,0.28)'}`,
    borderRadius: 10,
    padding: '14px 18px',
    color: '#fff',
    fontSize: 15,
    fontFamily: 'var(--font-dm-sans), sans-serif',
    outline: 'none',
    width: '100%',
  }

  return (
    <section style={{ background: INK, padding: 'clamp(56px,8vw,96px) 24px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 'clamp(28px,4vw,44px)', fontWeight: 600, lineHeight: 1.1, color: '#fff', margin: '0 0 14px' }}>
          {titulo || 'Receba a apresentação completa'}
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', margin: '0 auto 30px', maxWidth: 480 }}>
          {descricao || 'Deixe seu contato e enviamos plantas, valores e condições deste lançamento.'}
        </p>

        {sent ? (
          <div style={{ border: '1px solid rgba(255,255,255,0.25)', borderRadius: 14, padding: '26px 24px', color: '#fff' }}>
            <p style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 24, margin: 0 }}>
              Pronto! Em breve entramos em contato.
            </p>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 440, margin: '0 auto' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); if (error) setError(null) }}
                placeholder="Seu nome"
                aria-label="Seu nome"
                style={inputStyle}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (error) setError(null) }}
                placeholder="Seu melhor e-mail"
                aria-label="Seu e-mail"
                style={inputStyle}
              />
              <button
                type="submit"
                disabled={submitting}
                style={{ background: GOLD, color: '#fff', border: 'none', borderRadius: 10, padding: '15px 24px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
              >
                {submitting ? 'Enviando…' : 'Quero receber →'}
              </button>
            </div>
            {error && <p style={{ color: ERROR, fontSize: 13, margin: '12px 0 0' }}>{error}</p>}
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', margin: '18px 0 0' }}>
              Sem spam. Seus dados ficam só com a Frota Imóveis.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
