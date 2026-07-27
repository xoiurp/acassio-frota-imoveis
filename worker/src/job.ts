import { processLancamento } from './process.ts'

/**
 * Um book por PROCESSO. O heap do WASM do mupdf não devolve memória (medido:
 * 1.4 GB → 1.8 → 2.2 em três extrações seguidas), então processar no servidor
 * matava a instância por OOM na segunda ingestão. O filho morre com a memória.
 * exit 0 = ok/permanente (server 200) · exit 3 = transiente (server 503).
 */
const id = process.argv[2]
try {
  await processLancamento(id)
  process.exit(0)
} catch (e) {
  console.error(`[${id}] transiente:`, (e as Error).message)
  process.exit(3)
}
