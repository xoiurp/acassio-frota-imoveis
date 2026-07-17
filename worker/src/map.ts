import { geminiStructured } from './vertex.ts'
import {
  LancamentoExtraction,
  VERTEX_RESPONSE_SCHEMA,
  type ExtractionSourced,
  type Provenance,
} from './schema.ts'

const SYSTEM = `Você extrai dados de um book de lançamento imobiliário para uma landing RESUMO (isca de conversão). Extraia apenas:
- nome: o nome do empreendimento.
- tagline: UMA frase curta e aspiracional (máximo ~12 palavras). Nunca um parágrafo.
- sobreTexto: um texto-resumo institucional aspiracional (2 a 4 frases).
NÃO invente; campos ausentes = null. Não inclua tipologias, metragens, plantas nem valores.`

/** title-case preservando siglas curtas (CSX), removendo pontos de logo. */
export function normalizeName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => {
      const clean = w.replace(/\.+$/g, '') // "UPSIDE." -> "UPSIDE"
      if (/^[A-ZÀ-Ý0-9]{2,4}$/.test(clean)) return clean // sigla curta: mantém
      return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()
    })
    .join(' ')
}

type RawExtraction = { nome: string; tagline: string | null; sobreTexto: string | null }

/** Extração pelo caminho de texto (Vertex structured output). */
export async function mapFromText(fullText: string): Promise<{
  raw: RawExtraction
  ms: number
  costUsd: number
}> {
  const r = await geminiStructured(SYSTEM, [{ text: 'TEXTO DO BOOK:\n' + fullText }], VERTEX_RESPONSE_SCHEMA)
  const parsed = LancamentoExtraction.parse(r.obj)
  return { raw: parsed, ms: r.ms, costUsd: r.costUsd }
}

/**
 * Merge campo a campo com precedência ao texto (§2 do plano). Vision preenche
 * só os buracos. Cada campo carrega proveniência. Na fatia, `vision` é null
 * (UPSIDE tem texto bom); a estrutura já é a final, não descartável.
 */
export function mergeExtractions(
  text: RawExtraction | null,
  vision: RawExtraction | null,
): ExtractionSourced {
  const pick = <K extends keyof RawExtraction>(k: K) => {
    const tv = text?.[k]
    if (tv !== undefined && tv !== null && tv !== '') return { value: tv, source: 'text' as Provenance }
    const vv = vision?.[k]
    if (vv !== undefined && vv !== null && vv !== '') return { value: vv, source: 'vision' as Provenance }
    return { value: null as RawExtraction[K], source: 'default' as Provenance }
  }
  const merged = {
    nome: pick('nome'),
    tagline: pick('tagline'),
    sobreTexto: pick('sobreTexto'),
  }
  // normalização determinística pós-merge (fora do LLM)
  if (merged.nome.value) merged.nome = { value: normalizeName(merged.nome.value), source: merged.nome.source }
  return merged as ExtractionSourced
}
