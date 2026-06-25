import { Phone } from 'lucide-react'
import { SMOLKA_DATA } from '@/lib/constants'

interface WhatsAppButtonProps {
  message?: string
  className?: string
  variant?: 'primary' | 'outline' | 'green'
  children?: React.ReactNode
}

export function WhatsAppButton({
  message,
  className = '',
  variant = 'primary',
  children,
}: WhatsAppButtonProps) {
  const msg = message ?? SMOLKA_DATA.whatsapp.default
  const url = SMOLKA_DATA.whatsapp.url(msg)

  const variants = {
    primary:
      'bg-[var(--color-smolka-primary)] text-white hover:bg-[var(--color-smolka-accent-dark)] btn-sweep',
    outline:
      'border border-[var(--color-smolka-border)] text-[var(--color-smolka-text)] hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent)]',
    green:
      'bg-[#25D366] text-white hover:bg-[#20BD5A]',
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-[var(--radius-md)] px-6 py-3 font-body text-sm font-medium transition-all duration-base ${variants[variant]} ${className}`}
    >
      <Phone className="h-4 w-4" />
      {children ?? SMOLKA_DATA.whatsapp.display}
    </a>
  )
}
