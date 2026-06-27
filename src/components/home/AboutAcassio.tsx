import { ACASSIO } from '@/lib/constants'

const GOLD = '#B8893B'

const STATS = [
  { value: '+150', label: 'empreendimentos' },
  { value: '+500', label: 'clientes' },
  { value: '+8', label: 'anos' },
]

export function AboutAcassio() {
  return (
    <section style={{ background: '#0C0B0A', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div
        className="about-grid"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '420px 1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        {/* Foto editorial placeholder */}
        <div
          style={{
            aspectRatio: '3 / 4',
            borderRadius: 18,
            background:
              'linear-gradient(160deg, #2a2620 0%, #17140E 55%, #0d0c0b 100%)',
            border: '1px solid rgba(244,241,234,0.08)',
          }}
        />

        <div>
          <p
            style={{
              fontSize: 12,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD,
              marginBottom: 16,
            }}
          >
            Sobre Acássio
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 500,
              lineHeight: 1.12,
              color: '#F4F1EA',
              margin: '0 0 20px',
            }}
          >
            Corretor focado em resultados e relações de confiança.
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.7,
              color: 'rgba(244,241,234,0.65)',
              margin: '0 0 36px',
              maxWidth: 600,
            }}
          >
            Atuo em Florianópolis e região com lançamentos, alto padrão e imóveis para investimento,
            short stay e oportunidades com potencial de valorização. Meu objetivo é ajudar você a
            fazer uma escolha inteligente, alinhada ao seu momento de vida e aos seus objetivos.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 48,
              flexWrap: 'wrap',
              marginBottom: 36,
            }}
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <div
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: 34,
                    fontWeight: 600,
                    color: '#B8893B',
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(244,241,234,0.55)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(244,241,234,0.1)',
              paddingTop: 24,
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontStyle: 'italic',
                fontSize: 28,
                color: '#F4F1EA',
              }}
            >
              {ACASSIO.name}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(244,241,234,0.5)', marginTop: 4 }}>
              {ACASSIO.creci}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
