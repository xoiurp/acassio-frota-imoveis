import * as mupdf from 'mupdf'
import { createHash } from 'node:crypto'
import type { AssetKind } from './schema.ts'

/**
 * Extração leve (mupdf.js) — validada no Spike 1. Texto por página + imagens
 * com dedup por hash de samples crus (barato) e JPEG só nos keepers ≥800px
 * (evita os 36 s de PNG-encodar tudo — cuidado de perf do Spike 1).
 */

export type ExtractedImage = {
  hash: string
  jpeg: Buffer
  kind: AssetKind
  page: number
  w: number
  h: number
}

export type Extraction = {
  fullText: string
  textCoverageChars: number
  images: ExtractedImage[]
}

/** Desvio-padrão do canal 0 (amostrado). Imagem de cor chapada (tarja/fundo
 *  preto, retângulo sólido) → ~0; foto real → alto. Ignora alpha usando o
 *  stride real por pixel. Serve p/ descartar preenchimentos que não são fotos. */
function channelStdDev(pm: mupdf.Pixmap): number {
  const px = pm.getPixels()
  const bpp = Math.max(1, Math.round(pm.getStride() / pm.getWidth()))
  const step = bpp * Math.max(1, Math.floor(px.length / bpp / 5000))
  let count = 0
  let sum = 0
  let sumSq = 0
  for (let p = 0; p < px.length; p += step) {
    const v = px[p]
    sum += v
    sumSq += v * v
    count++
  }
  if (!count) return 0
  const mean = sum / count
  return Math.sqrt(Math.max(0, sumSq / count - mean * mean))
}

/**
 * Compõe base + transparência sobre branco → pixmap RGB opaco (JPEG não aceita
 * alpha). O alpha vem da SMask do PDF (`image.getMask()`) ou do canal alpha do
 * próprio pixmap; sem nenhum dos dois, a cópia sai igual à base.
 *
 * Não use DrawDevice.fillImage aqui: ele desenha espelhado no eixo Y e NÃO
 * aplica a SMask do fz_image — era o que fazia recorte sair preto e de cabeça
 * para baixo.
 *
 * CUIDADO: `getPixels()` devolve uma view sobre o heap do WASM, e qualquer
 * alocação posterior (inclusive `new Pixmap`) faz o Emscripten realocar e
 * desanexar o ArrayBuffer — a view passa a ler `undefined`, `a` vira NaN e a
 * imagem sai toda preta. Por isso as três views são obtidas DEPOIS de criar o
 * destino, e nada aloca dentro do laço.
 */
function flattenOverWhite(pm: mupdf.Pixmap, mask: mupdf.Pixmap | null): mupdf.Pixmap {
  const w = pm.getWidth()
  const h = pm.getHeight()
  const dst = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, w, h], false)
  dst.clear(255)

  const src = pm.getPixels()
  const msk = mask ? mask.getPixels() : null
  const d = dst.getPixels()
  const sStride = pm.getStride()
  const dStride = dst.getStride()
  const sN = Math.max(1, Math.round(sStride / w))
  const ownAlpha = pm.getAlpha() !== 0
  const colorN = sN - (ownAlpha ? 1 : 0) // 1 = cinza, 3 = RGB
  const mStride = mask ? mask.getStride() : 0
  const mw = mask ? mask.getWidth() : 0
  const mh = mask ? mask.getHeight() : 0

  for (let y = 0; y < h; y++) {
    // máscara pode vir em resolução menor que a base → vizinho mais próximo
    const my = mh === h ? y : Math.min(mh - 1, ((y * mh) / h) | 0)
    for (let x = 0; x < w; x++) {
      const si = y * sStride + x * sN
      let a = ownAlpha ? src[si + colorN]! / 255 : 1
      if (msk) {
        const mx = mw === w ? x : Math.min(mw - 1, ((x * mw) / w) | 0)
        a *= msk[my * mStride + mx]! / 255
      }
      const r = src[si]!
      const g = colorN >= 3 ? src[si + 1]! : r
      const b = colorN >= 3 ? src[si + 2]! : r
      const di = y * dStride + x * 3
      const inv = 255 * (1 - a)
      d[di] = r * a + inv
      d[di + 1] = g * a + inv
      d[di + 2] = b * a + inv
    }
  }
  return dst
}

/** Classificação heurística mínima da fatia (sem LLM) — refinar na Fase 1. */
function classify(w: number, h: number): AssetKind {
  const max = Math.max(w, h)
  const ratio = w / h
  if (max < 400) return 'decorativa'
  if (max < 800) return ratio > 1.3 ? 'ambiente' : 'decorativa'
  return ratio >= 1.2 ? 'perspectiva' : 'ambiente'
}

/** Página-mapa de localização: o miolo (nomes de praia/rua, distâncias) é
 *  texto+vetor, não pixel — extrair imagem-a-imagem perde tudo. O gatilho é a
 *  distância ("2km", "5,6km", "13 km"): marca de um mapa, ausente em página de
 *  render/prosa. Nesse caso rasterizamos a PÁGINA inteira (achata texto+vetor+
 *  imagem) em vez dos fragmentos. */
function looksLikeMap(pageText: string): boolean {
  const km = (pageText.match(/\d+[.,]?\d*\s*km\b/gi) ?? []).length
  return km >= 2 || (/dist[âa]ncia/i.test(pageText) && km >= 1)
}

/** Página de planta/pavimento: "Térreo", "Cobertura", "torre A/B", "Ático",
 *  "Pav", códigos de unidade (101A, 502B) ou "Final 03". A imagem grande dessas
 *  páginas é a planta — classificada como `planta` (vai p/ o bloco de Plantas,
 *  fora do hero e da galeria de renders). */
function looksLikePlanta(pageText: string): boolean {
  const t = pageText
  const torre = /\btorre\s+[ab]\b/i.test(t)
  const floor = /t[ée]rreo|cobertura|pavimento|\bpav\b|[áa]tico/i.test(t)
  const units = (t.match(/\b\d{3}[AB]\b/g) ?? []).length // 101A, 502B…
  const finals = (t.match(/final\s*\d+/gi) ?? []).length
  // torre + pavimento juntos (não só "cobertura" numa página de render), ou
  // alta densidade de códigos de unidade.
  return (torre && floor) || units >= 3 || finals >= 3
}

export function extract(pdfBytes: Uint8Array): Extraction {
  const doc = mupdf.Document.openDocument(pdfBytes, 'application/pdf')
  const n = doc.countPages()
  let fullText = ''
  const seen = new Map<string, ExtractedImage>()
  const images: ExtractedImage[] = []

  for (let i = 0; i < n; i++) {
    const page = doc.loadPage(i)
    const st = page.toStructuredText('preserve-images')
    const pageText = st.asText()
    fullText += pageText + '\n'

    // Mapa e planta: o miolo (rótulos de área, nomes de rua, códigos de unidade,
    // bússola) é texto/vetor sobre a página — extrair a imagem crua perde tudo.
    // Rasterizamos a PÁGINA inteira (2×), preservando as legendas.
    const pageKind: AssetKind | null = looksLikeMap(pageText)
      ? 'mapa'
      : looksLikePlanta(pageText)
        ? 'planta'
        : null
    if (pageKind) {
      const pm = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false)
      const jpeg = Buffer.from(pm.asJPEG(85))
      const hash = createHash('md5').update(jpeg).digest('hex')
      if (!seen.has(hash)) {
        const asset = { hash, jpeg, kind: pageKind, page: i + 1, w: pm.getWidth(), h: pm.getHeight() }
        seen.set(hash, asset)
        images.push(asset)
      }
      pm.destroy()
      st.destroy()
      page.destroy()
      continue
    }

    let pageKept = 0 // imagens boas extraídas nesta página
    let pageDropped = false // alguma imagem grande foi descartada por ser chapada
    st.walk({
      onImageBlock(_bbox: unknown, _transform: unknown, image: mupdf.Image) {
        const pm = image.toPixmap()
        let flat: mupdf.Pixmap | null = null
        // sem o destroy do finally o heap do WASM só cresce → a instância morre
        // por OOM no segundo book (o GC do JS não devolve memória do WASM).
        try {
        const w = pm.getWidth()
        const h = pm.getHeight()
        // dedup barato: hash dos samples crus (sem encodar)
        const hash = createHash('md5').update(Buffer.from(pm.getPixels())).digest('hex')
        if (seen.has(hash)) return
        if (Math.max(w, h) < 800) {
          seen.set(hash, null as unknown as ExtractedImage)
          return
        }
        // No PDF a transparência quase nunca é canal alpha do pixmap: vem numa
        // SMask separada (`image.getMask()`), e aí `image.toPixmap()` devolve só
        // a BASE — preta justamente nas áreas mascaradas. Era o que fazia planta
        // recortada sair vazada e preta. Compor via DrawDevice aplica a máscara
        // sobre branco; foto opaca segue no caminho barato, sem render extra.
        // Descarte medido na BASE, de propósito. Barra sólida e gradiente de
        // design têm base chapada mas, uma vez compostos sobre branco, ganham
        // contraste e passariam por foto — entrando como lixo na galeria.
        if (channelStdDev(pm) < 12) {
          seen.set(hash, null as unknown as ExtractedImage)
          pageDropped = true
          return
        }
        // A base já provou ter conteúdo: só agora vale compor (evita o render
        // em tudo que seria descartado logo em seguida).
        const maskImage = image.getMask()
        let maskPm: mupdf.Pixmap | null = null
        try {
          maskPm = maskImage ? maskImage.toPixmap() : null
          flat = maskPm || pm.getAlpha() !== 0 ? flattenOverWhite(pm, maskPm) : null
        } catch (e) {
          // composição exótica não derruba a página: cai na base e o fallback
          // de raster ainda pode recuperar a página.
          console.warn(`[extract] composição falhou (pág ${i + 1}, ${w}x${h}):`, (e as Error).message)
          flat = null
        } finally {
          maskPm?.destroy()
        }
        const src = flat ?? pm
        let jpeg: Buffer
        try {
          jpeg = Buffer.from(src.asJPEG(80))
        } catch (e) {
          // ponytail: uma imagem exótica não derruba o book inteiro — pula.
          console.warn(`[extract] imagem ignorada (pág ${i + 1}, ${w}x${h}):`, (e as Error).message)
          seen.set(hash, null as unknown as ExtractedImage)
          return
        }
        const asset = { hash, jpeg, kind: classify(w, h), page: i + 1, w, h }
        seen.set(hash, asset)
        images.push(asset)
        pageKept++
        } finally {
          flat?.destroy()
          pm.destroy()
        }
      },
    })

    // descartou tudo e não sobrou nada → rasteriza a página como último
    // recurso (composite correto, com texto e vetor por cima).
    if (pageDropped && pageKept === 0) {
      const pm = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false)
      if (channelStdDev(pm) >= 12) {
        // só se a página composta não for ela mesma quase-preta (evita slide preto)
        const jpeg = Buffer.from(pm.asJPEG(82))
        const hash = createHash('md5').update(jpeg).digest('hex')
        if (!seen.has(hash)) {
          const w = pm.getWidth()
          const h = pm.getHeight()
          const asset = { hash, jpeg, kind: classify(w, h), page: i + 1, w, h }
          seen.set(hash, asset)
          images.push(asset)
        }
      }
      pm.destroy()
    }

    st.destroy()
    page.destroy()
  }

  doc.destroy()
  return { fullText, textCoverageChars: fullText.trim().length, images }
}
