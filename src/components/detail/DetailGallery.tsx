import { ImageIcon } from 'lucide-react'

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

/**
 * Galeria estática (sem lightbox) — 1 imagem grande + até 2 empilhadas.
 * Degrada graciosamente quando há menos de 3 imagens.
 */
export function DetailGallery({ images, photoCount }: DetailGalleryProps) {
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
            borderRadius: 16,
            overflow: 'hidden',
            background: '#E7ECEC',
            boxShadow: '0 26px 60px rgba(24,42,51,.16)',
          }}
        >
          {main ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={main} alt="" style={imgStyle} />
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
          {count > 0 ? (
            <div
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
                borderRadius: 30,
                backdropFilter: 'blur(4px)',
              }}
            >
              <ImageIcon size={15} strokeWidth={1.8} />
              Ver galeria · {count} foto{count === 1 ? '' : 's'}
            </div>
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" style={imgStyle} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
