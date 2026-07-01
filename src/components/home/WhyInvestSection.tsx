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
    <section style={{ background: '#EEF0EF', color: '#182A33', padding: '72px clamp(20px,5vw,64px)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div
          style={{
            fontFamily: 'var(--font-hanken)',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
          }}
        >
          / Diferenciais
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 'clamp(28px,4vw,44px)',
            lineHeight: 1.1,
            color: '#182A33',
            margin: '14px 0 0',
          }}
        >
          Por que investir comigo?
        </h2>

        <div
          className="dif-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3,1fr)',
            gap: 20,
            marginTop: 36,
          }}
        >
          {DIFERENCIAIS.map((d) => (
            <div
              key={d.label}
              className="dif-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                background: '#fff',
                border: '1px solid #E7EBEB',
                borderRadius: 14,
                padding: '22px 24px',
              }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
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
                  fontFamily: 'var(--font-hanken)',
                  fontSize: 15,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: '#182A33',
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
