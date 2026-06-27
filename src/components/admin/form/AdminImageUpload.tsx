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

export function AdminImageUpload({ basePath, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    setError(null)
    try {
      const token = await auth.currentUser?.getIdToken()
      if (!token) throw new Error('Sessão expirada. Faça login novamente.')

      const added: ImageAsset[] = []
      let order = value.length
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
        added.push({
          id: path,
          url,
          path,
          alt: file.name,
          order: order++,
          isCover: value.length === 0 && added.length === 0,
        })
      }
      onChange([...value, ...added])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar a imagem.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} disabled={uploading} />
      {uploading ? <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">Enviando…</p> : null}
      {error ? <p className="font-body text-xs text-red-600">{error}</p> : null}
      <div className="grid grid-cols-3 gap-2">
        {value.map((img) => (
          <div key={img.id} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.alt} className="h-24 w-full rounded object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((i) => i.id !== img.id))}
              className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
