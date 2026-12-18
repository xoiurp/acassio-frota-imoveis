'use client'

import { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'

export type DetailGalleryProps = {
  images: string[]
  photoCount?: number
}

const imgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
}

const photoButtonStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  height: '100%',
  padding: 0,
  border: 0,
  background: 'transparent',
  cursor: 'zoom-in',
}

/**
 * Galeria em mosaico (1 imagem grande + até 2 empilhadas) com lightbox
 * completo: clique em qualquer foto ou no selo abre todas as imagens, com
 * anterior/próxima, contador, fechar, teclado e gestos no mobile.
 * Degrada graciosamente quando há menos de 3 imagens.
 */
export function DetailGallery({ images, photoCount }: DetailGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const main = images[0]
  const side = images.slice(1, 3)
  const count = photoCount ?? images.length

  return (
    <div
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '28px clamp(20px,5vw,48px) 0',
      }}
    >
      <div
        className="detail-gallery-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: side.length > 0 ? '2.2fr 1fr' : '1fr',
          gap: 14,
        }}
      >
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 11',
            // foto única: limita a altura para o botão "Ver galeria"
            // nascer visível, sem ficar abaixo da dobra
            maxHeight: side.length > 0 ? undefined : 'min(56vh, 540px)',
            borderRadius: 16,
            overflow: 'hidden',
            background: '#E7ECEC',
            boxShadow: '0 26px 60px rgba(24,42,51,.16)',
          }}
        >
          {main ? (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label="Abrir galeria de fotos"
              style={photoButtonStyle}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={main} alt="" style={imgStyle} />
            </button>
          ) : (
            <div
              style={{
                display: 'flex',
                width: '100%',
                height: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ImageIcon size={42} stroke="#AAB4B4" strokeWidth={1.4} />
            </div>
          )}
          {count > 0 && images.length > 0 ? (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`Ver galeria com ${count} foto${count === 1 ? '' : 's'}`}
              style={{
                position: 'absolute',
                left: 18,
                bottom: 18,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(20,39,48,.82)',
                color: '#fff',
                font: "600 12px 'Hanken Grotesk',sans-serif",
                padding: '9px 15px',
                border: 0,
                borderRadius: 30,
                backdropFilter: 'blur(4px)',
                cursor: 'pointer',
              }}
            >
              <ImageIcon size={15} strokeWidth={1.8} />
              Ver galeria · {count} foto{count === 1 ? '' : 's'}
            </button>
          ) : null}
        </div>

        {side.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 14 }}>
            {side.map((src, i) => (
              <div
                key={`${src}-${i}`}
                style={{
                  position: 'relative',
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: '#E7ECEC',
                  minHeight: 120,
                }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(i + 1)}
                  aria-label={`Abrir foto ${i + 2} da galeria`}
                  style={photoButtonStyle}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" style={imgStyle} />
                </button>
              </div>
            ))}
          </div>
        ) : null}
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
    </div>
  )
}
