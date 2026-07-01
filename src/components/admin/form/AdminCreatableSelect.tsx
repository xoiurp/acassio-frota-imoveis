'use client'

import { useState } from 'react'
import { AdminSelect, AdminTextField, type AdminSelectOption } from './AdminFormFields'

type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: AdminSelectOption[]
  onCreate: (name: string) => Promise<AdminSelectOption>
  required?: boolean
  error?: string
}

export function AdminCreatableSelect({
  id,
  label,
  value,
  onChange,
  options,
  onCreate,
  required,
  error,
}: Props) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  async function handleCreate() {
    const trimmed = name.trim()
    if (!trimmed) return
    setBusy(true)
    setCreateError(null)
    try {
      const opt = await onCreate(trimmed)
      onChange(opt.value)
      setCreating(false)
      setName('')
    } catch {
      setCreateError('Não foi possível criar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  if (creating) {
    return (
      <div className="space-y-2">
        <AdminTextField
          id={`${id}-new`}
          label={`Nova ${label.toLowerCase()}`}
          value={name}
          onChange={setName}
          placeholder="Digite o nome"
        />
        {createError ? <p className="font-body text-xs text-red-600">{createError}</p> : null}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCreate}
            disabled={busy}
            className="rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-3 py-1.5 font-body text-xs text-white disabled:opacity-50"
          >
            {busy ? 'Criando…' : 'Criar e selecionar'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCreating(false)
              setName('')
              setCreateError(null)
            }}
            className="rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-3 py-1.5 font-body text-xs text-[var(--color-smolka-text-muted)]"
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <AdminSelect
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        options={options}
        required={required}
        error={error}
      />
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="font-body text-xs text-[var(--color-smolka-accent)] hover:underline"
      >
        + Criar nova {label.toLowerCase()}
      </button>
    </div>
  )
}
