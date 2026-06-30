import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

/**
 * Header das subpáginas — versão clara (paleta Bruma) do header da home
 * (AcassioHero). Sticky e sólido porque as subpáginas têm fundo claro, sem o
 * vídeo do hero. Mantém wordmark, links e a pílula de WhatsApp da home.
 */
const NAV = [
  { label: 'Imóveis', href: '/busca' },
  { label: 'Lançamentos', href: '/lancamentos' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
]

export function AcassioNav() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          maxWidth: 1200,
          margin: '0 auto',
          padding: '18px clamp(20px, 5vw, 48px)',
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(14px, 4.2vw, 22px)',
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: 'var(--ink)',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          ACÁSSIO <span style={{ color: 'var(--gold)' }}>FROTA</span>
        </Link>

        <div className="hero-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              style={{
                fontSize: 13,
                letterSpacing: '0.06em',
                color: 'var(--home-muted)',
                textDecoration: 'none',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          href={ACASSIO.whatsappUrl('Olá Acássio! Vim pelo site e gostaria de conversar.')}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--gold)',
            color: 'var(--ink)',
            padding: '11px 18px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <MessageCircle size={16} strokeWidth={2.2} />
          {ACASSIO.phone}
        </Link>
      </nav>
    </header>
  )
}
