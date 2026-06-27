import Image from 'next/image'
import Link from 'next/link'

export type OpportunityCard = {
  slug: string
  image?: string
  badge: string
  badgeVariant: 'alto' | 'default'
  specs: string
  title: string
  location: string
  price: string
}

const GOLD = 'var(--gold)'
const DARK = 'var(--ink)'

function badgeStyle(variant: OpportunityCard['badgeVariant']): React.CSSProperties {
  const base: React.CSSProperties = {
    position: 'absolute',
    top: 18,
    left: 18,
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  }
  if (variant === 'alto') {
    return { ...base, background: 'var(--surface)', color: DARK, border: '1px solid var(--line)' }
  }
  return { ...base, background: DARK, color: '#fff' }
}

export function OpportunitiesSection({ cards }: { cards: OpportunityCard[] }) {
  return (
    <section style={{ background: 'var(--surface)', color: DARK, padding: '78px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div
          className="opportunities-header"
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            marginBottom: 44,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <p
              style={{
                fontSize: 12,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: GOLD,
                marginBottom: 14,
              }}
            >
              Seleção curada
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
              Oportunidades selecionadas
            </h2>
          </div>
          <Link
            href="/busca"
            style={{
              border: `1px solid var(--line)`,
              borderRadius: 999,
              padding: '12px 22px',
              fontSize: 14,
              fontWeight: 600,
              color: DARK,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Ver todas →
          </Link>
        </div>

        {cards.length === 0 ? (
          <p style={{ color: 'var(--home-muted)', fontSize: 15 }}>
            Em breve, novas oportunidades selecionadas.
          </p>
        ) : (
          <div
            className="opportunities-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 24,
            }}
          >
            {cards.map((card) => (
              <Link
                key={card.slug}
                href={`/imovel/${card.slug}`}
                className="group block overflow-hidden transition-transform duration-300 hover:-translate-y-[4px]"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: 16,
                  textDecoration: 'none',
                  color: DARK,
                }}
              >
                <div style={{ padding: 10 }}>
                  <div
                    style={{
                      position: 'relative',
                      aspectRatio: '3 / 2',
                      borderRadius: 12,
                      overflow: 'hidden',
                      background:
                        'linear-gradient(135deg, #DCE6E6 0%, #C7D6D6 100%)',
                    }}
                  >
                    {card.image ? (
                      <Image
                        src={card.image}
                        alt={card.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 380px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <span style={badgeStyle(card.badgeVariant)}>{card.badge}</span>
                  </div>
                </div>

                <div style={{ padding: '6px 20px 22px' }}>
                  <p
                    style={{
                      fontSize: 12,
                      letterSpacing: '0.04em',
                      color: 'var(--home-muted)',
                      margin: '0 0 10px',
                    }}
                  >
                    {card.specs}
                  </p>
                  <h3
                    style={{
                      fontFamily: 'var(--font-cormorant)',
                      fontSize: 22,
                      fontWeight: 600,
                      lineHeight: 1.15,
                      margin: '0 0 6px',
                    }}
                  >
                    {card.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--home-muted)',
                      margin: '0 0 18px',
                    }}
                  >
                    {card.location}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: 19, fontWeight: 700, color: 'var(--home-primary)' }}>{card.price}</span>
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 38,
                        height: 38,
                        borderRadius: 999,
                        background: 'var(--home-primary)',
                        color: '#F4F1EA',
                        fontSize: 16,
                        flexShrink: 0,
                      }}
                    >
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
