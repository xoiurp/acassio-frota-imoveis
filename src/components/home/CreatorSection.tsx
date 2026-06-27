import Link from 'next/link'
import { ACASSIO } from '@/lib/constants'

const GOLD = 'var(--gold)'

const POINTS = [
  {
    icon: '↗',
    title: 'Lançamentos e oportunidades',
    desc: 'Novidades em Florianópolis e região.',
  },
  {
    icon: '%',
    title: 'Investimento e valorização',
    desc: 'SPE, preço de custo e valorização na planta.',
  },
  {
    icon: '⌂',
    title: 'Short stay e Airbnb',
    desc: 'Imóveis com potencial de renda.',
  },
  {
    icon: '✦',
    title: 'Bastidores reais',
    desc: 'Visitas, obras e rotina no mercado imobiliário.',
  },
]

const POST_GRADIENTS = [
  'linear-gradient(135deg, #2d5751 0%, #15323D 100%)',
  'linear-gradient(135deg, #C7D6D6 0%, #5e9d96 100%)',
  'linear-gradient(135deg, #AD8246 0%, #15323D 100%)',
  'linear-gradient(135deg, #1b2c2a 0%, #DCE6E6 100%)',
]

export function CreatorSection() {
  return (
    <section style={{ background: 'var(--bg)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div
        className="creator-grid"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 320px 1fr',
          gap: 48,
          alignItems: 'center',
        }}
      >
        {/* Esquerda */}
        <div>
          <p
            style={{
              fontSize: 12,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: GOLD,
              marginBottom: 16,
            }}
          >
            ↗ Acompanhe no Instagram
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(26px, 3.4vw, 38px)',
              fontWeight: 500,
              lineHeight: 1.14,
              color: 'var(--ink)',
              margin: '0 0 20px',
            }}
          >
            Conteúdo, bastidores e oportunidades direto do mercado.
          </h2>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.7,
              color: 'var(--home-muted)',
              margin: '0 0 28px',
            }}
          >
            Acompanhe lançamentos, análises de investimento e os bastidores reais do dia a dia no
            mercado imobiliário de Florianópolis.
          </p>
          <Link
            href={ACASSIO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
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
            Acompanhar {ACASSIO.instagram}
          </Link>
        </div>

        {/* Centro — mockup de celular */}
        <div
          className="creator-phone"
          style={{
            background: 'var(--footer-bg)',
            borderRadius: 36,
            padding: 14,
            border: '1px solid rgba(255,255,255,0.08)',
            justifySelf: 'center',
            width: '100%',
            maxWidth: 300,
          }}
        >
          <div
            style={{
              background: 'var(--primary-900)',
              borderRadius: 24,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '16px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #AD8246, #7AA9B0)',
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#F4F1EA' }}>
                acassiofrota
              </span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 2,
                padding: 2,
              }}
            >
              {POST_GRADIENTS.map((g, i) => (
                <div key={i} style={{ aspectRatio: '1 / 1', background: g }} />
              ))}
            </div>
          </div>
        </div>

        {/* Direita — pontos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {POINTS.map((point) => (
            <div key={point.title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  border: '1px solid var(--home-primary)',
                  color: 'var(--home-primary)',
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                {point.icon}
              </span>
              <div>
                <h3
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: 'var(--ink)',
                    margin: '2px 0 4px',
                  }}
                >
                  {point.title}
                </h3>
                <p style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--home-muted)', margin: 0 }}>
                  {point.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
