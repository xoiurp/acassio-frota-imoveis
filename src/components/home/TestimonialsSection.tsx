// TODO: substituir por depoimentos reais de clientes (nome, texto, contexto, foto).
const DEPOIMENTOS = [
  {
    nome: 'Cliente exemplo 1',
    contexto: 'Investidor — Jurerê Internacional',
    texto:
      'Fui muito bem orientado na escolha do empreendimento. A análise de valorização fez toda a diferença na minha decisão.',
  },
  {
    nome: 'Cliente exemplo 2',
    contexto: 'Compradora — Florianópolis',
    texto:
      'Atendimento próximo do início ao fim. Encontrei o imóvel ideal para morar sem stress e com total transparência.',
  },
  {
    nome: 'Cliente exemplo 3',
    contexto: 'Investidor Airbnb — Balneário Camboriú',
    texto:
      'A estratégia de short stay que recebi já está gerando renda. Acompanhamento impecável até a escritura.',
  },
]

export function TestimonialsSection() {
  return (
    <section style={{ background: 'var(--home-primary)', padding: '80px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div
          style={{
            font: "600 11px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: '#E6CC9A',
            marginBottom: 12,
          }}
        >
          / Depoimentos
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 500,
            fontSize: 'clamp(28px,4vw,44px)',
            lineHeight: 1.1,
            color: '#fff',
            margin: '0 0 36px',
          }}
        >
          Quem já investiu com o Acássio
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
            gap: 20,
          }}
        >
          {DEPOIMENTOS.map((d) => (
            <figure
              key={d.nome}
              style={{
                margin: 0,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 16,
                padding: '26px 24px',
              }}
            >
              <blockquote
                style={{
                  margin: 0,
                  font: "400 15px/1.7 'Hanken Grotesk',sans-serif",
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                “{d.texto}”
              </blockquote>
              <figcaption style={{ marginTop: 18 }}>
                <div style={{ font: "600 14px 'Hanken Grotesk',sans-serif", color: '#fff' }}>
                  {d.nome}
                </div>
                <div
                  style={{
                    font: "500 12px 'Hanken Grotesk',sans-serif",
                    color: 'rgba(255,255,255,0.55)',
                    marginTop: 2,
                  }}
                >
                  {d.contexto}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
