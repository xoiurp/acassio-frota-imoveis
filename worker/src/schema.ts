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

/** JSON Schema para o responseSchema do Vertex (subset espelhando o Zod). */
export const VERTEX_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    nome: { type: 'STRING' },
    tagline: { type: 'STRING', nullable: true },
    sobreTexto: { type: 'STRING', nullable: true },
  },
  required: ['nome'],
} as const
