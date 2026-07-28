import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { extract } from './extract.ts'

/**
 * Só a extração de imagens (sem Vertex/R2/Firestore) — grava os JPEGs em disco
 * para conferência visual. É como se valida o bug de imagem mascarada saindo
 * preta: abrir a pasta e olhar. Uso:
 *   npm run dump:images -- "<pdf>" [saida]
 */
const pdfPath = process.argv[2]
if (!pdfPath) {
  console.error('uso: npm run dump:images -- "<caminho do pdf>" [pasta de saída]')
  process.exit(1)
}
const outDir = process.argv[3] ?? './out-images'

const t0 = Date.now()
const ex = extract(new Uint8Array(readFileSync(pdfPath)))
mkdirSync(outDir, { recursive: true })

for (const im of ex.images) {
  const name = `p${String(im.page).padStart(3, '0')}-${im.kind}-${im.w}x${im.h}-${im.hash.slice(0, 8)}.jpg`
  writeFileSync(join(outDir, name), im.jpeg)
}

const porKind = ex.images.reduce<Record<string, number>>((acc, im) => {
  acc[im.kind] = (acc[im.kind] ?? 0) + 1
  return acc
}, {})

console.log(`[extração] ${Date.now() - t0}ms | ${ex.images.length} imagens → ${outDir}`)
console.log('[por tipo]', porKind)
console.log('[texto]', ex.textCoverageChars, 'chars')
