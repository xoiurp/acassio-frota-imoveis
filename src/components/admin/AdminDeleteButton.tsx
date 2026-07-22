'use client'

import { useState } from 'react'

/**
 * Botão de exclusão para as listas do admin. Confirmação inline em dois toques
 * (1º "Excluir" → arma "Confirmar exclusão" + cancelar; 2º confirma) — sem
 * `window.confirm`. Ao concluir, chama `onDone` para o pai remover a linha.
 */
export function AdminDeleteButton({
  label = 'Excluir',
  confirmLabel = 'Confirmar exclusão',
  onConfirm,
  onDone,
}: {
  label?: string
  confirmLabel?: string
  onConfirm: () => Promise<void>
  onDone: () => void
}) {
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  async function handle() {
    if (!armed) {
      setArmed(true)
      setError(false)
      return
    }
    setBusy(true)
    try {
      await onConfirm()
      onDone()
    } catch {
      setError(true)
      setBusy(false)
      setArmed(false)
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handle}
        disabled={busy}
        className={`font-body text-sm font-medium hover:underline disabled:opacity-50 ${
          armed ? 'text-red-700' : 'text-[var(--color-smolka-danger,#c0392b)]'
        }`}
      >
        {busy ? 'Excluindo…' : armed ? confirmLabel : label}
      </button>
      {armed && !busy ? (
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="font-body text-xs text-[var(--color-smolka-text-muted)] hover:underline"
        >
          cancelar
        </button>
      ) : null}
      {error ? <span className="font-body text-xs text-red-600">falhou</span> : null}
    </span>
  )
}
