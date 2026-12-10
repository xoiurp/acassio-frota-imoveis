'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MessageCircle, AtSign, Mail } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'
import { listRegions } from '@/lib/repositories/regions.repository'

const REGIOES = listRegions()

const cardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  background: '#fff',
  border: '1px solid #E4E9E9',
  borderRadius: 14,
  padding: '16px 18px',
  textDecoration: 'none',
  color: 'inherit',
  transition: 'border-color .3s, box-shadow .3s',
}

const iconWrap: React.CSSProperties = {
  width: 42,
  height: 42,
  borderRadius: '50%',
  background: '#EAF0EF',
  color: '#1F4E5F',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 'none',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  font: "600 10px 'Hanken Grotesk',sans-serif",
  letterSpacing: '0.16em',
  color: '#9aa3a6',
  textTransform: 'uppercase',
  marginBottom: 8,
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  appearance: 'none',
  border: '1px solid #DDE2E2',
  borderRadius: 9,
  padding: '13px 15px',
  font: "500 14px 'Hanken Grotesk',sans-serif",
  color: '#182A33',
  background: '#fff',
  outline: 'none',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ERROR = '#b3261e'

export function ContactPanel() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', region: '', message: '', company: '' })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    const phone = form.phone.trim()
    if (name === '') {
      setError('Informe seu nome.')
      return
    }
    if (email === '' && phone === '') {
      setError('Informe seu e-mail ou WhatsApp para receber retorno.')
      return
    }
    if (email !== '' && !EMAIL_RE.test(email)) {
      setError('Informe um e-mail válido.')
      return
    }
    if (phone !== '' && phone.replace(/\D/g, '').length < 10) {
      setError('Informe um WhatsApp válido com DDD.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contato',
          name,
          email: email || undefined,
          phone: phone || undefined,
          message: form.message,
          region: form.region,
          company: form.company,
        }),
      })
      if (!res.ok) throw new Error('request failed')
      // lead gravado no CRM — só agora abre o WhatsApp com a mensagem pronta
      setSent(true)
      const msg = `Olá! Meu nome é ${name}. ${form.message}${
        form.region ? ` (Região de interesse: ${form.region})` : ''
      }`
      window.open(ACASSIO.whatsappUrl(msg), '_blank', 'noopener,noreferrer')
    } catch {
      // sem registro no CRM, não abre o WhatsApp: o visitante precisa saber
      setError('Não foi possível enviar agora. Tente novamente ou fale direto no WhatsApp ao lado.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section style={{ background: 'var(--bg)', padding: '64px clamp(20px,5vw,48px) 84px' }}>
      <div
        className="contact-panel-grid"
        style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 44, alignItems: 'start' }}
      >
        {/* MÉTODOS */}
        <div>
          <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>/ FALE COMIGO</div>
          <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(26px,3.6vw,34px)', lineHeight: 1.1, color: '#182A33', margin: '0 0 14px' }}>
            Atendimento direto, sem intermediários.
          </h2>
          <p style={{ font: "400 14.5px/1.7 'Hanken Grotesk',sans-serif", color: '#5b6770', margin: '0 0 26px', maxWidth: 420 }}>
            Me chame pelo canal que preferir. Respondo pessoalmente e ajudo você a encontrar o imóvel certo em Florianópolis e região.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link href={ACASSIO.whatsappUrl('Olá! Vim pelo site e gostaria de conversar.')} target="_blank" rel="noopener noreferrer" className="contact-method" style={cardStyle}>
              <span style={{ ...iconWrap, background: 'rgba(37,211,102,.12)', color: '#1fb558' }}><MessageCircle size={20} strokeWidth={2} /></span>
              <span>
                <span style={labelStyle}>WhatsApp</span>
                <span style={{ font: "600 15px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>{ACASSIO.phone}</span>
              </span>
            </Link>
            <Link href={ACASSIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="contact-method" style={cardStyle}>
              <span style={iconWrap}><AtSign size={20} strokeWidth={2} /></span>
              <span>
                <span style={labelStyle}>Instagram</span>
                <span style={{ font: "600 15px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>{ACASSIO.instagram}</span>
              </span>
            </Link>
            <a href={`mailto:${ACASSIO.email}`} className="contact-method" style={cardStyle}>
              <span style={iconWrap}><Mail size={20} strokeWidth={2} /></span>
              <span>
                <span style={labelStyle}>E-mail</span>
                <span style={{ font: "600 15px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>{ACASSIO.email}</span>
              </span>
            </a>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26, paddingTop: 22, borderTop: '1px solid #E4E9E9' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sobre/acassio.jpg" alt={ACASSIO.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 18%', flex: 'none' }} />
            <div>
              <div style={{ font: "600 14px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>{ACASSIO.name}</div>
              <div style={{ font: "500 11px 'Hanken Grotesk',sans-serif", color: '#9aa3a6', letterSpacing: '0.06em' }}>{ACASSIO.creci} · {ACASSIO.location}</div>
            </div>
          </div>
        </div>

        {/* FORMULÁRIO */}
        <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #E4E9E9', borderRadius: 18, padding: 'clamp(22px,3vw,32px)', boxShadow: '0 26px 56px rgba(24,42,51,.10)' }}>
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />
          <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.2em', color: '#AD8246', marginBottom: 6 }}>ENVIE UMA MENSAGEM</div>
          <div style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, color: '#182A33', marginBottom: 20 }}>Conte o que você procura</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label htmlFor="c-name" style={labelStyle}>Nome completo</label>
              <input id="c-name" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Seu nome" style={inputStyle} />
            </div>
            <div>
              <label htmlFor="c-email" style={labelStyle}>E-mail</label>
              <input id="c-email" type="email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); if (error) setError(null) }} placeholder="seu@email.com" style={inputStyle} />
            </div>
            <div>
              <label htmlFor="c-phone" style={labelStyle}>WhatsApp</label>
              <input id="c-phone" type="tel" value={form.phone} onChange={(e) => { setForm({ ...form, phone: e.target.value }); if (error) setError(null) }} placeholder="(48) 99999-9999" style={inputStyle} />
              <p style={{ font: "400 11.5px 'Hanken Grotesk',sans-serif", color: '#9aa3a6', margin: '6px 0 0' }}>
                Informe e-mail ou WhatsApp — ao menos um dos dois, para receber retorno.
              </p>
            </div>
            <div>
              <label htmlFor="c-region" style={labelStyle}>Região de interesse</label>
              <select id="c-region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="">Selecione uma região</option>
                {REGIOES.map((r) => (
                  <option key={r.slug} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-message" style={labelStyle}>Mensagem</label>
              <textarea id="c-message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Conte um pouco sobre o que procura..." style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            {error ? (
              <p role="alert" style={{ font: "500 12.5px 'Hanken Grotesk',sans-serif", color: ERROR, margin: 0 }}>{error}</p>
            ) : null}
            {sent ? (
              <p style={{ font: "500 12.5px 'Hanken Grotesk',sans-serif", color: '#1F4E5F', background: '#EAF0EF', borderRadius: 8, padding: '10px 12px', margin: 0 }}>
                Contato registrado! Abrimos o WhatsApp com a sua mensagem pronta.
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="contact-submit"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, background: '#25D366', color: '#fff', font: "700 14.5px 'Hanken Grotesk',sans-serif", padding: '15px 0', borderRadius: 10, border: 'none', cursor: 'pointer', transition: 'background .3s, transform .3s', opacity: submitting ? 0.6 : 1 }}
            >
              <MessageCircle size={18} strokeWidth={2.2} />
              {submitting ? 'Enviando…' : 'Enviar pelo WhatsApp'}
            </button>
            <p style={{ font: "400 11.5px 'Hanken Grotesk',sans-serif", color: '#9aa3a6', textAlign: 'center', margin: 0 }}>
              Ao enviar, registramos seu contato e abrimos o WhatsApp com a sua mensagem pronta.
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
