export function AdminStatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] p-5">
      <p className="font-body text-xs uppercase tracking-[0.16em] text-[var(--color-smolka-text-muted)]">
        {label}
      </p>
      <p className="mt-3 font-display text-4xl font-semibold text-[var(--color-smolka-primary)]">
        {value}
      </p>
      {hint && <p className="mt-2 font-body text-xs text-[var(--color-smolka-text-light)]">{hint}</p>}
    </div>
  )
}
