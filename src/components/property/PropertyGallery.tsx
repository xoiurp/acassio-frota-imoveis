'use client'

import { useState } from 'react'
import Image from 'next/image'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'

interface PropertyGalleryProps {
  images: string[]
  title: string
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  return (
    <>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2">
        {/* Main image */}
        <button
          onClick={() => openLightbox(0)}
          className="relative col-span-full md:col-span-2 md:row-span-2 overflow-hidden rounded-[var(--radius-md)] gallery-overlay cursor-pointer"
          style={{ aspectRatio: '4/3' }}
        >
          <Image
            src={images[0]}
            alt={`${title} — foto principal`}
            fill
            priority
            className="object-cover"
          />
        </button>

        {/* Secondary images */}
        {images.slice(1, 3).map((img, idx) => (
          <button
            key={img}
            onClick={() => openLightbox(idx + 1)}
            className="relative hidden overflow-hidden rounded-[var(--radius-md)] gallery-overlay cursor-pointer md:block"
            style={{ aspectRatio: '4/3' }}
          >
            <Image
              src={img}
              alt={`${title} — foto ${idx + 2}`}
              fill
              className="object-cover"
            />
            {idx === 1 && images.length > 3 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <span className="font-body text-sm font-medium text-white">
                  +{images.length - 3} fotos
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Mobile: show all button */}
      {images.length > 1 && (
        <button
          onClick={() => openLightbox(0)}
          className="mt-3 font-body text-sm text-[var(--color-smolka-accent)] underline underline-offset-2 md:hidden"
        >
          Ver todas as {images.length} fotos
        </button>
      )}

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={images.map((src) => ({ src }))}
      />
    </>
  )
}
