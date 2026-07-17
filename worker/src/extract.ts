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

/** Classificação heurística mínima da fatia (sem LLM) — refinar na Fase 1. */
function classify(w: number, h: number): AssetKind {
  const max = Math.max(w, h)
  const ratio = w / h
  if (max < 400) return 'decorativa'
  if (max < 800) return ratio > 1.3 ? 'ambiente' : 'decorativa'
  return ratio >= 1.2 ? 'perspectiva' : 'ambiente'
}

export function extract(pdfBytes: Uint8Array): Extraction {
  const doc = mupdf.Document.openDocument(pdfBytes, 'application/pdf')
  const n = doc.countPages()
  let fullText = ''
  const seen = new Map<string, ExtractedImage>()

  for (let i = 0; i < n; i++) {
    const page = doc.loadPage(i)
    const st = page.toStructuredText('preserve-images')
    fullText += st.asText() + '\n'
    st.walk({
      onImageBlock(_bbox: unknown, _transform: unknown, image: mupdf.Image) {
        const pm = image.toPixmap()
        const w = pm.getWidth()
        const h = pm.getHeight()
        // dedup barato: hash dos samples crus (sem encodar)
        const hash = createHash('md5').update(Buffer.from(pm.getPixels())).digest('hex')
        if (seen.has(hash)) return
        if (Math.max(w, h) < 800) {
          // registra o hash p/ não reencodar, mas não guarda (não é keeper)
          seen.set(hash, null as unknown as ExtractedImage)
          return
        }
        const jpeg = Buffer.from(pm.asJPEG(80))
        seen.set(hash, { hash, jpeg, kind: classify(w, h), page: i + 1, w, h })
      },
    })
  }

  const images = [...seen.values()].filter(Boolean)
  return { fullText, textCoverageChars: fullText.trim().length, images }
}
