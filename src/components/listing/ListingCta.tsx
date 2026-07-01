import Link from 'next/link'
import { MessageCircle } from 'lucide-react'

export type ListingCtaProps = {
  eyebrow?: string
  title: React.ReactNode
  href: string
  label?: string
}

/** CTA final escuro reutilizável (designs "Listagem"/"Empreendimento"). */
export function ListingCta({ eyebrow, title, href, label = 'Falar no WhatsApp' }: ListingCtaProps) {
  return (
    <section style={{ background: 'linear-gradient(115deg,#15323d,#1F4E5F 60%,#15323d)', padding: '66px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, flexWrap: 'wrap' }}>
        <div>
          {eyebrow ? <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.3em', color: '#E6CC9A', marginBottom: 14 }}>{eyebrow}</div> : null}
          <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(26px,4vw,34px)', lineHeight: 1.1, maxWidth: 560, color: '#fff', margin: 0 }}>{title}</h2>
        </div>
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: '#fff', color: '#1F4E5F', font: "700 15px 'Hanken Grotesk',sans-serif", padding: '18px 32px', borderRadius: 8, textDecoration: 'none' }}
        >
          <MessageCircle size={18} strokeWidth={2.2} />
          {label}
        </Link>
      </div>
    </section>
  )
}
