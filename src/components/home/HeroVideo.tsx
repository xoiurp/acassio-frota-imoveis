'use client'

import { useEffect, useRef } from 'react'

/**
 * Vídeo de fundo do hero (loop boomerang, mudo). Client component só para
 * garantir o autoplay: alguns navegadores ignoram o atributo `muted` vindo do
 * SSR, então setamos a propriedade e chamamos play() no mount. Respeita
 * prefers-reduced-motion (mantém só o poster). O gradiente atrás é o fallback.
 */
export function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    v.muted = true
    v.play().catch(() => {})
  }, [])

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}
