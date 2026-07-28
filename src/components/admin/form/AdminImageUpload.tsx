'use client'

import { useState } from 'react'
import { auth } from '@/lib/firebase'
import type { ImageAsset } from '@/types/common'

type Props = {
  basePath: string            // ex.: `properties/${id}`
  value: ImageAsset[]
  onChange: (images: ImageAsset[]) => void
}

type UploadResponse = {
  url: string
  path: string
}

/**
 * Invariante da galeria: o array É a ordem (`order` = índice) e existe
 * exatamente uma foto de destaque enquanto houver imagem. `normalize` reimpõe
 * as duas coisas depois de qualquer operação — inclusive ao remover a capa,
 * caso em que a primeira restante assume.
 */
function normalize(images: ImageAsset[]): ImageAsset[] {
  const coverIndex = Math.max(images.findIndex((image) => image.isCover), 0)
  return images.map((image, index) => ({
    ...image,
    order: index,
    isCover: index === coverIndex,
  }))
}

export function AdminImageUpload({ basePath, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function apply(images: ImageAsset[]) {
    onChange(normalize(images))
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    setError(null)
    try {
      const token = await auth.currentUser?.getIdToken()
      if (!token) throw new Error('Sessão expirada. Faça login novamente.')

      const added: ImageAsset[] = []
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('basePath', basePath)

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        })
        if (!res.ok) throw new Error('Falha ao enviar a imagem.')

        const { url, path } = (await res.json()) as UploadResponse
        // order/isCover reais saem do normalize — aqui só o placeholder.
        added.push({ id: path, url, path, alt: file.name, order: 0, isCover: false })
      }
      apply([...value, ...added])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar a imagem.')
    } finally {
      setUploading(false)
    }
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= value.length) return
    const next = [...value]
    ;[next[index], next[target]] = [next[target], next[index]]
    apply(next)
  }

  function setCover(index: number) {
    apply(value.map((image, i) => ({ ...image, isCover: i === index })))
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        disabled={uploading}
      />
      {uploading ? (
        <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">Enviando…</p>
      ) : null}
      {error ? <p className="font-body text-xs text-red-600">{error}</p> : null}

      {value.length > 0 ? (
        <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">
          A foto de destaque abre a galeria e representa o imóvel nos cards e no mapa. Use as
          setas para ordenar as demais.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((img, index) => (
          <div
            key={img.id}
            className={`overflow-hidden rounded-[var(--radius-md)] border ${
              img.isCover
                ? 'border-[var(--color-smolka-accent)]'
                : 'border-[var(--color-smolka-border)]'
            }`}
          >
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt} className="h-28 w-full object-cover" />
              {img.isCover ? (
                <span className="absolute left-1 top-1 rounded bg-[var(--color-smolka-accent)] px-1.5 py-0.5 font-body text-[10px] font-medium uppercase tracking-wide text-white">
                  Destaque
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => apply(value.filter((i) => i.id !== img.id))}
                aria-label={`Remover ${img.alt}`}
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white"
              >
                ×
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="Mover para trás"
                  className="rounded px-1.5 font-body text-sm text-[var(--color-smolka-text-muted)] hover:text-[var(--color-smolka-accent)] disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === value.length - 1}
                  aria-label="Mover para frente"
                  className="rounded px-1.5 font-body text-sm text-[var(--color-smolka-text-muted)] hover:text-[var(--color-smolka-accent)] disabled:opacity-30"
                >
                  →
                </button>
              </div>
              {img.isCover ? (
                <span className="font-body text-[11px] text-[var(--color-smolka-text-muted)]">
                  capa
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setCover(index)}
                  className="font-body text-[11px] text-[var(--color-smolka-accent)] hover:underline"
                >
                  Definir capa
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
