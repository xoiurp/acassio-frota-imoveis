'use client'

import { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'

/**
 * Grade de imagens da landing (bloco GaleriaRenders) com o mesmo acesso
 * "Ver galeria" da ficha: clique em qualquer foto ou no botão abre o
 * lightbox com todas, contador, teclado e gestos no mobile.
 */
export function LandingGallery({ images }: { images: string[] }) {
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  if (!images.length) return null

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 12,
        }}
      >
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => setLightboxIndex(i)}
            aria-label={`Abrir foto ${i + 1} da galeria`}
            style={{
              display: 'block',
              width: '100%',
              padding: 0,
              border: 0,
              background: 'transparent',
              cursor: 'zoom-in',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              loading="lazy"
              style={{
                width: '100%',
                height: 260,
                objectFit: 'cover',
                borderRadius: 8,
                display: 'block',
              }}
            />
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          aria-label={`Ver galeria com ${images.length} foto${images.length === 1 ? '' : 's'}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(20,39,48,.92)',
            color: '#fff',
            font: "600 13px 'Hanken Grotesk',sans-serif",
            padding: '11px 20px',
            border: 0,
            borderRadius: 30,
            cursor: 'pointer',
          }}
        >
          <ImageIcon size={16} strokeWidth={1.8} />
          Ver galeria · {images.length} foto{images.length === 1 ? '' : 's'}
        </button>
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={Math.max(lightboxIndex, 0)}
        slides={images.map((src, i) => ({
          src,
          alt: `Foto ${i + 1} de ${images.length}`,
        }))}
        plugins={[Counter]}
        counter={{ separator: ' / ' }}
        labels={{
          Previous: 'Foto anterior',
          Next: 'Próxima foto',
          Close: 'Fechar galeria',
        }}
      />
    </>
  )
}
