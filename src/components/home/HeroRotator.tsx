'use client'

import { useEffect, useState } from 'react'

const WORDS = ['IMÓVEIS', 'LANÇAMENTOS', 'ALAVANCAGEM', 'RENTABILIDADE', 'MORADIA']

/** Título gigante do hero com palavra rotativa (troca a cada 2.8s). */
export function HeroRotator() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2800)
    return () => clearInterval(timer)
  }, [])

  return (
    <h1
      style={{
        fontFamily: 'var(--font-cormorant)',
        fontWeight: 700,
        // menor que o antigo "ACÁSSIO" p/ "RENTABILIDADE" caber em uma linha no mobile
        fontSize: 'clamp(40px, 10.5vw, 120px)',
        lineHeight: 0.92,
        letterSpacing: '0.01em',
        margin: 0,
        color: '#fff',
        mixBlendMode: 'difference',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        key={WORDS[index]}
        style={{ display: 'inline-block', animation: 'heroWordIn .55s cubic-bezier(.16,1,.3,1)' }}
      >
        {WORDS[index]}
      </span>
    </h1>
  )
}
