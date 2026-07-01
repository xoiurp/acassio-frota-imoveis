'use client'

import { useState, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { filterQuizMatches, type QuizAnswers } from '@/domain/property-quiz'
import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'

type Step = { key: keyof QuizAnswers; label: string; options: { value: string; label: string }[] }

const STEPS: Step[] = [
  { key: 'orcamento', label: 'Quanto pretende investir?', options: [
    { value: 'ate-500k', label: 'Até R$ 500 mil' },
    { value: '500k-1mi', label: 'R$ 500 mil – 1 milhão' },
    { value: '1mi-3mi', label: 'R$ 1 – 3 milhões' },
    { value: 'acima-3mi', label: 'Acima de R$ 3 milhões' },
  ] },
  { key: 'objetivo', label: 'Qual o seu objetivo?', options: [
    { value: 'morar', label: 'Morar' },
    { value: 'investir', label: 'Investir' },
    { value: 'airbnb', label: 'Airbnb / short stay' },
  ] },
  { key: 'regiao', label: 'Região de interesse?', options: [
    { value: 'jurere', label: 'Jurerê Internacional' },
    { value: 'balneario-camboriu', label: 'Balneário Camboriú' },
    { value: 'florianopolis', label: 'Florianópolis' },
    { value: 'indiferente', label: 'Indiferente' },
  ] },
  { key: 'tipo', label: 'Que tipo de imóvel?', options: [
    { value: 'apartamento', label: 'Apartamento' },
    { value: 'casa', label: 'Casa' },
    { value: 'cobertura', label: 'Cobertura' },
    { value: 'terreno', label: 'Terreno' },
    { value: 'tanto-faz', label: 'Tanto faz' },
  ] },
  { key: 'quartos', label: 'Quantos dormitórios?', options: [
    { value: '1', label: '1 ou mais' },
    { value: '2', label: '2 ou mais' },
    { value: '3', label: '3 ou mais' },
    { value: '4', label: '4 ou mais' },
  ] },
]

const OBJETIVO_LABEL: Record<QuizAnswers['objetivo'], string> = {
  morar: 'Morar',
  investir: 'Investir',
  airbnb: 'Airbnb',
}

const card: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 14, padding: '14px 18px',
  font: "600 15px var(--font-hanken),sans-serif", color: '#fff', cursor: 'pointer', textAlign: 'left',
}

export function PropertyQuiz({ properties }: { properties: PublicProperty[] }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({})
  const [done, setDone] = useState(false)
  const [name, setName] = useState('')
  const [whats, setWhats] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [leadError, setLeadError] = useState<string | null>(null)
  const [leadSent, setLeadSent] = useState(false)

  function choose(value: string) {
    const key = STEPS[step].key
    const parsed = key === 'quartos' ? (Number(value) as QuizAnswers['quartos']) : value
    const next = { ...answers, [key]: parsed }
    setAnswers(next)
    if (step + 1 < STEPS.length) setStep(step + 1)
    else setDone(true)
  }

  const matches = useMemo(
    () => (done ? filterQuizMatches(properties, answers as QuizAnswers) : []),
    [done, properties, answers],
  )

  async function sendLead(e: React.FormEvent) {
    e.preventDefault()
    if (whats.replace(/\D/g, '').length < 10) {
      setLeadError('Informe um WhatsApp válido com DDD.')
      return
    }
    setLeadError(null)
    setSubmitting(true)
    const a = answers as QuizAnswers
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'quiz',
          name,
          phone: whats,
          objetivo: OBJETIVO_LABEL[a.objetivo],
          message: `Perfil do quiz — orçamento: ${a.orcamento}, região: ${a.regiao}, tipo: ${a.tipo}, dorms: ${a.quartos}+`,
        }),
      })
      if (!res.ok) throw new Error('request failed')
      setLeadSent(true)
    } catch {
      setLeadError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  function restart() {
    setStep(0)
    setAnswers({})
    setDone(false)
    setName('')
    setWhats('')
    setLeadSent(false)
  }

  return (
    <section style={{ background: 'radial-gradient(60% 55% at 50% 0%, rgba(173,130,70,0.18), transparent 70%), linear-gradient(160deg, var(--home-primary), var(--primary-900))', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ font: "600 11px var(--font-hanken),sans-serif", letterSpacing: '0.3em', textTransform: 'uppercase', color: '#E6CC9A', marginBottom: 12 }}>
          / Ferramenta
        </div>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(28px,4vw,42px)', lineHeight: 1.1, color: '#fff', margin: '0 0 8px' }}>
          Descubra o imóvel ideal
        </h2>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={done ? 'result' : `step-${step}`}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
        {!done ? (
          <>
            <p style={{ font: "500 13px var(--font-hanken),sans-serif", color: 'rgba(255,255,255,0.6)', margin: '0 0 24px' }}>
              Pergunta {step + 1} de {STEPS.length}
            </p>
            <h3 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, color: '#fff', margin: '0 0 18px' }}>
              {STEPS[step].label}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {STEPS[step].options.map((o) => (
                <button key={o.value} type="button" onClick={() => choose(o.value)} style={card}>
                  {o.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p style={{ font: "500 15px/1.6 var(--font-hanken),sans-serif", color: 'rgba(255,255,255,0.9)', margin: '4px 0 24px' }}>
              Com base no seu perfil, estes são os melhores empreendimentos.
            </p>
            {matches.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.7)' }}>Ainda não temos um imóvel publicado que bata 100% com o perfil — deixe seu contato que o Acássio busca a oportunidade certa.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
                {matches.map((p) => (
                  <Link key={p.id} href={`/imovel/${p.slug}`} style={{ textDecoration: 'none', color: 'inherit', border: '1px solid #E4E9E9', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.images[0] ? <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: 120, objectFit: 'cover' }} /> : <div style={{ height: 120, background: '#EAF0EF' }} />}
                    <div style={{ padding: '10px 12px' }}>
                      <div style={{ font: "600 13px var(--font-hanken),sans-serif", color: '#182A33' }}>{p.title}</div>
                      <div style={{ font: "500 12px var(--font-hanken),sans-serif", color: '#1F4E5F', marginTop: 4 }}>{formatPrice(p.price, p.priceVisible)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {leadSent ? (
              <p style={{ font: "600 15px var(--font-hanken),sans-serif", color: '#1fb558' }}>Recebido! O Acássio vai te enviar as melhores opções.</p>
            ) : (
              <form onSubmit={sendLead} style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" style={{ background: '#fff', color: '#182A33', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 9, padding: '13px 15px', font: "500 14px var(--font-hanken),sans-serif" }} />
                <input type="tel" value={whats} onChange={(e) => setWhats(e.target.value)} placeholder="Seu WhatsApp com DDD" aria-label="Seu WhatsApp" style={{ background: '#fff', color: '#182A33', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 9, padding: '13px 15px', font: "500 14px var(--font-hanken),sans-serif" }} />
                <button type="submit" disabled={submitting} style={{ background: '#fff', color: 'var(--home-primary)', border: 'none', borderRadius: 9, padding: '13px 0', font: "700 14px var(--font-hanken),sans-serif", cursor: 'pointer', opacity: submitting ? 0.6 : 1 }}>
                  {submitting ? 'Enviando…' : 'Receber essas opções'}
                </button>
                {leadError ? <p style={{ color: '#d98a6a', fontSize: 13, margin: 0 }}>{leadError}</p> : null}
              </form>
            )}

            <button
              type="button"
              onClick={restart}
              style={{ display: 'block', marginTop: 18, background: 'none', border: 'none', padding: 0, color: 'rgba(255,255,255,0.6)', font: "500 13px var(--font-hanken),sans-serif", cursor: 'pointer', textDecoration: 'underline' }}
            >
              ↺ Refazer o quiz
            </button>
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
