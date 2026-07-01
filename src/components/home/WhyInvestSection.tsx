import type { ReactNode } from 'react'

const ICON = {
  width: 21,
  height: 21,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: '#2E7D52',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

// Ícones portados do design "Diferenciais Icones.dc.html" (Claude Design).
const DIFERENCIAIS: { label: string; icon: ReactNode }[] = [
  {
    label: 'Comparação entre empreendimentos',
    icon: (
      <svg {...ICON}>
        <path d="M4 21V9l5-3v15" />
        <path d="M9 21V6l6-3v18" />
        <line x1="3" y1="21" x2="21" y2="21" />
        <line x1="6.5" y1="10" x2="6.5" y2="10.01" />
        <line x1="6.5" y1="13" x2="6.5" y2="13.01" />
        <line x1="12" y1="8" x2="12" y2="8.01" />
        <line x1="12" y1="12" x2="12" y2="12.01" />
      </svg>
    ),
  },
  {
    label: 'Estudo de valorização',
    icon: (
      <svg {...ICON}>
        <path d="M4 4v16h16" />
        <path d="M7 15l3.5-4 3 2.5L19 8" />
        <path d="M15.5 8H19v3.5" />
      </svg>
    ),
  },
  {
    label: 'Simulação financeira',
    icon: (
      <svg {...ICON}>
        <rect x="5" y="3" width="14" height="18" rx="2.5" />
        <line x1="9" y1="7" x2="15" y2="7" />
        <line x1="9" y1="12" x2="9" y2="12.01" />
        <line x1="12" y1="12" x2="12" y2="12.01" />
        <line x1="15" y1="12" x2="15" y2="12.01" />
        <line x1="9" y1="16" x2="9" y2="16.01" />
        <line x1="12" y1="16" x2="12" y2="16.01" />
        <line x1="15" y1="16" x2="15" y2="16.01" />
      </svg>
    ),
  },
  {
    label: 'Análise de fluxo',
    icon: (
      <svg {...ICON}>
        <path d="M4 8h11a3 3 0 0 1 0 6H9" />
        <path d="M7 5 4 8l3 3" />
        <path d="M17 19l3-3-3-3" />
        <path d="M20 16H9" />
      </svg>
    ),
  },
  {
    label: 'Estratégia para Airbnb',
    icon: (
      <svg {...ICON}>
        <path d="M4 11.5 12 5l8 6.5" />
        <path d="M6 10.5V20h12v-9.5" />
        <path d="M12 12.2l1 2 2.1.2-1.6 1.5.5 2.1-2-1.1-2 1.1.5-2.1L8.9 14.4l2.1-.2z" />
      </svg>
    ),
  },
  {
    label: 'Acompanhamento até escritura',
    icon: (
      <svg {...ICON}>
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v4h4" />
        <line x1="9.5" y1="12" x2="15" y2="12" />
        <line x1="9.5" y1="15" x2="15" y2="15" />
        <path d="M9.5 18.2l1.2 1.2 2.3-2.4" />
      </svg>
    ),
  },
]

export function WhyInvestSection() {
  return (
    <section style={{ background: 'var(--cream)', color: 'var(--ink)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: 16,
          }}
        >
          Diferenciais
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 500,
            lineHeight: 1.1,
            color: 'var(--ink)',
            margin: '0 0 48px',
            maxWidth: 720,
          }}
        >
          Por que investir comigo?
        </h2>

        <div
          className="dif-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
          }}
        >
          {DIFERENCIAIS.map((d) => (
            <div
              key={d.label}
              className="dif-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                background: 'var(--surface)',
                border: '1px solid #DDE2E2',
                borderRadius: 16,
                padding: 32,
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#E7F1EA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 'none',
                }}
              >
                {d.icon}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: 21,
                  fontWeight: 600,
                  lineHeight: 1.15,
                  color: 'var(--ink)',
                }}
              >
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
