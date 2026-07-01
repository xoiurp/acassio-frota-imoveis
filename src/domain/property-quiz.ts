import type { PublicProperty } from '@/types/property'

export type QuizAnswers = {
  orcamento: 'ate-500k' | '500k-1mi' | '1mi-3mi' | 'acima-3mi'
  objetivo: 'morar' | 'investir' | 'airbnb'
  regiao: string // slug ou 'indiferente'
  tipo: string // slug ou 'tanto-faz'
  quartos: 1 | 2 | 3 | 4
}

const ORCAMENTO_MAX: Record<QuizAnswers['orcamento'], number> = {
  'ate-500k': 500_000,
  '500k-1mi': 1_000_000,
  '1mi-3mi': 3_000_000,
  'acima-3mi': Number.POSITIVE_INFINITY,
}

/**
 * Recomenda imóveis pelo perfil. Aplica todos os filtros; se nada bate, relaxa
 * progressivamente (tipo → quartos → região), mantendo sempre o orçamento.
 * Ordena por afinidade com o objetivo + destaque. Retorna até 6.
 */
export function filterQuizMatches(
  properties: PublicProperty[],
  answers: QuizAnswers,
): PublicProperty[] {
  const budget = ORCAMENTO_MAX[answers.orcamento]

  const byBudget = (p: PublicProperty) => !p.priceVisible || p.price <= budget
  const byRegion = (p: PublicProperty) =>
    answers.regiao === 'indiferente' || p.regionId === answers.regiao
  const byType = (p: PublicProperty) =>
    answers.tipo === 'tanto-faz' || p.categoryId === answers.tipo
  const byRooms = (p: PublicProperty) => (p.bedrooms ?? 0) >= answers.quartos

  const rank = (p: PublicProperty): number => {
    let score = p.featured ? 2 : 0
    if (answers.objetivo === 'airbnb' && p.purpose === 'seasonal') score += 3
    if (answers.objetivo === 'morar' && p.purpose === 'sale') score += 1
    if (answers.objetivo === 'investir' && p.featured) score += 1
    return score
  }

  const filterSets = [
    [byBudget, byRegion, byType, byRooms],
    [byBudget, byRegion, byRooms],
    [byBudget, byRegion],
    [byBudget],
  ]

  for (const filters of filterSets) {
    const matched = properties.filter((p) => filters.every((f) => f(p)))
    if (matched.length > 0) {
      return [...matched].sort((a, b) => rank(b) - rank(a)).slice(0, 6)
    }
  }
  return []
}
