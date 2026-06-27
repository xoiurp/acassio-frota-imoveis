const GOLD = 'var(--gold)'
const DARK = 'var(--ink)'

const STEPS = [
  {
    n: 1,
    title: 'Entendimento do perfil',
    desc: 'Entendo seu objetivo: morar, investir, rentabilizar ou diversificar patrimônio.',
  },
  {
    n: 2,
    title: 'Curadoria das opções',
    desc: 'Apresento empreendimentos compatíveis com perfil, localização e orçamento.',
  },
  {
    n: 3,
    title: 'Análise da oportunidade',
    desc: 'Você recebe informações completas sobre imóvel, modelo e potencial de retorno.',
  },
  {
    n: 4,
    title: 'Acompanhamento',
    desc: 'Acompanho todo o processo com transparência e segurança até a decisão.',
  },
]

export function ProcessSection() {
  return (
    <section style={{ background: 'var(--surface)', color: DARK, padding: '78px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD,
            marginBottom: 16,
          }}
        >
          Atendimento consultivo
        </p>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 500,
            lineHeight: 1.05,
            margin: '0 0 48px',
          }}
        >
          Como funciona o atendimento
        </h2>

        <div
          className="process-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 32,
          }}
        >
          {STEPS.map((step) => (
            <div key={step.n}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 52,
                  height: 52,
                  borderRadius: 999,
                  border: `1px solid var(--home-primary)`,
                  color: 'var(--home-primary)',
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: 22,
                  fontWeight: 600,
                  marginBottom: 22,
                }}
              >
                {step.n}
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: 21,
                  fontWeight: 600,
                  margin: '0 0 10px',
                }}
              >
                {step.title}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--home-muted)', margin: 0 }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
