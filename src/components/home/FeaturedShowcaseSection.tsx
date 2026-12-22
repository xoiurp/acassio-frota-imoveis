'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import FlexCarousel, { type FlexCarouselItem } from './FlexCarousel'
import type { OpportunityCard } from './OpportunitiesSection'

/**
 * Vitrine de destaques com FlexCarousel (protótipo em prévia).
 * Usa os mesmos cards já carregados para OpportunitiesSection.
 * O clique no card central amplia (focusOnClick); o link para o imóvel
 * fica textual abaixo, acompanhando o card ativo, para não conflitar
 * com o efeito.
 */
/**
 * As imagens reais ficam no R2 público sem cabeçalho CORS, então o
 * carregamento crossOrigin para textura WebGL falharia e cairia no
 * placeholder. Passar pelo otimizador de imagens do Next mantém a
 * origem do próprio site e ainda redimensiona para a vitrine.
 */
function textureSrc(src: string): string {
  if (!/^https?:\/\//.test(src)) return src
  return `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`
}

export function FeaturedShowcaseSection({ cards }: { cards: OpportunityCard[] }) {
  const items = useMemo<FlexCarouselItem[]>(
    () =>
      cards
        .filter((card) => Boolean(card.image))
        .map((card) => ({
          src: textureSrc(card.image as string),
          alt: card.title,
          title: card.title,
          subtitle: card.location,
          href: `/imovel/${card.slug}`,
        })),
    [cards],
  )
  const [active, setActive] = useState(0)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const update = () => setCompact(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const current = items[active] || items[0]

  if (items.length === 0) return null

  return (
    <section
      style={{
        background: 'var(--bg)',
        color: 'var(--ink)',
        padding: '78px 0 64px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 clamp(20px, 5vw, 48px)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: 14,
          }}
        >
          Vitrine
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 500,
            lineHeight: 1.05,
            margin: 0,
          }}
        >
          Destaques em movimento
        </h2>
        <p style={{ color: 'var(--home-muted)', fontSize: 15, margin: '14px auto 0', maxWidth: 560 }}>
          Arraste para navegar e toque no imóvel do centro para ampliar.
        </p>
      </div>

      <div
        style={{
          width: '100%',
          height: compact ? 'min(480px, 118vw)' : 560,
          minHeight: compact ? 400 : undefined,
          position: 'relative',
          marginTop: 8,
        }}
      >
        <FlexCarousel
          items={items}
          preset="arch"
          intro="rise"
          fit="landscape"
          cardHeight={compact ? 0.46 : 0.66}
          gap={12}
          radius={16}
          lensWidth={compact ? 0.95 : 0.88}
          lensHeight={compact ? 1.15 : 1.05}
          tilt={0}
          bend={compact ? 0.05 : 0.06}
          reach={compact ? 0.6 : 0.65}
          curl="rise"
          dispersion={compact ? 0.03 : 0.08}
          squeeze={compact ? 0.05 : 0.1}
          focusOnClick
          captions
          captureWheel={false}
          onChange={(index) => setActive(index)}
        />
      </div>

      {current?.href ? (
        <div style={{ textAlign: 'center', marginTop: compact ? 20 : 32 }}>
          <Link
            href={current.href}
            style={{
              display: 'inline-block',
              border: '1px solid var(--line)',
              borderRadius: 999,
              padding: '12px 26px',
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--ink)',
              background: 'var(--surface)',
              textDecoration: 'none',
            }}
          >
            Ver este imóvel →
          </Link>
        </div>
      ) : null}
    </section>
  )
}
