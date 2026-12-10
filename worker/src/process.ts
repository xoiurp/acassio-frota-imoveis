import { extract } from './extract.ts'
import { mapFromText, mergeExtractions } from './map.ts'
import { buildPuckData } from './puck.ts'
import { getLancamento, setStep, setReady, setFailed } from './firestore.ts'
import { getObject, putObject, publicUrl } from './r2.ts'
import { TransientError } from './vertex.ts'
import type { Asset } from './schema.ts'

const LOW_COVERAGE = 500 // limiar texto→vision (Fase 0)

/** R2 tende a falhar de forma transiente (rede/throttle) → deixa o Cloud Tasks retry. */
async function r2Transient<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    throw new TransientError(`R2: ${(e as Error).message}`)
  }
}

/**
 * Processa um lançamento (idempotente). Lança TransientError p/ erros que valem
 * retry (o server responde 5xx); erros permanentes viram status:'failed' + 200.
 */
export async function processLancamento(id: string): Promise<void> {
  const doc = await getLancamento(id)
  if (!doc) {
    console.log(`[${id}] documento inexistente — nada a fazer`)
    return // 200: não re-tentar
  }
  if (doc.landingStatus === 'ready') {
    console.log(`[${id}] já está ready — idempotente, sai`)
    return // 200: o at-least-once do Cloud Tasks para aqui
  }

  try {
    await setStep(id, 'Lendo o material do lançamento…')
    const pdf = await r2Transient(() => getObject(doc.pdfKey))

    let ex
    try {
      ex = extract(new Uint8Array(pdf))
    } catch (e) {
      // PDF corrompido/ilegível → permanente (retry não conserta)
      console.error(`[${id}] extract falhou:`, e)
      await setFailed(id, 'Não conseguimos ler este arquivo. Tente exportar o PDF novamente ou fale com o suporte.')
      return
    }

    await setStep(id, 'Separando as imagens…')
    const gallery: Asset[] = []
    for (const im of ex.images) {
      // chave determinística → reprocessamento sobrescreve, não duplica
      const key = `lancamentos/${id}/assets/${im.hash.slice(0, 16)}.jpg`
      await r2Transient(() => putObject(key, im.jpeg, 'image/jpeg'))
      gallery.push({
        id: im.hash.slice(0, 16),
        url: publicUrl(key), // pública e permanente
        kind: im.kind,
        page: im.page,
        w: im.w,
        h: im.h,
      })
    }

    await setStep(id, 'Montando sua página…')
    const useVision = ex.textCoverageChars < LOW_COVERAGE
    // fatia: só caminho de texto (UPSIDE tem texto bom). Vision entra no worker completo.
    const text = await mapFromText(ex.fullText) // pode lançar TransientError (429/5xx Vertex)
    const merged = mergeExtractions(text.raw, null)
    const pageData = buildPuckData(merged, gallery, doc.slug)

    // preenche title/description do development só se ainda vazios (não
    // sobrescreve o que o corretor tiver editado num reprocessamento)
    const fill: { title?: string; description?: string } = {}
    if (!doc.title && merged.nome.value) fill.title = merged.nome.value
    if (!doc.description && merged.sobreTexto.value) fill.description = merged.sobreTexto.value

    await setReady(id, {
      pageData,
      galleryAssets: gallery,
      fill,
      meta: {
        nome: merged.nome.value ?? null,
        coverageChars: ex.textCoverageChars,
        path: useVision ? 'vision' : 'text',
      },
    })
    console.log(`[${id}] ready — ${gallery.length} assets, path=text`)
  } catch (e) {
    if (e instanceof TransientError) throw e // → server 5xx → Cloud Tasks retry
    console.error(`[${id}] erro permanente inesperado:`, (e as Error).message)
    await setFailed(id, 'Ocorreu um erro ao montar sua página. Já fomos avisados e vamos verificar.')
  }
}
