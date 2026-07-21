import type { Config } from '@measured/puck'
import { ACASSIO } from '@/lib/constants'
import { LeadFormLancamento } from '@/components/lancamento/LeadFormLancamento'

/**
 * Config do Puck da fatia — 3 blocos COMPARTILHADOS entre editor (client) e
 * <Render> (server). Os render são folhas sem dependência client-only; toda
 * interatividade futura fica em folhas 'use client' internas.
 * Props casam exatamente com o pageData que o worker gera.
 */

export type LancamentoProps = {
  HeroLancamento: { titulo: string; subtitulo: string; imageUrl: string }
  SobreEmpreendimento: { texto: string } & Bg
  Diferenciais: { titulo: string; itens: { titulo: string; texto: string }[] } & Bg
  GaleriaRenders: { titulo: string; imagens: { url: string }[] } & Bg
  Plantas: { titulo: string; plantas: { url: string; nome: string }[] } & Bg
  ImagemRotulada: {
    imageUrl: string
    legenda: string
    rotulos: { texto: string; x: number; y: number; cor: string }[]
  } & Bg
  FormularioLead: { source: string; titulo: string; descricao: string }
  DisclaimerLegal: { texto: string } & Bg
  CTAWhatsApp: { texto: string } & Bg
}

const INK = '#182A33'
const GOLD = '#AD8246'
const SURFACE = '#FFFFFF'

/** Fundo configurável por bloco: cor + imagem (da galeria) + overlay da cor. */
type Bg = { bgColor?: string; bgImage?: string; bgOverlay?: number }

/** Seção com fundo customizável: cor de base, imagem opcional e overlay da cor
 *  por cima da imagem (opacidade 0–100). Sem customização usa `defaultBg`. */
function SectionBg({
  bg,
  defaultBg,
  padding,
  style,
  children,
}: {
  bg?: Bg
  defaultBg: string
  padding: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const color = bg?.bgColor || defaultBg
  const overlay = Math.min(100, Math.max(0, bg?.bgOverlay ?? 0)) / 100
  return (
    <section style={{ position: 'relative', background: color, padding, overflow: 'hidden', ...style }}>
      {bg?.bgImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bg.bgImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          {overlay > 0 ? <div style={{ position: 'absolute', inset: 0, background: color, opacity: overlay }} /> : null}
        </>
      ) : null}
      <div style={{ position: 'relative' }}>{children}</div>
    </section>
  )
}

/** Campos de fundo por bloco, injetados na config de cada seção. */
function bgFields(imageOptions: { label: string; value: string }[]) {
  return {
    bgColor: {
      type: 'custom' as const,
      label: 'Cor de fundo',
      render: ({ value, onChange }: { value?: string; onChange: (v: string) => void }) => (
        <input
          type="color"
          value={value || '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '100%', height: 38, border: '1px solid #ddd', borderRadius: 4, background: 'none' }}
        />
      ),
    },
    bgImage: {
      type: 'select' as const,
      label: 'Imagem de fundo',
      options: [{ label: 'Nenhuma', value: '' }, ...imageOptions],
    },
    bgOverlay: { type: 'number' as const, label: 'Overlay da cor (%)', min: 0, max: 100 },
  }
}

const BG_DEFAULTS: Bg = { bgColor: '', bgImage: '', bgOverlay: 0 }

function HeroRender({ titulo, subtitulo, imageUrl }: LancamentoProps['HeroLancamento']) {
  return (
    <section style={{ position: 'relative', minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: INK }}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : null}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,25,30,0.35), rgba(16,25,30,0.75))' }} />
      <div style={{ position: 'relative', textAlign: 'center', color: '#fff', padding: '0 24px', maxWidth: 900 }}>
        {titulo ? (
          <h1 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 'clamp(40px,7vw,84px)', lineHeight: 1.02, margin: 0 }}>
            {titulo}
          </h1>
        ) : null}
        {subtitulo ? (
          <p style={{ marginTop: 18, fontSize: 'clamp(14px,2vw,19px)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)' }}>
            {subtitulo}
          </p>
        ) : null}
      </div>
    </section>
  )
}

function SobreRender({ texto, ...bg }: LancamentoProps['SobreEmpreendimento']) {
  return (
    <SectionBg bg={bg} defaultBg={SURFACE} padding="clamp(56px,9vw,120px) 24px">
      <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 'clamp(17px,2.4vw,22px)', lineHeight: 1.7, color: '#3a474d', fontFamily: 'var(--font-cormorant), Georgia, serif', fontStyle: 'italic', margin: 0 }}>
          {texto || 'Texto de apresentação do empreendimento.'}
        </p>
      </div>
    </SectionBg>
  )
}

function DiferenciaisRender({ titulo, itens, ...bg }: LancamentoProps['Diferenciais']) {
  const lista = (itens ?? []).filter((i) => i.titulo || i.texto)
  if (!lista.length) return <></>

  return (
    <SectionBg bg={bg} defaultBg="#F7F4EF" padding="clamp(48px,8vw,104px) 24px">
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 'clamp(28px,4vw,46px)', color: INK, textAlign: 'center', margin: '0 0 clamp(32px,5vw,56px)' }}>
          {titulo || 'Diferenciais'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'clamp(20px,3vw,40px)' }}>
          {lista.map((it, i) => (
            <div key={i} style={{ borderTop: `2px solid ${GOLD}`, paddingTop: 18 }}>
              <h3 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 22, color: INK, margin: '0 0 8px' }}>
                {it.titulo}
              </h3>
              <p style={{ fontSize: 15, lineHeight: 1.65, color: '#5c635f', fontFamily: 'var(--font-dm-sans), sans-serif', margin: 0 }}>
                {it.texto}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionBg>
  )
}

function GaleriaRendersRender({ titulo, imagens, ...bg }: LancamentoProps['GaleriaRenders']) {
  const fotos = (imagens ?? []).filter((i) => i.url)
  if (!fotos.length) return <></>

  return (
    <SectionBg bg={bg} defaultBg={SURFACE} padding="clamp(48px,8vw,104px) 24px">
      <div style={{ maxWidth: 1160, margin: '0 auto' }}>
        {titulo ? (
          <h2 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 'clamp(28px,4vw,46px)', color: INK, textAlign: 'center', margin: '0 0 clamp(28px,4vw,48px)' }}>
            {titulo}
          </h2>
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {fotos.map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={f.url} alt="" loading="lazy" style={{ width: '100%', height: 260, objectFit: 'cover', borderRadius: 8, display: 'block' }} />
          ))}
        </div>
      </div>
    </SectionBg>
  )
}

function PlantasRender({ titulo, plantas, ...bg }: LancamentoProps['Plantas']) {
  const lista = (plantas ?? []).filter((p) => p.url)
  if (!lista.length) return <></>
  return (
    <SectionBg bg={bg} defaultBg="#F2EEE7" padding="clamp(48px,8vw,104px) 24px">
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {titulo ? (
          <h2 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 600, fontSize: 'clamp(28px,4vw,46px)', color: INK, textAlign: 'center', margin: '0 0 clamp(28px,4vw,48px)' }}>
            {titulo}
          </h2>
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {lista.map((p, i) => (
            <figure key={i} style={{ margin: 0, background: '#fff', borderRadius: 10, border: '1px solid #E4E0D8', overflow: 'hidden' }}>
              {/* fundo branco: PNG de planta com transparência assenta limpo */}
              <div style={{ background: '#fff', padding: 18, aspectRatio: '3 / 4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.nome || `Planta ${i + 1}`} loading="lazy" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }} />
              </div>
              {p.nome ? (
                <figcaption style={{ padding: '14px 16px', textAlign: 'center', fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 18, color: INK, borderTop: '1px solid #EDE9E1' }}>
                  {p.nome}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </SectionBg>
  )
}

function FormularioLeadRender({ source, titulo, descricao }: LancamentoProps['FormularioLead']) {
  return <LeadFormLancamento source={source} titulo={titulo} descricao={descricao} />
}

function DisclaimerLegalRender({ texto, ...bg }: LancamentoProps['DisclaimerLegal']) {
  if (!texto) return <></>

  return (
    <SectionBg bg={bg} defaultBg="#EFEBE3" padding="clamp(28px,4vw,48px) 24px">
      <p style={{ maxWidth: 900, margin: '0 auto', fontSize: 12, lineHeight: 1.6, color: '#8a857b', fontFamily: 'var(--font-dm-sans), sans-serif', textAlign: 'center' }}>
        {texto}
      </p>
    </SectionBg>
  )
}

function ImagemRotuladaRender({ imageUrl, legenda, rotulos, ...bg }: LancamentoProps['ImagemRotulada']) {
  return (
    <SectionBg bg={bg} defaultBg={SURFACE} padding="clamp(40px,7vw,96px) 24px">
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={legenda || ''} style={{ display: 'block', width: '100%', height: 'auto' }} />
          ) : (
            <div style={{ aspectRatio: '16 / 9', background: '#e9e4da', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9a9488', fontFamily: 'var(--font-dm-sans), sans-serif' }}>
              Selecione uma imagem da galeria
            </div>
          )}
          {(rotulos ?? []).map((r, i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                left: `${r.x ?? 50}%`,
                top: `${r.y ?? 50}%`,
                transform: 'translate(-50%,-50%)',
                background: r.cor || GOLD,
                color: '#fff',
                fontWeight: 600,
                fontSize: 'clamp(11px,1.4vw,15px)',
                fontFamily: 'var(--font-dm-sans), sans-serif',
                padding: '6px 12px',
                borderRadius: 999,
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.28)',
              }}
            >
              {r.texto}
            </span>
          ))}
        </div>
        {legenda ? (
          <p style={{ marginTop: 16, textAlign: 'center', fontSize: 14, color: '#7a746b', fontFamily: 'var(--font-dm-sans), sans-serif' }}>
            {legenda}
          </p>
        ) : null}
      </div>
    </SectionBg>
  )
}

function CTARender({ texto, ...bg }: LancamentoProps['CTAWhatsApp']) {
  const href = ACASSIO.whatsappUrl('Olá! Vi o lançamento no site e gostaria de saber mais.')
  return (
    <SectionBg bg={bg} defaultBg="#F4F1EA" padding="clamp(48px,8vw,96px) 24px" style={{ textAlign: 'center' }}>
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: GOLD, color: '#fff', fontWeight: 600, fontSize: 16, padding: '18px 40px', borderRadius: 999, textDecoration: 'none' }}>
        {texto || 'Falar no WhatsApp'}
      </a>
    </SectionBg>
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
        fields: { texto: { type: 'textarea' }, ...bgFields(imageOptions) },
        defaultProps: { texto: '', ...BG_DEFAULTS },
        render: SobreRender,
      },
      Diferenciais: {
        label: 'Diferenciais',
        fields: {
          titulo: { type: 'text' },
          itens: {
            type: 'array',
            getItemSummary: (item) => item.titulo || 'Diferencial',
            defaultItemProps: { titulo: '', texto: '' },
            arrayFields: { titulo: { type: 'text' }, texto: { type: 'textarea' } },
          },
          ...bgFields(imageOptions),
        },
        defaultProps: { titulo: 'Diferenciais', itens: [], ...BG_DEFAULTS },
        render: DiferenciaisRender,
      },
      GaleriaRenders: {
        label: 'Galeria de imagens',
        fields: {
          titulo: { type: 'text' },
          imagens: {
            type: 'array',
            getItemSummary: (_item, i) => `Imagem ${(i ?? 0) + 1}`,
            arrayFields: {
              url: imageOptions.length ? { type: 'select', options: imageOptions } : { type: 'text' },
            },
          },
          ...bgFields(imageOptions),
        },
        defaultProps: { titulo: 'Galeria', imagens: [], ...BG_DEFAULTS },
        render: GaleriaRendersRender,
      },
      Plantas: {
        label: 'Plantas',
        fields: {
          titulo: { type: 'text' },
          plantas: {
            type: 'array',
            getItemSummary: (item) => item.nome || 'Planta',
            defaultItemProps: { url: '', nome: '' },
            arrayFields: {
              url: imageOptions.length ? { type: 'select', options: imageOptions } : { type: 'text' },
              nome: { type: 'text' },
            },
          },
          ...bgFields(imageOptions),
        },
        defaultProps: { titulo: 'Plantas', plantas: [], ...BG_DEFAULTS },
        render: PlantasRender,
      },
      ImagemRotulada: {
        label: 'Imagem com rótulos',
        fields: {
          imageUrl: imageOptions.length ? { type: 'select', options: imageOptions } : { type: 'text' },
          legenda: { type: 'text' },
          rotulos: {
            type: 'array',
            getItemSummary: (item) => item.texto || 'Rótulo',
            defaultItemProps: { texto: 'Novo rótulo', x: 50, y: 50, cor: GOLD },
            arrayFields: {
              texto: { type: 'text' },
              x: { type: 'number', min: 0, max: 100, label: 'X (%)' },
              y: { type: 'number', min: 0, max: 100, label: 'Y (%)' },
              cor: {
                type: 'select',
                options: [
                  { label: 'Marrom', value: GOLD },
                  { label: 'Escuro', value: INK },
                  { label: 'Verde', value: '#2f6b4f' },
                  { label: 'Vermelho', value: '#9a3b2f' },
                ],
              },
            },
          },
          ...bgFields(imageOptions),
        },
        defaultProps: { imageUrl: '', legenda: '', rotulos: [], ...BG_DEFAULTS },
        render: ImagemRotuladaRender,
      },
      FormularioLead: {
        label: 'Formulário (captura de e-mail)',
        fields: {
          titulo: { type: 'text' },
          descricao: { type: 'textarea' },
          source: { type: 'text' },
        },
        defaultProps: { source: 'lancamento', titulo: '', descricao: '' },
        render: FormularioLeadRender,
      },
      DisclaimerLegal: {
        label: 'Aviso legal',
        fields: { texto: { type: 'textarea' }, ...bgFields(imageOptions) },
        defaultProps: { texto: '', ...BG_DEFAULTS },
        render: DisclaimerLegalRender,
      },
      CTAWhatsApp: {
        label: 'Botão WhatsApp',
        fields: { texto: { type: 'text' }, ...bgFields(imageOptions) },
        defaultProps: { texto: 'Falar no WhatsApp', ...BG_DEFAULTS },
        render: CTARender,
      },
    },
  }
}

/** Config estático p/ o SSR (render não usa fields). */
export const lancamentoRenderConfig = makeLancamentoConfig()
