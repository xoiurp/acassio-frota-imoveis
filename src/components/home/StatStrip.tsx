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
  const [progress, setProgress] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      started.current = true
      setProgress(1)
      return
    }

    const run = () => {
      if (started.current) return
      started.current = true
      const duration = 1400
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1)
        setProgress(easeOutCubic(t))
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) run()
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section style={{ background: '#100F0E', padding: '64px clamp(20px, 5vw, 48px)' }}>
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
                color: stat.highlight ? '#B8893B' : '#F4F1EA',
              }}
            >
              {formatValue(stat.target * progress, stat)}
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 13,
                letterSpacing: '0.04em',
                color: 'rgba(244,241,234,0.55)',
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
