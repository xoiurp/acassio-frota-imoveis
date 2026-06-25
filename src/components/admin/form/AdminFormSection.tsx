export function AdminFormSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] p-5 lg:p-6">
      <header className="mb-5">
        <h3 className="font-display text-xl font-light italic text-[var(--color-smolka-primary)]">
          {title}
        </h3>
        {description ? (
          <p className="mt-1 font-body text-sm leading-relaxed text-[var(--color-smolka-text-muted)]">
            {description}
          </p>
        ) : null}
      </header>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{children}</div>
    </section>
  )
}
