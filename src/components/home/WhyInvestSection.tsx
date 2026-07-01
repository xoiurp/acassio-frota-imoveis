import { Check } from 'lucide-react'

const DIFERENCIAIS = [
  'Comparação entre empreendimentos',
  'Estudo de valorização',
  'Simulação financeira',
  'Análise de fluxo',
  'Estratégia para Airbnb',
  'Acompanhamento até escritura',
]

export function WhyInvestSection() {
  return (
    <section style={{ background: 'var(--bg)', padding: '72px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div
          style={{
            font: "600 11px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: 12,
          }}
        >
          / Diferenciais
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 'clamp(28px,4vw,42px)',
            lineHeight: 1.1,
            color: '#182A33',
            margin: '0 0 32px',
          }}
        >
          Por que investir comigo?
        </h2>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
            gap: 16,
          }}
        >
          {DIFERENCIAIS.map((item) => (
            <li
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#fff',
                border: '1px solid #E4E9E9',
                borderRadius: 12,
                padding: '16px 18px',
              }}
            >
              <span
                style={{
                  display: 'flex',
                  flex: 'none',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'rgba(37,211,102,0.12)',
                  color: '#1fb558',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check size={18} strokeWidth={2.4} />
              </span>
              <span style={{ font: "500 15px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
