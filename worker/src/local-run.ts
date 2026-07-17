import { readFileSync } from 'node:fs'
import { extract } from './extract.ts'
import { mapFromText, mergeExtractions } from './map.ts'
import { buildPuckData } from './puck.ts'
import type { Asset } from './schema.ts'

/**
 * Run local do coração da fatia: PDF → extração (mupdf) → Vertex → merge →
 * Puck data. Sem R2/Firestore ainda (próxima costura). Uso:
 *   GEMINI_SERVICE_ACCOUNT=<path> npm run extract:local -- "<pdf>"
 */
const pdfPath = process.argv[2] ?? 'E:/Acassio Frota/BOOK - UPSIDE_.pdf'

const t0 = Date.now()
const bytes = new Uint8Array(readFileSync(pdfPath))
const ex = extract(bytes)
const tExtract = Date.now() - t0
console.log(`\n[extração] ${tExtract}ms | texto=${ex.textCoverageChars} chars | imagens keeper=${ex.images.length}`)

const LOW_COVERAGE = 500 // limiar texto→vision (Fase 0). UPSIDE fica muito acima.
console.log(`[detecção] cobertura=${ex.textCoverageChars} chars → ${ex.textCoverageChars < LOW_COVERAGE ? 'FALLBACK vision' : 'caminho de texto'}`)

const text = await mapFromText(ex.fullText)
console.log(`[vertex] ${text.ms}ms | custo $${text.costUsd.toFixed(5)}`)

// merge (na fatia, vision=null — UPSIDE tem texto bom)
const merged = mergeExtractions(text.raw, null)

// assets p/ o Puck (url local = id://hash; R2 entra na próxima costura)
const assets: Asset[] = ex.images.map((im) => ({
  id: im.hash.slice(0, 12),
  url: `id://${im.hash.slice(0, 12)}`,
  kind: im.kind,
  page: im.page,
  w: im.w,
  h: im.h,
}))

const puck = buildPuckData(merged, assets)

console.log('\n[merge com proveniência]')
console.log('  nome:', JSON.stringify(merged.nome))
console.log('  tagline:', JSON.stringify(merged.tagline))
console.log('  sobreTexto.source:', merged.sobreTexto.source, '| len:', (merged.sobreTexto.value ?? '').length)

console.log('\n[assets keeper]', assets.length, '→', assets.slice(0, 5).map((a) => `${a.w}x${a.h}/${a.kind}`).join(', '))

console.log('\n[PUCK DATA — o que iria pro Firestore]')
console.log(JSON.stringify(puck, null, 2))
console.log(`\n[total] ${Date.now() - t0}ms`)
