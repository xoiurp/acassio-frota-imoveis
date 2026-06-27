import { ACASSIO } from '@/lib/constants'

const GOLD = 'var(--gold)'

const STATS = [
  { value: '+150', label: 'empreendimentos' },
  { value: '+500', label: 'clientes' },
  { value: '+8', label: 'anos' },
]

export function AboutAcassio() {
  return (
    <section style={{ background: 'var(--surface)', padding: '80px clamp(20px, 5vw, 48px)' }}>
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
              'linear-gradient(160deg, #1F4E5F 0%, #15323D 100%)',
            border: '1px solid var(--line)',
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
              color: 'var(--ink)',
              margin: '0 0 20px',
            }}
          >
            Corretor focado em resultados e relações de confiança.
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.7,
              color: 'var(--home-muted)',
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
                    color: 'var(--home-primary)',
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: 13, color: 'var(--home-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--line)',
              paddingTop: 24,
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontStyle: 'italic',
                fontSize: 28,
                color: 'var(--ink)',
              }}
            >
              {ACASSIO.name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--home-muted)', marginTop: 4 }}>
              {ACASSIO.creci}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
