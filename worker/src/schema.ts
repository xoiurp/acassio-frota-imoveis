import { z } from 'zod'

/**
 * Schema da FATIA (Hero/Sobre/CTA) — nasce como subconjunto do schema final.
 * Campos numéricos, tipologias e plantas ficam de fora (escopo isca).
 */

export const AssetKind = z.enum([
  'render_fachada',
  'perspectiva',
  'ambiente',
  'mapa',
  'logo',
  'planta',
  'decorativa',
])
export type AssetKind = z.infer<typeof AssetKind>

export const Asset = z.object({
  id: z.string(),
  url: z.string(), // R2 (preenchido no upload; no run local fica como id://<hash>)
  kind: AssetKind,
  page: z.number().int(),
  w: z.number(),
  h: z.number(),
})
export type Asset = z.infer<typeof Asset>

/** O que o LLM devolve (campos textuais da fatia). */
export const LancamentoExtraction = z.object({
  nome: z.string(),
  tagline: z.string().nullable(),
  sobreTexto: z.string().nullable(),
})
export type LancamentoExtraction = z.infer<typeof LancamentoExtraction>

/** Proveniência por campo — merge auditável (§2 do plano). */
export type Provenance = 'text' | 'vision' | 'merged' | 'default'
export type Sourced<T> = { value: T; source: Provenance }
export type ExtractionSourced = {
  [K in keyof LancamentoExtraction]: Sourced<LancamentoExtraction[K]>
}

/** JSON Schema para o responseSchema do Vertex (subset espelhando o Zod).
 *  maxLength não é decoração: sem ele o modelo despeja o book inteiro no
 *  tagline, estoura maxOutputTokens e o JSON volta truncado. */
export const VERTEX_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    nome: { type: 'STRING', description: 'Nome do empreendimento.', maxLength: 80 },
    tagline: {
      type: 'STRING',
      description: 'UMA frase curta e aspiracional, no máximo 12 palavras.',
      maxLength: 90,
      nullable: true,
    },
    sobreTexto: {
      type: 'STRING',
      description: 'Resumo institucional aspiracional de 2 a 4 frases.',
      maxLength: 600,
      nullable: true,
    },
  },
  // os três obrigatórios (nullable cobre "não achei"): sem isso o modelo
  // simplesmente omite sobreTexto e a landing nasce sem o bloco Sobre.
  required: ['nome', 'tagline', 'sobreTexto'],
} as const
