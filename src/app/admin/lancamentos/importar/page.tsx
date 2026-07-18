'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { auth } from '@/lib/firebase'

/** Tela "Novo Lançamento (PDF)": arrasta o book → dispara a extração → progresso. */
export default function ImportarLancamentoPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(file: File) {
    if (file.type !== 'application/pdf') {
      setError('Envie um arquivo PDF (o book do lançamento).')
      return
    }
    setError(null)
    setBusy(true)
    try {
      const id = crypto.randomUUID()
      const token = await auth.currentUser?.getIdToken()
      const authed = { Authorization: `Bearer ${token ?? ''}`, 'Content-Type': 'application/json' }

      // 1. URL assinada → 2. PUT do PDF direto no R2 (contorna o teto da Vercel)
      const up = await fetch('/api/admin/lancamentos/upload-url', {
        method: 'POST',
        headers: authed,
        body: JSON.stringify({ id }),
      })
      if (!up.ok) throw new Error('url')
      const { url } = (await up.json()) as { url: string }
      const put = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/pdf' },
        body: file,
      })
      if (!put.ok) throw new Error('put')

      // 3. dispara a extração
      const res = await fetch('/api/admin/lancamentos/ingest', {
        method: 'POST',
        headers: authed,
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error('ingest')
      router.push(`/admin/lancamentos/${id}/processando`)
    } catch {
      setError('Não consegui enviar o arquivo. Tente novamente.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-light italic text-[var(--color-smolka-primary)]">
        Novo Lançamento
      </h1>
      <p className="mt-2 font-body text-sm text-[var(--color-smolka-text-muted)]">
        Arraste o PDF do book do lançamento. Nós lemos o material, separamos as imagens e montamos
        a página automaticamente — depois você ajusta e publica.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const f = e.dataTransfer.files?.[0]
          if (f && !busy) submit(f)
        }}
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed px-6 py-16 text-center transition-colors ${
          dragging
            ? 'border-[var(--color-smolka-accent)] bg-[var(--color-smolka-accent)]/5'
            : 'border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)]'
        } ${busy ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) submit(f)
          }}
        />
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--color-smolka-accent)]">
          <path d="M12 16V4m0 0L8 8m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="mt-4 font-body text-base font-medium text-[var(--color-smolka-text)]">
          {busy ? 'Enviando…' : 'Arraste o PDF aqui ou clique para escolher'}
        </p>
        <p className="mt-1 font-body text-xs text-[var(--color-smolka-text-muted)]">
          Apenas PDF · o book do lançamento da construtora
        </p>
      </label>

      {error ? (
        <p className="mt-4 font-body text-sm text-red-600">{error}</p>
      ) : null}
    </div>
  )
}
