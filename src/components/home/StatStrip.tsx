'use client'

import { useEffect, useRef, useState } from 'react'

type Stat = {
  target: number
  prefix?: string
  suffix: string
  label: string
  highlight: boolean
}

const STATS: Stat[] = [
  { target: 8, prefix: '+', suffix: ' anos', label: 'de experiência', highlight: true },
  { target: 500, prefix: '+', suffix: '', label: 'clientes atendidos', highlight: true },
  { target: 150, prefix: '+', suffix: '', label: 'empreendimentos', highlight: true },
  { target: 7.5, prefix: 'R$ ', suffix: ' mi+', label: 'ticket de alto padrão', highlight: false },
]

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function formatValue(value: number, stat: Stat): string {
  const isDecimal = stat.target % 1 !== 0
  const num = isDecimal
    ? value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : Math.round(value).toLocaleString('pt-BR')
  return `${stat.prefix ?? ''}${num}${stat.suffix}`
}

export function StatStrip() {
  const ref = useRef<HTMLDivElement>(null)
  // Padrão = 1 → SSR e no-JS renderizam os valores FINAIS corretos.
  // O count-up roda no mount (de 0 ao alvo) só como enriquecimento.
  const [progress, setProgress] = useState(1)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return // mantém os valores finais, sem animar

    setProgress(0)
    const duration = 1400
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      setProgress(easeOutCubic(t))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [])

  return (
    <section style={{ background: 'var(--surface)', padding: '64px clamp(20px, 5vw, 48px)' }}>
      <div
        ref={ref}
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 24,
        }}
        className="stat-strip-grid"
      >
        {STATS.map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: 44,
                fontWeight: 600,
                lineHeight: 1.05,
                color: stat.highlight ? 'var(--home-primary)' : 'var(--ink)',
              }}
            >
              {formatValue(stat.target * progress, stat)}
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 13,
                letterSpacing: '0.04em',
                color: 'var(--home-muted)',
              }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
