interface SectionLabelProps {
  children: React.ReactNode
  className?: string
  dark?: boolean
}

export function SectionLabel({
  children,
  className = '',
  dark = false,
}: SectionLabelProps) {
  return (
    <span
      className={`inline-block font-body text-xs font-medium uppercase tracking-[0.2em] ${
        dark ? 'text-white/40' : 'text-[var(--color-smolka-accent)]'
      } ${className}`}
    >
      {children}
    </span>
  )
}
