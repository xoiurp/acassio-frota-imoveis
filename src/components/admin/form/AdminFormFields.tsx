import type { ReactNode } from 'react'

const baseControl =
  'w-full rounded-[var(--radius-md)] border bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors placeholder:text-[var(--color-smolka-text-muted)]/60 focus:border-[var(--color-smolka-accent)]'

function controlBorder(hasError: boolean): string {
  return hasError
    ? 'border-[var(--color-smolka-danger,#c0392b)]'
    : 'border-[var(--color-smolka-border)]'
}

/**
 * Wrapper visual de um campo: label, asterisco de obrigatório, helper e erro.
 * Os campos concretos abaixo só fornecem o controle (input/textarea/select).
 */
export function AdminFieldShell({
  label,
  htmlFor,
  required = false,
  error,
  helper,
  fullWidth = false,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  error?: string
  helper?: string
  fullWidth?: boolean
  children: ReactNode
}) {
  return (
    <div className={fullWidth ? 'md:col-span-2' : undefined}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block font-body text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]"
      >
        {label}
        {required ? <span className="ml-1 text-[var(--color-smolka-accent)]">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 font-body text-xs text-[var(--color-smolka-danger,#c0392b)]">{error}</p>
      ) : helper ? (
        <p className="mt-1.5 font-body text-xs text-[var(--color-smolka-text-muted)]">{helper}</p>
      ) : null}
    </div>
  )
}

type BaseFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  error?: string
  helper?: string
  placeholder?: string
  fullWidth?: boolean
}

export function AdminTextField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  helper,
  placeholder,
  fullWidth,
  type = 'text',
}: BaseFieldProps & { type?: string }) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${baseControl} ${controlBorder(Boolean(error))}`}
      />
    </AdminFieldShell>
  )
}

export function AdminTextarea({
  id,
  label,
  value,
  onChange,
  required,
  error,
  helper,
  placeholder,
  rows = 4,
  fullWidth = true,
}: BaseFieldProps & { rows?: number }) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${baseControl} ${controlBorder(Boolean(error))} resize-y`}
      />
    </AdminFieldShell>
  )
}

type NumberFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  error?: string
  helper?: string
  placeholder?: string
  min?: number
  step?: number
  fullWidth?: boolean
}

export function AdminNumberField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  helper,
  placeholder,
  min = 0,
  step = 1,
  fullWidth,
}: NumberFieldProps) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <input
        id={id}
        name={id}
        type="number"
        inputMode="numeric"
        min={min}
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${baseControl} ${controlBorder(Boolean(error))}`}
      />
    </AdminFieldShell>
  )
}

/** Dígitos de centavos → "1.590.000,00" (formatação brasileira, ponto+vírgula). */
function formatCentsBR(digits: string): string {
  const cents = digits.replace(/\D/g, '')
  if (cents === '') return ''
  return (Number(cents) / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Campo monetário em BRL. O estado guarda dígitos crus de CENTAVOS; o input
 * mostra a máscara brasileira (1.590.000,00). Conversão p/ reais no domínio.
 */
export function AdminCurrencyField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  helper,
  placeholder = '0,00',
  fullWidth,
}: BaseFieldProps) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <div
        className={`flex items-center rounded-[var(--radius-md)] border ${controlBorder(
          Boolean(error),
        )} bg-[var(--color-smolka-surface)] focus-within:border-[var(--color-smolka-accent)]`}
      >
        <span className="pl-3 font-body text-sm text-[var(--color-smolka-text-muted)]">R$</span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          value={formatCentsBR(value)}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
          className="w-full bg-transparent px-2 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none placeholder:text-[var(--color-smolka-text-muted)]/60"
        />
      </div>
    </AdminFieldShell>
  )
}

/** Dígitos → máscara de data DD-MM-AAAA (insere os traços conforme digita). */
function maskDateBR(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8)
  const out = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean)
  return out.join('-')
}

/** Campo de data no formato brasileiro DD-MM-AAAA. Estado guarda a string BR;
 *  o domínio converte para ISO na borda. */
export function AdminDateField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  helper,
  fullWidth,
}: BaseFieldProps) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <input
        id={id}
        name={id}
        type="text"
        inputMode="numeric"
        value={value}
        placeholder="DD-MM-AAAA"
        onChange={(event) => onChange(maskDateBR(event.target.value))}
        className={`${baseControl} ${controlBorder(Boolean(error))}`}
      />
    </AdminFieldShell>
  )
}

export type AdminSelectOption = {
  value: string
  label: string
}

export function AdminSelect({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  helper,
  placeholder = 'Selecione…',
  fullWidth,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: AdminSelectOption[]
  required?: boolean
  error?: string
  helper?: string
  placeholder?: string
  fullWidth?: boolean
}) {
  return (
    <AdminFieldShell
      label={label}
      htmlFor={id}
      required={required}
      error={error}
      helper={helper}
      fullWidth={fullWidth}
    >
      <select
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${baseControl} ${controlBorder(Boolean(error))} appearance-none`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </AdminFieldShell>
  )
}

export function AdminToggleField({
  id,
  label,
  checked,
  onChange,
  helper,
  fullWidth,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  helper?: string
  fullWidth?: boolean
}) {
  return (
    <div className={fullWidth ? 'md:col-span-2' : undefined}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[var(--color-smolka-border)] accent-[var(--color-smolka-accent)]"
        />
        <span>
          <span className="block font-body text-sm font-medium text-[var(--color-smolka-text)]">
            {label}
          </span>
          {helper ? (
            <span className="mt-0.5 block font-body text-xs text-[var(--color-smolka-text-muted)]">
              {helper}
            </span>
          ) : null}
        </span>
      </label>
    </div>
  )
}
