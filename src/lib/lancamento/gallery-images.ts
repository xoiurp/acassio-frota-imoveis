import type { PuckData } from './types'

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function pushUrl(urls: string[], value: unknown) {
  if (typeof value === 'string' && value.trim() && !urls.includes(value)) {
    urls.push(value)
  }
}

function pushArrayUrls(urls: string[], value: unknown) {
  if (!Array.isArray(value)) return
  for (const item of value) {
    const record = asRecord(item)
    if (record) pushUrl(urls, record.url)
  }
}

/**
 * Imagens aproveitáveis dos blocos da landing, sem duplicar: capa do hero,
 * galeria de renders, imagem rotulada, plantas e fundos de seção.
 * Serve de reserva para lançamentos só-landing (sem ficha legada) cuja
 * landing não traz bloco de galeria — sem isso eles ficam sem "Ver galeria".
 */
export function extractLandingImages(data: PuckData | null | undefined): string[] {
  const urls: string[] = []
  for (const block of data?.content ?? []) {
    const props = asRecord(block.props) ?? {}
    if (block.type === 'HeroLancamento' || block.type === 'ImagemRotulada') {
      pushUrl(urls, props.imageUrl)
    }
    if (block.type === 'GaleriaRenders') pushArrayUrls(urls, props.imagens)
    if (block.type === 'Plantas') pushArrayUrls(urls, props.plantas)
    pushUrl(urls, props.bgImage)
  }
  return urls
}

/** Só as imagens do bloco GaleriaRenders da landing, sem duplicar. */
export function extractLandingGalleryImages(
  data: PuckData | null | undefined,
): string[] {
  const urls: string[] = []
  for (const block of data?.content ?? []) {
    if (block.type !== 'GaleriaRenders') continue
    const props = asRecord(block.props) ?? {}
    pushArrayUrls(urls, props.imagens)
  }
  return urls
}

/**
 * Galeria do topo da ficha: há duas fontes de imagem (cadastro do detalhe e
 * bloco de galeria da landing). Quando a landing tem mais fotos que o
 * cadastro — ex.: RISE/Regency/Ibiza/Upside com 1 foto no detalhe e 8–10 na
 * landing — o topo complementa com as da landing, sem duplicar, para o
 * "Ver galeria" abrir o conjunto completo já na primeira tela.
 */
export function chooseTopGalleryImages(
  detailImages: string[],
  landingGalleryImages: string[],
): string[] {
  if (landingGalleryImages.length <= detailImages.length) return detailImages
  return [...new Set([...detailImages, ...landingGalleryImages])]
}

/** A landing já oferece galeria própria (bloco com ao menos 1 imagem)? */
export function hasUsableLandingGallery(
  data: PuckData | null | undefined,
): boolean {
  return (data?.content ?? []).some((block) => {
    if (block.type !== 'GaleriaRenders') return false
    const props = asRecord(block.props) ?? {}
    return (
      Array.isArray(props.imagens) &&
      props.imagens.some((item) => {
        const record = asRecord(item)
        return typeof record?.url === 'string' && record.url.trim().length > 0
      })
    )
  })
}
