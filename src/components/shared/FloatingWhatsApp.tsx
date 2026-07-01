'use client'

import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

/** Botão fixo de WhatsApp, visível em todas as páginas (montado no layout raiz). */
export function FloatingWhatsApp() {
  return (
    <a
      href={ACASSIO.whatsappUrl('Olá! Vim pelo site e gostaria de conversar sobre imóveis.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: '#25D366',
        color: '#fff',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      }}
    >
      <MessageCircle size={28} strokeWidth={2} />
    </a>
  )
}
