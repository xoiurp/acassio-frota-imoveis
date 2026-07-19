import type { Asset, ExtractionSourced } from './schema.ts'

/** Formato de dados do Puck (o que o editor e o <Render> consomem). */
export type PuckData = {
  content: { type: string; props: Record<string, unknown> }[]
  root: { props: Record<string, unknown> }
}

/** Escolhe a imagem de fundo do Hero: maior render em paisagem. */
export function pickHero(assets: Asset[]): Asset | undefined {
  return [...assets]
    .filter((a) => a.kind === 'perspectiva' || a.kind === 'ambiente')
    .sort((a, b) => b.w * b.h - a.w * a.h)[0]
}

/** Mapa de localização (snapshot da página inteira, já com nomes/distâncias). */
export function pickMap(assets: Asset[]): Asset | undefined {
  return assets.find((a) => a.kind === 'mapa')
}

/** Extração + assets → Puck data da fatia. Campos vazios ficam como string
 *  vazia → o bloco nasce em placeholder editável (nunca erro). O bloco de
 *  Localização só entra quando há um mapa extraído. */
export function buildPuckData(ex: ExtractionSourced, assets: Asset[]): PuckData {
  const hero = pickHero(assets)
  const mapa = pickMap(assets)
  const nome = ex.nome.value ?? 'Novo Lançamento'
  return {
    content: [
      {
        type: 'HeroLancamento',
        props: {
          id: 'hero-1',
          titulo: nome,
          subtitulo: ex.tagline.value ?? '',
          imageUrl: hero?.url ?? '',
        },
      },
      {
        type: 'SobreEmpreendimento',
        props: { id: 'sobre-1', texto: ex.sobreTexto.value ?? '' },
      },
      ...(mapa
        ? [
            {
              type: 'ImagemRotulada',
              props: { id: 'mapa-1', imageUrl: mapa.url, legenda: 'Localização', rotulos: [] },
            },
          ]
        : []),
      {
        type: 'CTAWhatsApp',
        props: { id: 'cta-1', texto: 'Falar no WhatsApp' },
      },
    ],
    root: { props: { title: nome } },
  }
}
