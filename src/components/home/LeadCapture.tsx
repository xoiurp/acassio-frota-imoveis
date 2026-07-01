'use client'

import { useState } from 'react'

const ERROR = '#d98a6a'

type LeadType = 'whatsapp' | 'email'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LeadCapture() {
  const [type, setType] = useState<LeadType>('whatsapp')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [company, setCompany] = useState('') // honeypot

  function switchType(next: LeadType) {
    setType(next)
    setValue('')
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (type === 'email') {
      if (!EMAIL_RE.test(value.trim())) {
        setError('Informe um e-mail válido.')
        return
      }
    } else {
      const digits = value.replace(/\D/g, '')
      if (digits.length < 10) {
        setError('Informe um WhatsApp válido com DDD.')
        return
      }
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'home',
          company,
          [type === 'email' ? 'email' : 'phone']: value.trim(),
        }),
      })
      if (!res.ok) throw new Error('request failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section style={{ background: 'var(--home-primary)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: '#E6CC9A',
            marginBottom: 16,
          }}
        >
          Lista prioritária
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 42px)',
            fontWeight: 500,
            lineHeight: 1.1,
            color: '#FFFFFF',
            margin: '0 0 18px',
          }}
        >
          Receba oportunidades antes de irem ao mercado.
        </h2>
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.7,
            color: 'rgba(255,255,255,0.8)',
            margin: '0 auto 32px',
            maxWidth: 540,
          }}
        >
          Lançamentos selecionados, pré-vendas e imóveis de alto padrão direto com o Acássio. Deixe
          só seu contato.
        </p>

        {sent ? (
          <div
            style={{
              background: 'var(--primary-900)',
              border: `1px solid rgba(255,255,255,0.25)`,
              borderRadius: 14,
              padding: '28px 24px',
              color: '#FFFFFF',
            }}
          >
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 24, margin: 0 }}>
              Pronto! Você está na lista.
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
            {/* Toggle */}
            <div
              style={{
                display: 'inline-flex',
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 999,
                padding: 4,
                marginBottom: 18,
              }}
            >
              {(['whatsapp', 'email'] as LeadType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => switchType(t)}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    background: type === t ? '#FFFFFF' : 'transparent',
                    color: type === t ? 'var(--home-primary)' : 'rgba(255,255,255,0.7)',
                    transition: 'background 0.2s ease, color 0.2s ease',
                  }}
                >
                  {t === 'whatsapp' ? 'WhatsApp' : 'E-mail'}
                </button>
              ))}
            </div>

            <div
              className="lead-input-row"
              style={{ display: 'flex', gap: 12, maxWidth: 540, margin: '0 auto' }}
            >
              <input
                type={type === 'email' ? 'email' : 'tel'}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  if (error) setError(null)
                }}
                placeholder={type === 'email' ? 'seu@email.com' : '(48) 99999-9999'}
                aria-label={type === 'email' ? 'Seu e-mail' : 'Seu WhatsApp'}
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.12)',
                  border: `1px solid ${error ? ERROR : 'rgba(255,255,255,0.3)'}`,
                  borderRadius: 10,
                  padding: '14px 18px',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontFamily: 'var(--font-hanken)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: '#FFFFFF',
                  color: 'var(--home-primary)',
                  border: 'none',
                  borderRadius: 10,
                  padding: '14px 24px',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#E6CC9A')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
              >
                {submitting ? 'Enviando…' : 'Quero receber →'}
              </button>
            </div>

            {error && (
              <p style={{ color: ERROR, fontSize: 13, margin: '12px 0 0' }}>{error}</p>
            )}

            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', margin: '18px 0 0' }}>
              Sem spam. Você pode sair da lista quando quiser.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
