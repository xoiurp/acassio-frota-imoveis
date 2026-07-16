'use client'

import { useEffect, useState } from 'react'

const WORDS = ['imóveis', 'lançamentos', 'alavancagem', 'rentabilidade', 'moradia']

/** Linha do hero com a especialidade rotativa (troca a cada 2.8s). */
export function HeroRotator() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2800)
    return () => clearInterval(timer)
  }, [])

  return (
    <p
      style={{
        margin: '26px 0 0',
        fontSize: 'clamp(13px, 1.7vw, 17px)',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: 'rgba(244,241,234,0.75)',
      }}
    >
      Especialista em{' '}
      <span
        key={WORDS[index]}
        style={{
          display: 'inline-block',
          color: 'var(--gold-on-dark, #C79A52)',
          fontWeight: 600,
          animation: 'heroWordIn .55s cubic-bezier(.16,1,.3,1)',
        }}
      >
        {WORDS[index]}
      </span>
    </p>
  )
}
