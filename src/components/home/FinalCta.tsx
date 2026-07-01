'use client'

import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

export function FinalCta() {
  return (
    <section
      style={{
        background:
          'linear-gradient(135deg, #15323D 0%, #1F4E5F 50%, #15323D 100%)',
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
            color: '#FFFFFF',
            margin: '0 0 32px',
          }}
        >
          Agende gratuitamente uma consultoria de investimento imobiliário.
        </h2>
        <Link
          href={ACASSIO.whatsappUrl(
            'Olá Acássio! Quero agendar uma consultoria de investimento imobiliário.',
          )}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: '#FFFFFF',
            color: 'var(--home-primary)',
            padding: '16px 30px',
            borderRadius: 999,
            fontSize: 15,
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'background 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#E6CC9A')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
        >
          <MessageCircle size={18} strokeWidth={2.2} />
          Quero falar com o Acássio Frota
        </Link>
      </div>
    </section>
  )
}
