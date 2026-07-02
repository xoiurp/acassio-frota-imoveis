'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { filterQuizMatches, type QuizAnswers } from '@/domain/property-quiz'
import { formatPrice } from '@/lib/formatters'
import { ACASSIO } from '@/lib/constants'
import type { PublicProperty } from '@/types/property'

type Opt = { value: string; label: string; desc: string }
type Step = { key: keyof QuizAnswers; question: string; options: Opt[] }

const STEPS: Step[] = [
  {
    key: 'orcamento',
    question: 'Qual faixa de investimento?',
    options: [
      { value: 'ate-500k', label: 'Até R$ 500 mil', desc: 'Studios e compactos' },
      { value: '500k-1mi', label: 'R$ 500 mil – 1 milhão', desc: '2 a 3 dormitórios' },
      { value: '1mi-3mi', label: 'R$ 1 – 3 milhões', desc: 'Alto padrão' },
      { value: 'acima-3mi', label: 'Acima de R$ 3 milhões', desc: 'Exclusivos e coberturas' },
    ],
  },
  {
    key: 'objetivo',
    question: 'O que você procura?',
    options: [
      { value: 'morar', label: 'Morar', desc: 'Qualidade de vida e localização' },
      { value: 'investir', label: 'Investir', desc: 'Valorização e patrimônio' },
      { value: 'airbnb', label: 'Airbnb / short stay', desc: 'Renda com locação por temporada' },
    ],
  },
  {
    key: 'regiao',
    question: 'Em qual região?',
    options: [
      { value: 'jurere', label: 'Jurerê Internacional', desc: 'Alto padrão e frente-mar' },
      { value: 'balneario-camboriu', label: 'Balneário Camboriú', desc: 'Verticalização e vista mar' },
      { value: 'florianopolis', label: 'Florianópolis', desc: 'Ilha e arredores' },
      { value: 'indiferente', label: 'Indiferente', desc: 'Quero ver tudo' },
    ],
  },
  {
    key: 'tipo',
    question: 'Que tipo de imóvel?',
    options: [
      { value: 'apartamento', label: 'Apartamento', desc: 'Praticidade e lazer' },
      { value: 'casa', label: 'Casa', desc: 'Espaço e privacidade' },
      { value: 'cobertura', label: 'Cobertura', desc: 'Vista e exclusividade' },
      { value: 'terreno', label: 'Terreno', desc: 'Construir do seu jeito' },
      { value: 'tanto-faz', label: 'Tanto faz', desc: 'Aberto a opções' },
    ],
  },
  {
    key: 'quartos',
    question: 'Quantos dormitórios?',
    options: [
      { value: '1', label: '1 ou mais', desc: 'Compactos e studios' },
      { value: '2', label: '2 ou mais', desc: 'Casais e famílias' },
      { value: '3', label: '3 ou mais', desc: 'Famílias' },
      { value: '4', label: '4 ou mais', desc: 'Amplo' },
    ],
  },
]

const OBJETIVO_LABEL: Record<QuizAnswers['objetivo'], string> = {
  morar: 'Morar',
  investir: 'Investir',
  airbnb: 'Airbnb',
}

const GOLD = '#E6CC9A'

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
    setAnswers((prev) => ({ ...prev, [key]: parsed }))
    if (step + 1 < STEPS.length) setStep(step + 1)
    else setDone(true)
  }

  function back() {
    if (step > 0) setStep(step - 1)
  }

  function restart() {
    setStep(0)
    setAnswers({})
    setDone(false)
    setName('')
    setWhats('')
    setLeadError(null)
    setLeadSent(false)
  }

  const matches = useMemo(
    () => (done ? filterQuizMatches(properties, answers as QuizAnswers) : []),
    [done, properties, answers],
  )

  // rótulos escolhidos, para os chips do resultado
  const chips = STEPS.map((s) => {
    const v = answers[s.key]
    return s.options.find((o) => o.value === String(v))?.label
  }).filter((x): x is string => Boolean(x))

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

  const whatsappMsg = `Olá Acássio! Fiz o quiz no site (${chips.join(', ')}) e quero ver as oportunidades que combinam com meu perfil.`

  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #1F4E5F, #15323d)',
        padding: '84px clamp(20px, 5vw, 48px)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(120% 80% at 82% 8%, rgba(173,130,70,.18), transparent 55%)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
        <div
          style={{
            fontFamily: 'var(--font-hanken)',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.3em',
            color: GOLD,
            marginBottom: 14,
          }}
        >
          DESCUBRA O IMÓVEL IDEAL
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 'clamp(28px, 4vw, 40px)',
            lineHeight: 1.06,
            color: '#fff',
            margin: 0,
          }}
        >
          Responda 5 perguntas rápidas e receba uma seleção sob medida.
        </h2>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={done ? 'result' : `step-${step}`}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {!done ? (
              <>
                {/* progresso */}
                <div style={{ maxWidth: 560, margin: '34px auto 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-hanken)',
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      color: 'rgba(255,255,255,.6)',
                      marginBottom: 10,
                    }}
                  >
                    <span>PASSO {step + 1} DE {STEPS.length}</span>
                    <span>
                      {step + 1} / {STEPS.length}
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 4, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        background: GOLD,
                        borderRadius: 4,
                        width: `${Math.round((step / STEPS.length) * 100)}%`,
                        transition: 'width .5s cubic-bezier(.2,.7,.2,1)',
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontWeight: 600,
                    fontSize: 'clamp(24px, 3.4vw, 30px)',
                    color: '#fff',
                    marginTop: 30,
                  }}
                >
                  {STEPS[step].question}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 12,
                    fontFamily: 'var(--font-hanken)',
                    fontSize: 10.5,
                    fontWeight: 600,
                    letterSpacing: '0.16em',
                    color: GOLD,
                    textTransform: 'uppercase',
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: GOLD,
                      animation: 'quizPulse 1.8s ease-out infinite',
                    }}
                  />
                  Toque para escolher
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginTop: 22 }}>
                  {STEPS[step].options.map((o, i) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => choose(o.value)}
                      className="quiz-opt"
                      style={{
                        flex: '0 1 250px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        textAlign: 'left',
                        background: 'rgba(255,255,255,.11)',
                        border: '1.5px solid rgba(230,204,154,.32)',
                        borderRadius: 14,
                        padding: '18px 20px',
                        cursor: 'pointer',
                        color: '#fff',
                      }}
                    >
                      <span
                        style={{
                          flex: 'none',
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          background: 'rgba(230,204,154,.16)',
                          border: '1.5px solid rgba(230,204,154,.5)',
                          fontFamily: 'var(--font-hanken)',
                          fontWeight: 700,
                          fontSize: 14,
                          color: GOLD,
                        }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontFamily: 'var(--font-hanken)', fontWeight: 600, fontSize: 16, color: '#fff' }}>
                          {o.label}
                        </span>
                        <span style={{ display: 'block', fontFamily: 'var(--font-hanken)', fontSize: 12.5, lineHeight: 1.5, color: 'rgba(255,255,255,.6)', marginTop: 3 }}>
                          {o.desc}
                        </span>
                      </span>
                      <span style={{ flex: 'none', color: 'rgba(230,204,154,.8)', fontSize: 18, lineHeight: 1 }}>›</span>
                    </button>
                  ))}
                </div>

                {step > 0 ? (
                  <button
                    type="button"
                    onClick={back}
                    style={{
                      display: 'inline-block',
                      marginTop: 26,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-hanken)',
                      fontSize: 12,
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      color: 'rgba(255,255,255,.6)',
                    }}
                  >
                    ← Voltar
                  </button>
                ) : null}
              </>
            ) : (
              <div
                style={{
                  maxWidth: 620,
                  margin: '36px auto 0',
                  background: 'rgba(255,255,255,.1)',
                  border: '1px solid rgba(255,255,255,.24)',
                  borderRadius: 16,
                  padding: 'clamp(24px, 4vw, 38px) clamp(20px, 3vw, 34px)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-hanken)', fontSize: 11, fontWeight: 600, letterSpacing: '0.2em', color: GOLD }}>
                  SELEÇÃO PRONTA
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontWeight: 600,
                    fontSize: 'clamp(26px, 3.6vw, 34px)',
                    color: '#fff',
                    lineHeight: 1.1,
                    marginTop: 10,
                  }}
                >
                  {matches.length > 0
                    ? `${matches.length} ${matches.length === 1 ? 'oportunidade combina' : 'oportunidades combinam'} com o seu perfil.`
                    : 'Vamos encontrar a oportunidade certa para o seu perfil.'}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 20 }}>
                  {chips.map((c) => (
                    <span
                      key={c}
                      style={{
                        fontFamily: 'var(--font-hanken)',
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#182A33',
                        background: GOLD,
                        padding: '7px 14px',
                        borderRadius: 30,
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>

                {matches.length > 0 ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                      gap: 12,
                      marginTop: 24,
                      textAlign: 'left',
                    }}
                  >
                    {matches.map((p) => (
                      <Link
                        key={p.id}
                        href={`/imovel/${p.slug}`}
                        style={{ textDecoration: 'none', color: 'inherit', borderRadius: 12, overflow: 'hidden', background: '#fff' }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.images[0] ? (
                          <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: 96, objectFit: 'cover' }} />
                        ) : (
                          <div style={{ height: 96, background: '#EAF0EF' }} />
                        )}
                        <div style={{ padding: '9px 11px' }}>
                          <div style={{ fontFamily: 'var(--font-hanken)', fontWeight: 600, fontSize: 12.5, color: '#182A33', lineHeight: 1.2 }}>
                            {p.title}
                          </div>
                          <div style={{ fontFamily: 'var(--font-hanken)', fontWeight: 500, fontSize: 12, color: '#1F4E5F', marginTop: 4 }}>
                            {formatPrice(p.price, p.priceVisible)}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : null}

                {leadSent ? (
                  <p style={{ fontFamily: 'var(--font-hanken)', fontWeight: 600, fontSize: 15, color: GOLD, marginTop: 26 }}>
                    Recebido! O Acássio vai te enviar as melhores opções.
                  </p>
                ) : (
                  <form onSubmit={sendLead} style={{ display: 'grid', gap: 10, maxWidth: 420, margin: '26px auto 0' }}>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome"
                      aria-label="Seu nome"
                      style={{ border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.1)', color: '#fff', borderRadius: 9, padding: '13px 15px', fontFamily: 'var(--font-hanken)', fontSize: 14, outline: 'none' }}
                    />
                    <input
                      type="tel"
                      value={whats}
                      onChange={(e) => setWhats(e.target.value)}
                      placeholder="Seu WhatsApp com DDD"
                      aria-label="Seu WhatsApp"
                      style={{ border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.1)', color: '#fff', borderRadius: 9, padding: '13px 15px', fontFamily: 'var(--font-hanken)', fontSize: 14, outline: 'none' }}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{ background: '#fff', color: '#1F4E5F', border: 'none', borderRadius: 8, padding: '14px 0', fontFamily: 'var(--font-hanken)', fontWeight: 700, fontSize: 14, cursor: 'pointer', opacity: submitting ? 0.6 : 1 }}
                    >
                      {submitting ? 'Enviando…' : 'Receber essas opções'}
                    </button>
                    {leadError ? <p style={{ color: '#f0b8a0', fontSize: 13, margin: 0 }}>{leadError}</p> : null}
                  </form>
                )}

                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center', marginTop: 22 }}>
                  <a
                    href={ACASSIO.whatsappUrl(whatsappMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontFamily: 'var(--font-hanken)', fontWeight: 700, fontSize: 14, color: GOLD, textDecoration: 'none' }}
                  >
                    Ver no WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={restart}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-hanken)', fontWeight: 600, fontSize: 14, color: 'rgba(255,255,255,.72)' }}
                  >
                    Refazer
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
