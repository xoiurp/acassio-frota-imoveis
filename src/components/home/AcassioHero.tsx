import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'
import { HeroSearch } from './HeroSearch'
import { HeroVideo } from './HeroVideo'

type Option = { slug: string; name: string }

const HERO_VIDEO =
  'https://pub-20995048aa2d46c3ba1687151d70c8a1.r2.dev/hero/hero-acassio-floripa-trim.mp4'
const HERO_POSTER =
  'https://pub-20995048aa2d46c3ba1687151d70c8a1.r2.dev/hero/hero-acassio-floripa-trim-poster.jpg'

const NAV = [
  { label: 'Imóveis', href: '/busca' },
  { label: 'Lançamentos', href: '/lancamentos' },
  { label: 'Regiões', href: '/busca' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
]

const HERO_GRADIENT =
  'linear-gradient(180deg,#c9b89c 0%,#d8c5a2 24%,#bfb98f 42%,#7fb3ab 60%,#5e9d96 78%,#e9e3d6 100%)'

export function AcassioHero({
  categories,
  regions,
}: {
  categories: Option[]
  regions: Option[]
}) {
  return (
    <section
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: '#F4F1EA',
      }}
    >
      {/* Fundo: gradiente como fallback + vídeo em loop (boomerang, mudo) por cima dele */}
      <div style={{ position: 'absolute', inset: 0, background: HERO_GRADIENT }} />
      <HeroVideo src={HERO_VIDEO} poster={HERO_POSTER} />
      {/* overlays de escurecimento para legibilidade (ficam sobre o vídeo) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(120% 90% at 50% 30%, rgba(16,15,14,0.10) 0%, rgba(16,15,14,0.55) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(16,15,14,0.55) 0%, rgba(16,15,14,0) 22%, rgba(16,15,14,0) 60%, rgba(255,255,255,0) 76%, #FFFFFF 100%)',
        }}
      />

      {/* NAVBAR */}
      <nav
        style={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '28px clamp(20px, 5vw, 56px)',
          gap: 24,
        }}
      >
        <Link
          href="/"
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(14px, 4.2vw, 22px)',
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: '#F4F1EA',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          FROTA IMÓVEIS
        </Link>

        <div
          className="hero-nav-links"
          style={{ display: 'flex', alignItems: 'center', gap: 34 }}
        >
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              style={{
                fontSize: 13,
                letterSpacing: '0.06em',
                color: 'rgba(244,241,234,0.75)',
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
          Fale Comigo
        </Link>
      </nav>

      {/* CONTEÚDO CENTRAL — sem z-index próprio para o mix-blend-mode do título
          enxergar o vídeo como backdrop (senão o título ficaria isolado) */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '32px clamp(20px, 5vw, 56px) 0',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 700,
            fontSize: 'clamp(64px, 16vw, 152px)',
            lineHeight: 0.92,
            letterSpacing: '0.01em',
            margin: 0,
            color: '#fff',
            mixBlendMode: 'difference',
          }}
        >
          ACÁSSIO
        </h1>
        <p
          style={{
            margin: '10px 0 0',
            fontSize: 'clamp(11px, 1.4vw, 15px)',
            letterSpacing: '0.6em',
            textTransform: 'uppercase',
            color: 'rgba(244,241,234,0.8)',
            paddingLeft: '0.6em',
          }}
        >
          FROTA · IMÓVEIS
        </p>

        <p
          style={{
            margin: '26px 0 0',
            fontSize: 'clamp(12px, 1.5vw, 15px)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'rgba(244,241,234,0.7)',
            maxWidth: 720,
          }}
        >
          Especialista em investimentos imobiliários e lançamentos exclusivos em
          Florianópolis. Curadoria de empreendimentos com potencial de valorização
          para morar ou investir.
        </p>

        <div style={{ marginTop: 40, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <HeroSearch categories={categories} regions={regions} />
        </div>
      </div>

      {/* ROLE PARA EXPLORAR */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '28px 0 32px',
          fontSize: 11,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: 'var(--muted)',
        }}
      >
        Role para explorar ↓
      </div>
    </section>
  )
}
