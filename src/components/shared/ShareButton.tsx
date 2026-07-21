'use client'

import { useState } from 'react'

/**
 * Botão de compartilhar: usa o Web Share API nativo quando disponível (mobile);
 * senão copia o link para a área de transferência com feedback visual. Serve
 * imóveis, lançamentos, o site — só passa `title`/`url` (padrão: URL atual).
 */
export function ShareButton({
  title,
  text,
  url,
  label = 'Compartilhar',
  variant = 'solid',
}: {
  title?: string
  text?: string
  url?: string
  label?: string
  variant?: 'solid' | 'ghost' | 'light'
}) {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const shareUrl = url ?? (typeof window !== 'undefined' ? window.location.href : '')
    const data = { title: title ?? document.title, text: text ?? '', url: shareUrl }
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(data)
        return
      } catch {
        // usuário cancelou ou share falhou → cai no copiar link
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard bloqueado: nada a fazer silenciosamente */
    }
  }

  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    cursor: 'pointer',
    fontFamily: 'var(--font-dm-sans, sans-serif)',
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 999,
    padding: '10px 18px',
    transition: 'opacity .2s',
    border:
      variant === 'ghost'
        ? '1px solid rgba(24,42,51,0.2)'
        : variant === 'light'
          ? '1px solid rgba(255,255,255,0.28)'
          : 'none',
    background: variant === 'solid' ? '#182A33' : 'transparent',
    color: variant === 'ghost' ? '#182A33' : '#fff',
  }

  return (
    <button type="button" onClick={handleShare} style={base} aria-label={label}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      {copied ? 'Link copiado!' : label}
    </button>
  )
}
