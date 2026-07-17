import type { Config } from '@measured/puck'
import { ACASSIO } from '@/lib/constants'

/**
 * Config do Puck da fatia — 3 blocos COMPARTILHADOS entre editor (client) e
 * <Render> (server). Os render são folhas sem dependência client-only; toda
 * interatividade futura fica em folhas 'use client' internas.
 * Props casam exatamente com o pageData que o worker gera.
 */

export type LancamentoProps = {
  HeroLancamento: { titulo: string; subtitulo: string; imageUrl: string }
  SobreEmpreendimento: { texto: string }
  CTAWhatsApp: { texto: string }
}

const INK = '#182A33'
const GOLD = '#AD8246'
const SURFACE = '#FFFFFF'

function HeroRender({ titulo, subtitulo, imageUrl }: LancamentoProps['HeroLancamento']) {
  return (
    <section style={{ position: 'relative', minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: INK }}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : null}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,25,30,0.35), rgba(16,25,30,0.75))' }} />
      <div style={{ position: 'relative', textAlign: 'center', color: '#fff', padding: '0 24px', maxWidth: 900 }}>
        <h1 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 'clamp(40px,7vw,84px)', lineHeight: 1.02, margin: 0 }}>
          {titulo || 'Nome do empreendimento'}
        </h1>
        {subtitulo ? (
          <p style={{ marginTop: 18, fontSize: 'clamp(14px,2vw,19px)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)' }}>
            {subtitulo}
          </p>
        ) : null}
      </div>
    </section>
  )
}

function SobreRender({ texto }: LancamentoProps['SobreEmpreendimento']) {
  return (
    <section style={{ background: SURFACE, padding: 'clamp(56px,9vw,120px) 24px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 'clamp(17px,2.4vw,22px)', lineHeight: 1.7, color: '#3a474d', fontFamily: 'var(--font-cormorant), Georgia, serif', fontStyle: 'italic', margin: 0 }}>
          {texto || 'Texto de apresentação do empreendimento.'}
        </p>
      </div>
    </section>
  )
}

function CTARender({ texto }: LancamentoProps['CTAWhatsApp']) {
  const href = ACASSIO.whatsappUrl('Olá! Vi o lançamento no site e gostaria de saber mais.')
  return (
    <section style={{ background: '#F4F1EA', padding: 'clamp(48px,8vw,96px) 24px', textAlign: 'center' }}>
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: GOLD, color: '#fff', fontWeight: 600, fontSize: 16, padding: '18px 40px', borderRadius: 999, textDecoration: 'none' }}>
        {texto || 'Falar no WhatsApp'}
      </a>
    </section>
  )
}

/**
 * Factory: recebe a galeria do lançamento para o campo de imagem do Hero virar
 * um seletor (o corretor "troca a imagem" escolhendo da galeria, nunca URL).
 * No <Render> (SSR) a galeria não é necessária — só os `render` são usados.
 */
export function makeLancamentoConfig(
  gallery: { url: string; page: number }[] = [],
): Config<LancamentoProps> {
  const imageOptions = gallery.map((a, i) => ({ label: `Imagem ${i + 1} (pág. ${a.page})`, value: a.url }))
  return {
    components: {
      HeroLancamento: {
        label: 'Destaque (Hero)',
        fields: {
          titulo: { type: 'text' },
          subtitulo: { type: 'text' },
          imageUrl: imageOptions.length ? { type: 'select', options: imageOptions } : { type: 'text' },
        },
        defaultProps: { titulo: 'Nome do empreendimento', subtitulo: '', imageUrl: '' },
        render: HeroRender,
      },
      SobreEmpreendimento: {
        label: 'Sobre o empreendimento',
        fields: { texto: { type: 'textarea' } },
        defaultProps: { texto: '' },
        render: SobreRender,
      },
      CTAWhatsApp: {
        label: 'Botão WhatsApp',
        fields: { texto: { type: 'text' } },
        defaultProps: { texto: 'Falar no WhatsApp' },
        render: CTARender,
      },
    },
  }
}

/** Config estático p/ o SSR (render não usa fields). */
export const lancamentoRenderConfig = makeLancamentoConfig()
