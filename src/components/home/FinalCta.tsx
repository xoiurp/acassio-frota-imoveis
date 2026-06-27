import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

export function FinalCta() {
  return (
    <section
      style={{
        background:
          'linear-gradient(135deg, #5C4A1E 0%, #8a6526 38%, #B8893B 100%)',
        padding: '88px clamp(20px, 5vw, 48px)',
      }}
    >
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(30px, 4.4vw, 52px)',
            fontWeight: 500,
            lineHeight: 1.08,
            color: '#100F0E',
            margin: '0 0 32px',
          }}
        >
          Quer encontrar o imóvel certo em Florianópolis?
        </h2>
        <Link
          href={ACASSIO.whatsappUrl(
            'Olá Acássio! Quero encontrar o imóvel certo em Florianópolis. Podemos conversar?',
          )}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: '#100F0E',
            color: '#F4F1EA',
            padding: '16px 30px',
            borderRadius: 999,
            fontSize: 15,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          <MessageCircle size={18} strokeWidth={2.2} />
          Falar no WhatsApp
        </Link>
      </div>
    </section>
  )
}
