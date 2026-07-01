import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

export type DetailContactCardProps = {
  eyebrow: string
  title: string
  text: string
  whatsappHref: string
  secondaryLabel?: string
  secondaryHref?: string
}

/** Card de contato lateral sticky — WhatsApp verde + mini-perfil do Acássio. */
export function DetailContactCard({
  eyebrow,
  title,
  text,
  whatsappHref,
  secondaryLabel,
  secondaryHref,
}: DetailContactCardProps) {
  return (
    <aside style={{ position: 'sticky', top: 24 }}>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E4E9E9',
          borderRadius: 18,
          padding: '28px 26px',
          boxShadow: '0 26px 60px rgba(24,42,51,.12)',
        }}
      >
        <div
          style={{
            font: "700 10px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#AD8246',
            marginBottom: 12,
          }}
        >
          {eyebrow}
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 28,
            lineHeight: 1.08,
            color: '#182A33',
            margin: 0,
          }}
        >
          {title}
        </h3>
        <p
          style={{
            font: "400 14px/1.65 'Hanken Grotesk',sans-serif",
            color: '#5b6770',
            margin: '14px 0 22px',
          }}
        >
          {text}
        </p>

        <Link
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            background: '#25D366',
            color: '#fff',
            font: "700 15px 'Hanken Grotesk',sans-serif",
            padding: '15px 24px',
            borderRadius: 10,
            textDecoration: 'none',
          }}
        >
          <MessageCircle size={18} strokeWidth={2.2} />
          Falar pelo WhatsApp
        </Link>

        {secondaryLabel && secondaryHref ? (
          <Link
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              border: '1px solid #1F4E5F',
              color: '#1F4E5F',
              font: "600 14px 'Hanken Grotesk',sans-serif",
              padding: '13px 24px',
              borderRadius: 10,
              textDecoration: 'none',
              marginTop: 12,
            }}
          >
            {secondaryLabel}
          </Link>
        ) : null}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 13,
            marginTop: 24,
            paddingTop: 22,
            borderTop: '1px solid #EDF0F0',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sobre/acassio.jpg"
            alt={ACASSIO.name}
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              objectFit: 'cover',
              objectPosition: 'center 25%',
              display: 'block',
            }}
          />
          <div>
            <div
              style={{
                font: "600 14px 'Hanken Grotesk',sans-serif",
                color: '#182A33',
              }}
            >
              {ACASSIO.name}
            </div>
            <div
              style={{
                font: "500 11.5px 'Hanken Grotesk',sans-serif",
                color: '#9aa3a6',
                marginTop: 2,
              }}
            >
              {ACASSIO.creci}
            </div>
          </div>
        </div>

        <p
          style={{
            font: "500 11.5px 'Hanken Grotesk',sans-serif",
            color: '#9aa3a6',
            margin: '16px 0 0',
            textAlign: 'center',
          }}
        >
          Atendimento de seg. a sáb., 9h–19h
        </p>
      </div>
    </aside>
  )
}
