import Link from 'next/link'

type Goal = {
  icon: string
  title: string
  description: string
  cta: string
  href: string
}

const GOALS: Goal[] = [
  {
    icon: '↗',
    title: 'Quero investir',
    description:
      'Oportunidades em lançamentos com potencial de valorização em diferentes regiões de Florianópolis.',
    cta: 'Quero investir →',
    href: '/lancamentos',
  },
  {
    icon: '⌂',
    title: 'Quero gerar renda',
    description:
      'Imóveis pensados para locação, short stay e alta demanda — com foco em rentabilidade.',
    cta: 'Quero renda →',
    href: '/busca',
  },
  {
    icon: '✦',
    title: 'Quero morar',
    description:
      'Casas e apartamentos selecionados para quem busca qualidade de vida e localização estratégica.',
    cta: 'Quero morar →',
    href: '/busca',
  },
]

export function GoalsSection() {
  return (
    <section style={{ background: 'var(--cream)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: 16,
          }}
        >
          Por onde começar
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 500,
            lineHeight: 1.1,
            color: 'var(--ink)',
            margin: '0 0 48px',
            maxWidth: 720,
          }}
        >
          Qual é o seu{' '}
          <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>objetivo</em> com o imóvel?
        </h2>

        <div
          className="goals-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
          }}
        >
          {GOALS.map((goal) => (
            <Link
              key={goal.title}
              href={goal.href}
              className="group block rounded-2xl border border-[#DDE2E2] transition-all duration-300 hover:-translate-y-[5px] hover:border-[#1F4E5F]"
              style={{ background: 'var(--surface)', padding: 32, textDecoration: 'none' }}
            >
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 52,
                  height: 52,
                  borderRadius: 999,
                  border: '1px solid var(--home-primary)',
                  color: 'var(--home-primary)',
                  fontSize: 22,
                  marginBottom: 24,
                }}
              >
                {goal.icon}
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: 24,
                  fontWeight: 600,
                  color: 'var(--ink)',
                  margin: '0 0 12px',
                }}
              >
                {goal.title}
              </h3>
              <p
                style={{
                  fontSize: 15,
                  lineHeight: 1.6,
                  color: 'var(--home-muted)',
                  margin: '0 0 24px',
                }}
              >
                {goal.description}
              </p>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  color: 'var(--home-primary)',
                }}
              >
                {goal.cta}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
