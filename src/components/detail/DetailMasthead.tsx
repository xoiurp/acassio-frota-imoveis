import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, MapPin } from 'lucide-react'
import { ShareButton } from '@/components/shared/ShareButton'

export type DetailMastheadProps = {
  backHref: string
  backLabel: string
  badge: string
  /** Dourado (true) p/ "LANÇAMENTO"; escuro (false) p/ categoria do imóvel. */
  badgeAccent?: boolean
  code: string
  title: ReactNode
  subtitle?: string
  location: string
}

/**
 * Cabeçalho escuro (teal) da página de detalhe — design "Empreendimento" (Claude).
 * Fica abaixo do AcassioNav claro. Sem nav próprio.
 */
export function DetailMasthead({
  backHref,
  backLabel,
  badge,
  badgeAccent = false,
  code,
  title,
  subtitle,
  location,
}: DetailMastheadProps) {
  return (
    <section
      style={{
        position: 'relative',
        background:
          'linear-gradient(158deg,#1F4E5F 0%,#1a4250 52%,#142a34 100%)',
        color: '#fff',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(90% 70% at 88% 8%,rgba(231,204,154,.22),transparent 60%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(102deg,rgba(255,255,255,.04) 0 2px,transparent 2px 14px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          maxWidth: 1280,
          margin: '0 auto',
          padding: '34px clamp(20px,5vw,48px) 48px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link
            href={backHref}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              font: "600 12.5px 'Hanken Grotesk',sans-serif",
              color: 'rgba(255,255,255,.72)',
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={16} strokeWidth={2} />
            {backLabel}
          </Link>
          <ShareButton variant="light" label="Compartilhar" />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 28,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: badgeAccent ? '#E6CC9A' : 'rgba(255,255,255,.12)',
              color: badgeAccent ? '#15323d' : '#fff',
              font: "700 9.5px 'Hanken Grotesk',sans-serif",
              letterSpacing: '0.14em',
              padding: '7px 14px',
              borderRadius: 30,
              textTransform: 'uppercase',
              border: badgeAccent ? 'none' : '1px solid rgba(255,255,255,.2)',
            }}
          >
            {badge}
          </span>
          <span
            style={{
              font: "600 11.5px 'Hanken Grotesk',sans-serif",
              letterSpacing: '0.16em',
              color: 'rgba(255,255,255,.55)',
              textTransform: 'uppercase',
            }}
          >
            Cód. {code}
          </span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 'clamp(38px,6vw,58px)',
            lineHeight: 1.04,
            letterSpacing: '0.01em',
            margin: '18px 0 0',
            maxWidth: 880,
          }}
        >
          {title}
        </h1>

        {subtitle ? (
          <p
            style={{
              font: "600 13.5px 'Hanken Grotesk',sans-serif",
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#E6CC9A',
              margin: '14px 0 0',
            }}
          >
            {subtitle}
          </p>
        ) : null}

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 16,
            font: "500 14.5px 'Hanken Grotesk',sans-serif",
            color: 'rgba(255,255,255,.82)',
          }}
        >
          <MapPin size={17} stroke="#E6CC9A" strokeWidth={1.8} />
          {location}
        </div>
      </div>
    </section>
  )
}
