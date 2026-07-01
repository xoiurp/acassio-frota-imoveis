import type { ReactNode } from 'react'

export type ListingStat = { value: number | string; label: string }
export type ListingFeatured = {
  image: string | null
  title: string
  specs?: string
  badge?: string
  /** Proporção do card. Default '5 / 4' (paisagem, p/ imóveis). Ex.: '3 / 4' p/ retrato. */
  aspect?: string
  /** object-position da imagem (ex.: 'center 25%' p/ focar o rosto). */
  imagePosition?: string
}

export type ListingHeroProps = {
  eyebrow: string
  title: ReactNode
  description: string
  stats: ListingStat[]
  featured?: ListingFeatured | null
}

/**
 * Header editorial escuro reutilizável da listagem (design "Listagem").
 * Fica abaixo do AcassioNav claro. A barra de filtros (ListingResults) sobe
 * -78px e sobrepõe o paddingBottom deste hero.
 */
export function ListingHero({ eyebrow, title, description, stats, featured }: ListingHeroProps) {
  return (
    <section
      style={{
        position: 'relative',
        background: 'linear-gradient(158deg,#1F4E5F 0%,#1a4250 46%,#142a34 100%)',
        color: '#fff',
        paddingBottom: 120,
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(90% 70% at 88% 8%,rgba(231,204,154,.22),transparent 60%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(102deg,rgba(255,255,255,.04) 0 2px,transparent 2px 14px)', pointerEvents: 'none' }} />

      <div
        className="busca-hero-grid"
        style={{
          position: 'relative',
          maxWidth: 1280,
          margin: '0 auto',
          padding: '52px clamp(20px,5vw,48px) 0',
          display: 'grid',
          gridTemplateColumns: featured ? 'minmax(0,1.05fr) minmax(0,.95fr)' : '1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.34em', color: '#E0BE86', marginBottom: 20 }}>{eyebrow}</div>
          <h1 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(40px,7vw,72px)', lineHeight: 0.98, letterSpacing: '0.01em', margin: 0 }}>
            {title}
          </h1>
          <p style={{ font: "400 15.5px/1.7 'Hanken Grotesk',sans-serif", color: 'rgba(255,255,255,.74)', marginTop: 22, maxWidth: 430 }}>{description}</p>
          {stats.length > 0 ? (
            <div className="lh-stats" style={{ display: 'flex', gap: 34, marginTop: 34, flexWrap: 'nowrap' }}>
              {stats.map((s, i) => (
                <div key={s.label} className="lh-stat" style={i > 0 ? { borderLeft: '1px solid rgba(255,255,255,.18)', paddingLeft: 34 } : undefined}>
                  <div className="lh-stat-v" style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 30, color: '#fff', lineHeight: 1 }}>{s.value}</div>
                  <div style={{ font: "500 11.5px 'Hanken Grotesk',sans-serif", color: 'rgba(255,255,255,.55)', marginTop: 5, letterSpacing: '0.04em' }}>{s.label}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {featured ? (
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.4)', aspectRatio: featured.aspect ?? '5 / 4', background: '#15323d' }}>
              {featured.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={featured.image} alt={featured.title} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: featured.imagePosition ?? 'center', display: 'block' }} />
              ) : null}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,transparent 52%,rgba(10,24,30,.62))', pointerEvents: 'none' }} />
              {featured.badge ? (
                <div style={{ position: 'absolute', left: 20, top: 20, display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(230,204,154,.95)', color: '#15323d', font: "700 9.5px 'Hanken Grotesk',sans-serif", letterSpacing: '0.12em', padding: '7px 13px', borderRadius: 30 }}>★ {featured.badge}</div>
              ) : null}
              <div style={{ position: 'absolute', left: 22, bottom: 20, right: 22, color: '#fff', pointerEvents: 'none' }}>
                <div style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, lineHeight: 1.05 }}>{featured.title}</div>
                {featured.specs ? <div style={{ font: "600 13px 'Hanken Grotesk',sans-serif", color: '#E6CC9A', marginTop: 4 }}>{featured.specs}</div> : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
