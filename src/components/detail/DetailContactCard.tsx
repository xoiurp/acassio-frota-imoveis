'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

export type DetailContactCardProps = {
  eyebrow: string
  title: string
  text: string
  whatsappHref: string
  secondaryLabel?: string
  secondaryHref?: string
  /** Quando presente, o botão secundário abre um formulário de lead
   *  (POST /api/lead) em vez de linkar — usado no "Agendar visita". */
  leadSource?: string
  /** Contexto do pedido (ex.: título do imóvel) — vai na mensagem do lead. */
  leadContext?: string
  /** Contato pedido no formulário: 'phone' (visita) ou 'email' (apresentação). */
  leadContact?: 'phone' | 'email'
}

const ERROR = '#d98a6a'

const inputStyle: React.CSSProperties = {
  width: '100%',
  border: '1px solid #DDE2E2',
  borderRadius: 10,
  padding: '12px 14px',
  font: "400 14px 'Hanken Grotesk',sans-serif",
  color: '#182A33',
  outline: 'none',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type LeadMode = 'phone' | 'email'

const MODE_CONFIG: Record<
  LeadMode,
  { objetivo: string; submit: string; success: string; placeholder: string; aria: string; inputType: string }
> = {
  phone: {
    objetivo: 'Agendar visita',
    submit: 'Solicitar visita',
    success: 'Pedido recebido! Entramos em contato para combinar o melhor dia e horário da sua visita.',
    placeholder: 'WhatsApp — (48) 99999-9999',
    aria: 'Seu WhatsApp',
    inputType: 'tel',
  },
  email: {
    objetivo: 'Receber apresentação',
    submit: 'Receber apresentação',
    success: 'Perfeito! Enviaremos a apresentação completa para o seu e-mail em instantes.',
    placeholder: 'Seu melhor e-mail',
    aria: 'Seu e-mail',
    inputType: 'email',
  },
}

function LeadForm({ source, context, mode }: { source: string; context?: string; mode: LeadMode }) {
  const cfg = MODE_CONFIG[mode]
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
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
    if (mode === 'phone' && contact.replace(/\D/g, '').length < 10) {
      setError('Informe um WhatsApp válido com DDD.')
      return
    }
    if (mode === 'email' && !EMAIL_RE.test(contact.trim())) {
      setError('Informe um e-mail válido.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          name,
          phone: mode === 'phone' ? contact : undefined,
          email: mode === 'email' ? contact : undefined,
          objetivo: cfg.objetivo,
          message: [context, message.trim()].filter(Boolean).join(' — '),
          company,
        }),
      })
      if (!res.ok) throw new Error('request failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente pelo WhatsApp acima.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div
        style={{
          marginTop: 12,
          background: '#EAF0EF',
          border: '1px solid #DDE2E2',
          borderRadius: 10,
          padding: '16px 18px',
          font: "500 13.5px/1.6 'Hanken Grotesk',sans-serif",
          color: '#1F4E5F',
        }}
      >
        {cfg.success}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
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
      <input
        type="text"
        value={name}
        onChange={(e) => { setName(e.target.value); if (error) setError(null) }}
        placeholder="Seu nome"
        aria-label="Seu nome"
        style={inputStyle}
      />
      <input
        type={cfg.inputType}
        value={contact}
        onChange={(e) => { setContact(e.target.value); if (error) setError(null) }}
        placeholder={cfg.placeholder}
        aria-label={cfg.aria}
        style={inputStyle}
      />
      {mode === 'phone' ? (
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Dia e horário de preferência (opcional)"
          aria-label="Dia e horário de preferência"
          rows={2}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      ) : null}
      {error ? (
        <p style={{ color: ERROR, font: "500 12.5px 'Hanken Grotesk',sans-serif", margin: 0 }}>{error}</p>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        style={{
          border: 'none',
          background: '#1F4E5F',
          color: '#fff',
          font: "600 14px 'Hanken Grotesk',sans-serif",
          padding: '13px 24px',
          borderRadius: 10,
          cursor: 'pointer',
          opacity: submitting ? 0.6 : 1,
        }}
      >
        {submitting ? 'Enviando…' : cfg.submit}
      </button>
    </form>
  )
}

/** Card de contato lateral sticky — WhatsApp verde + mini-perfil do Acássio. */
export function DetailContactCard({
  eyebrow,
  title,
  text,
  whatsappHref,
  secondaryLabel,
  secondaryHref,
  leadSource,
  leadContext,
  leadContact = 'phone',
}: DetailContactCardProps) {
  const [formOpen, setFormOpen] = useState(false)

  return (
    <aside style={{ position: 'sticky', top: 24 }}>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E4E9E9',
          borderRadius: 18,
          padding: '28px 26px',
          boxShadow: '0 26px 60px rgba(24,42,51,.12)',
        }}
      >
        <div
          style={{
            font: "700 10px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#AD8246',
            marginBottom: 12,
          }}
        >
          {eyebrow}
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 28,
            lineHeight: 1.08,
            color: '#182A33',
            margin: 0,
          }}
        >
          {title}
        </h3>
        <p
          style={{
            font: "400 14px/1.65 'Hanken Grotesk',sans-serif",
            color: '#5b6770',
            margin: '14px 0 22px',
          }}
        >
          {text}
        </p>

        <Link
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            background: '#25D366',
            color: '#fff',
            font: "700 15px 'Hanken Grotesk',sans-serif",
            padding: '15px 24px',
            borderRadius: 10,
            textDecoration: 'none',
          }}
        >
          <MessageCircle size={18} strokeWidth={2.2} />
          Falar pelo WhatsApp
        </Link>

        {leadSource && secondaryLabel ? (
          <>
            <button
              type="button"
              onClick={() => setFormOpen((v) => !v)}
              aria-expanded={formOpen}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                width: '100%',
                background: formOpen ? '#1F4E5F' : 'transparent',
                border: '1px solid #1F4E5F',
                color: formOpen ? '#fff' : '#1F4E5F',
                font: "600 14px 'Hanken Grotesk',sans-serif",
                padding: '13px 24px',
                borderRadius: 10,
                marginTop: 12,
                cursor: 'pointer',
              }}
            >
              {secondaryLabel}
            </button>
            {formOpen ? (
              <LeadForm source={leadSource} context={leadContext} mode={leadContact} />
            ) : null}
          </>
        ) : secondaryLabel && secondaryHref ? (
          <Link
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              border: '1px solid #1F4E5F',
              color: '#1F4E5F',
              font: "600 14px 'Hanken Grotesk',sans-serif",
              padding: '13px 24px',
              borderRadius: 10,
              textDecoration: 'none',
              marginTop: 12,
            }}
          >
            {secondaryLabel}
          </Link>
        ) : null}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 13,
            marginTop: 24,
            paddingTop: 22,
            borderTop: '1px solid #EDF0F0',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sobre/acassio.jpg"
            alt={ACASSIO.name}
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              objectFit: 'cover',
              objectPosition: 'center 25%',
              display: 'block',
            }}
          />
          <div>
            <div
              style={{
                font: "600 14px 'Hanken Grotesk',sans-serif",
                color: '#182A33',
              }}
            >
              {ACASSIO.name}
            </div>
            <div
              style={{
                font: "500 11.5px 'Hanken Grotesk',sans-serif",
                color: '#9aa3a6',
                marginTop: 2,
              }}
            >
              {ACASSIO.creci}
            </div>
          </div>
        </div>

        <p
          style={{
            font: "500 11.5px 'Hanken Grotesk',sans-serif",
            color: '#9aa3a6',
            margin: '16px 0 0',
            textAlign: 'center',
          }}
        >
          Atendimento de seg. a sáb., 9h–19h
        </p>
      </div>
    </aside>
  )
}
