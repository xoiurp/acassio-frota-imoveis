'use client'

import { useState } from 'react'

const GOLD = '#B8893B'
const ERROR = '#d98a6a'

type LeadType = 'whatsapp' | 'email'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LeadCapture() {
  const [type, setType] = useState<LeadType>('whatsapp')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  function switchType(next: LeadType) {
    setType(next)
    setValue('')
    setError(null)
  }

  function handleSubmit(e: React.FormEvent) {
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
    // ponytail: por ora apenas valida e mostra sucesso; a persistência/integração
    // do lead (Firestore / CRM) entra depois quando houver backend de lead público.
    setSent(true)
  }

  return (
    <section style={{ background: '#0C0B0A', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD,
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
            color: '#F4F1EA',
            margin: '0 0 18px',
          }}
        >
          Receba oportunidades antes de irem ao mercado.
        </h2>
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.7,
            color: 'rgba(244,241,234,0.6)',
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
              background: '#17140E',
              border: `1px solid ${GOLD}`,
              borderRadius: 14,
              padding: '28px 24px',
              color: '#F4F1EA',
            }}
          >
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 24, margin: 0 }}>
              Pronto! Você está na lista.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Toggle */}
            <div
              style={{
                display: 'inline-flex',
                background: 'rgba(16,15,14,0.6)',
                border: '1px solid rgba(244,241,234,0.12)',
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
                    background: type === t ? GOLD : 'transparent',
                    color: type === t ? '#100F0E' : 'rgba(244,241,234,0.7)',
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
                  background: 'rgba(16,15,14,0.6)',
                  border: `1px solid ${error ? ERROR : 'rgba(244,241,234,0.16)'}`,
                  borderRadius: 10,
                  padding: '14px 18px',
                  color: '#F4F1EA',
                  fontSize: 15,
                  fontFamily: 'var(--font-hanken)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  background: GOLD,
                  color: '#100F0E',
                  border: 'none',
                  borderRadius: 10,
                  padding: '14px 24px',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Quero receber →
              </button>
            </div>

            {error && (
              <p style={{ color: ERROR, fontSize: 13, margin: '12px 0 0' }}>{error}</p>
            )}

            <p style={{ fontSize: 12, color: 'rgba(244,241,234,0.4)', margin: '18px 0 0' }}>
              Sem spam. Você pode sair da lista quando quiser.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
