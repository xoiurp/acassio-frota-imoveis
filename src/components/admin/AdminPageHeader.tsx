export function AdminPageHeader({
  eyebrow = '/ CRM',
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description: string
}) {
  return (
    <div className="mb-8">
      <p className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-4xl font-light italic text-[var(--color-smolka-primary)]">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-[var(--color-smolka-text-muted)]">
        {description}
      </p>
    </div>
  )
}
