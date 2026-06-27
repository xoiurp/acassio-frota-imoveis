'use client'

import { useState } from 'react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import type { ImageAsset } from '@/types/common'

type Props = {
  basePath: string            // ex.: `properties/${id}`
  value: ImageAsset[]
  onChange: (images: ImageAsset[]) => void
}

export function AdminImageUpload({ basePath, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const added: ImageAsset[] = []
      let order = value.length
      for (const file of Array.from(files)) {
        const path = `${basePath}/${Date.now()}-${file.name}`
        const storageRef = ref(storage, path)
        await uploadBytes(storageRef, file)
        const url = await getDownloadURL(storageRef)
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
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} disabled={uploading} />
      {uploading ? <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">Enviando…</p> : null}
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
