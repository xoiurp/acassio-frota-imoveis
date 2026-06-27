import Link from 'next/link'

const GOLD = 'var(--gold)'

const PINS = [
  { top: '24%', left: '30%' },
  { top: '40%', left: '58%' },
  { top: '58%', left: '38%' },
  { top: '66%', left: '70%' },
  { top: '34%', left: '78%' },
]

export function ValorizationSection() {
  return (
    <section style={{ background: 'var(--bg)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div
        className="valorization-grid"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        {/* Mapa placeholder estilizado */}
        <div
          style={{
            position: 'relative',
            aspectRatio: '4 / 3',
            borderRadius: 18,
            overflow: 'hidden',
            border: '1px solid var(--line)',
            background:
              'radial-gradient(120% 120% at 30% 20%, #DCE6E6 0%, #C7D6D6 100%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(24,42,51,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(24,42,51,0.06) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          {PINS.map((pin, i) => {
            const isPrimary = i % 2 === 0
            return (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  top: pin.top,
                  left: pin.left,
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  background: isPrimary ? 'var(--home-primary)' : 'var(--gold)',
                  boxShadow: isPrimary
                    ? '0 0 0 6px rgba(31,78,95,0.18)'
                    : '0 0 0 6px rgba(173,130,70,0.18)',
                }}
              />
            )
          })}
        </div>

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
            Por região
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
            Descubra imóveis com o melhor potencial de valorização.
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.7,
              color: 'var(--home-muted)',
              margin: '0 0 32px',
              maxWidth: 520,
            }}
          >
            Mapeamos lançamentos e oportunidades por bairro, com análise de preço de custo, modelo
            SPE e demanda de short stay em Florianópolis e região.
          </p>
          <Link
            href="/busca"
            style={{
              display: 'inline-block',
              background: 'var(--home-primary)',
              color: '#F4F1EA',
              padding: '14px 26px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Explorar por região →
          </Link>
        </div>
      </div>
    </section>
  )
}
