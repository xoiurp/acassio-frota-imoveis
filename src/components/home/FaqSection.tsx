'use client'

import { useState } from 'react'

const GOLD = '#B8893B'

const FAQS = [
  {
    q: 'Que tipos de imóveis o Acássio trabalha?',
    a: 'Lançamentos, alto padrão e imóveis para investimento, short stay e renda em Florianópolis e região.',
  },
  {
    q: 'Como funciona a análise de valorização?',
    a: 'Avalio preço de custo, modelo SPE, localização e demanda (incluindo short stay) para estimar potencial de retorno antes de você decidir.',
  },
  {
    q: 'Vocês atendem fora de Florianópolis?',
    a: 'Sim — atendo toda a região, incluindo Balneário Camboriú, São José e Grande Florianópolis.',
  },
]

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(1)

  return (
    <section style={{ background: '#100F0E', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 500,
            lineHeight: 1.05,
            color: '#F4F1EA',
            margin: '0 0 40px',
          }}
        >
          Perguntas frequentes
        </h2>

        <div style={{ borderTop: '1px solid rgba(244,241,234,0.1)' }}>
          {FAQS.map((faq, i) => {
            const isOpen = open === i
            return (
              <div key={faq.q} style={{ borderBottom: '1px solid rgba(244,241,234,0.1)' }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '24px 0',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: '#F4F1EA',
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: 'clamp(18px, 2.2vw, 22px)',
                    fontWeight: 600,
                  }}
                >
                  <span>{faq.q}</span>
                  <span style={{ color: GOLD, fontSize: 26, lineHeight: 1, flexShrink: 0 }}>
                    {isOpen ? '–' : '+'}
                  </span>
                </button>
                <div
                  style={{
                    maxHeight: isOpen ? 240 : 0,
                    overflow: 'hidden',
                    transition: 'max-height 0.35s ease',
                  }}
                >
                  <p
                    style={{
                      fontSize: 15,
                      lineHeight: 1.7,
                      color: 'rgba(244,241,234,0.6)',
                      margin: 0,
                      padding: '0 0 24px',
                      maxWidth: 720,
                    }}
                  >
                    {faq.a}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
