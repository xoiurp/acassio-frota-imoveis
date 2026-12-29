import Link from 'next/link'
import { ACASSIO } from '@/lib/constants'
import { ShareButton } from '@/components/shared/ShareButton'

const muted = 'rgba(255,255,255,0.55)'

const NAV = [
  { label: 'Imóveis', href: '/busca' },
  { label: 'Lançamentos', href: '/lancamentos' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
  { label: 'Meu Site ConectaImob', href: 'https://lancamentos.conectaimob.app.br/site/acassio-frota' },
]

const REGIOES = [
  { label: 'Centro', href: '/regioes/centro' },
  { label: 'Trindade', href: '/regioes/trindade' },
  { label: 'Agronômica', href: '/regioes/agronomica' },
  { label: 'Campeche', href: '/regioes/campeche' },
  { label: 'Jurerê', href: '/regioes/jurere' },
  { label: 'Canasvieiras', href: '/regioes/canasvieiras' },
  { label: 'Kobrasol', href: '/regioes/kobrasol' },
  { label: 'São José', href: '/regioes/sao-jose' },
  { label: 'Porto Belo', href: '/regioes/porto-belo' },
]

function ColTitle({ children }: { children: React.ReactNode }) {
  return (
    <h4
      style={{
        fontSize: 11,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.4)',
        margin: '0 0 18px',
      }}
    >
      {children}
    </h4>
  )
}

const linkStyle: React.CSSProperties = {
  fontSize: 14,
  color: muted,
  textDecoration: 'none',
  display: 'block',
  marginBottom: 12,
}

export function AcassioFooter() {
  return (
    <footer style={{ background: 'var(--footer-bg)', padding: '72px clamp(20px, 5vw, 48px) 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div
          className="footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 1fr 1fr 1.2fr',
            gap: 40,
            paddingBottom: 48,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: '0.1em',
                color: 'rgba(255,255,255,0.92)',
                marginBottom: 16,
              }}
            >
              FROTA <span style={{ color: 'var(--gold)' }}>IMÓVEIS</span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: muted, maxWidth: 280, margin: 0 }}>
              Lançamentos, alto padrão e oportunidades de investimento em Florianópolis e região.
            </p>
          </div>

          <div>
            <ColTitle>Navegação</ColTitle>
            {NAV.map((item) => (
              <Link key={item.label} href={item.href} style={linkStyle}>
                {item.label}
              </Link>
            ))}
          </div>

          <div>
            <ColTitle>Regiões</ColTitle>
            {REGIOES.map((item) => (
              <Link key={item.label} href={item.href} style={linkStyle}>
                {item.label}
              </Link>
            ))}
          </div>

          <div>
            <ColTitle>Contato</ColTitle>
            <Link
              href={ACASSIO.whatsappUrl('Olá! Vim pelo site.')}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...linkStyle, color: 'var(--gold)' }}
            >
              {ACASSIO.phone}
            </Link>
            <a href={`mailto:${ACASSIO.email}`} style={linkStyle}>
              {ACASSIO.email}
            </a>
            <span style={{ ...linkStyle, color: muted }}>{ACASSIO.location}</span>
            <Link
              href={ACASSIO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={linkStyle}
            >
              {ACASSIO.instagram}
            </Link>
          </div>
        </div>

        <div
          className="footer-bottom"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            padding: '24px 0 36px',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            fontSize: 13,
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          <span>© 2026 Frota Imóveis. Todos os direitos reservados.</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ShareButton variant="light" label="Compartilhar o site" />
            <span>{ACASSIO.creci}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
