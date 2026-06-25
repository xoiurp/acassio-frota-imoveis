import Link from 'next/link'

export function AdminFormActions({
  submitLabel,
  cancelHref,
  isSubmitting = false,
  disabledHint,
  fullWidth = false,
}: {
  submitLabel: string
  cancelHref: string
  isSubmitting?: boolean
  disabledHint?: string
  fullWidth?: boolean
}) {
  return (
    <div className={fullWidth ? 'md:col-span-2' : undefined}>
      <div className="flex flex-col gap-3 border-t border-[var(--color-smolka-border-light)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Processando…' : submitLabel}
          </button>
          <Link
            href={cancelHref}
            className="inline-flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-5 py-2.5 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent)]"
          >
            Cancelar
          </Link>
        </div>
        {disabledHint ? (
          <p className="font-body text-xs italic text-[var(--color-smolka-text-muted)]">{disabledHint}</p>
        ) : null}
      </div>
    </div>
  )
}
