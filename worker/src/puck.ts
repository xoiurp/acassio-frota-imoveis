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

/** Plantas/pavimentos extraídos (Térreo, Cobertura, torres…), na ordem do book. */
export function pickPlantas(assets: Asset[]): Asset[] {
  return assets.filter((a) => a.kind === 'planta').sort((a, b) => a.page - b.page)
}

/** Mesmo slugify do site (src/lib/repositories/mock-persist.ts): a origem do
 *  lead da landing tem que casar com a da ficha legada (`lancamento:<slug>`). */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Extração + assets → Puck data da fatia. Campos vazios ficam como string
 * vazia → o bloco nasce em placeholder editável (nunca erro). O bloco de
 * Localização só entra quando há um mapa extraído.
 *
 * @param slug slug do development no Firestore — quando presente, a origem do
 *  lead (`lancamento:<slug>`) casa com a da ficha legada; sem ele, usa o nome
 *  extraído do book (ex.: run local sem Firestore).
 */
const DISCLAIMER_PADRAO =
  'Imagens meramente ilustrativas. Materiais, medidas, acabamentos e condições comerciais ' +
  'sujeitos a alteração sem aviso prévio. Não constitui oferta ou proposta de venda. ' +
  'Consulte o corretor para informações atualizadas do empreendimento.'

export function buildPuckData(ex: ExtractionSourced, assets: Asset[], slug?: string): PuckData {
  const hero = pickHero(assets)
  const mapa = pickMap(assets)
  const plantas = pickPlantas(assets)
  const nome = ex.nome.value ?? 'Novo Lançamento'
  // origem do lead no mesmo padrão da ficha legada: `lancamento:<slug>`
  const source = `lancamento:${slug ?? slugify(nome)}`

  // galeria: renders (fora o hero e o mapa), maiores primeiro, teto de 8
  const galeria = assets
    .filter((a) => (a.kind === 'perspectiva' || a.kind === 'ambiente') && a.url !== hero?.url)
    .sort((a, b) => b.w * b.h - a.w * a.h)
    .slice(0, 8)
    .map((a) => ({ url: a.url }))

  return {
    content: [
      {
        type: 'HeroLancamento',
        props: { id: 'hero-1', titulo: nome, subtitulo: ex.tagline.value ?? '', imageUrl: hero?.url ?? '' },
      },
      {
        type: 'SobreEmpreendimento',
        props: { id: 'sobre-1', texto: ex.sobreTexto.value ?? '' },
      },
      {
        // nasce vazio (3 slots) → o corretor preenche; some do público até ter conteúdo
        type: 'Diferenciais',
        props: { id: 'dif-1', titulo: 'Diferenciais', itens: [
          { titulo: '', texto: '' },
          { titulo: '', texto: '' },
          { titulo: '', texto: '' },
        ] },
      },
      ...(galeria.length
        ? [{ type: 'GaleriaRenders', props: { id: 'gal-1', titulo: 'Galeria', imagens: galeria } }]
        : []),
      ...(plantas.length
        ? [{
            type: 'Plantas',
            props: {
              id: 'plantas-1',
              titulo: 'Plantas',
              plantas: plantas.map((p, i) => ({ url: p.url, nome: `Planta ${i + 1}` })),
            },
          }]
        : []),
      ...(mapa
        ? [{ type: 'ImagemRotulada', props: { id: 'mapa-1', imageUrl: mapa.url, legenda: 'Localização', rotulos: [] } }]
        : []),
      {
        type: 'FormularioLead',
        props: {
          id: 'lead-1',
          source,
          titulo: 'Receba a apresentação completa',
          descricao: 'Deixe seu contato e enviamos plantas, valores e condições deste lançamento.',
        },
      },
      {
        type: 'CTAWhatsApp',
        props: { id: 'cta-1', texto: 'Falar no WhatsApp' },
      },
      {
        type: 'DisclaimerLegal',
        props: { id: 'disc-1', texto: DISCLAIMER_PADRAO },
      },
    ],
    root: { props: { title: nome } },
  }
}
