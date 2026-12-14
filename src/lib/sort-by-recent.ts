import type { TimestampLike } from '@/types/common'

/**
 * Ordenação "mais recente primeiro" por createdAt.
 *
 * Os mappers gravam createdAt como string ISO, mas um documento antigo (ou
 * vindo de outro fluxo) pode trazer Date ou Timestamp do Firestore — por isso
 * o helper aceita os três formatos e nunca quebra: sem data (ou data
 * inválida) o item vai pro fim da lista.
 */

/** Valor de data como pode vir do Firestore. */
export type CreatedAtValue =
  | TimestampLike
  | Date
  | { seconds?: number; nanoseconds?: number; toDate?: () => Date }
  | null
  | undefined

/** ms desde epoch, ou null quando não há data válida. */
export function createdAtMs(value: CreatedAtValue): number | null {
  if (value == null) return null
  if (value instanceof Date) {
    const ms = value.getTime()
    return Number.isNaN(ms) ? null : ms
  }
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      try {
        const ms = value.toDate().getTime()
        return Number.isNaN(ms) ? null : ms
      } catch {
        return null
      }
    }
    if (typeof value.seconds === 'number') {
      return value.seconds * 1000 + Math.floor((value.nanoseconds ?? 0) / 1e6)
    }
    return null
  }
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : ms
}

/** Mais recente primeiro; sem createdAt (ou inválido) vai pro fim. */
export function compareByCreatedAtDesc<T extends { createdAt?: CreatedAtValue }>(
  a: T,
  b: T,
): number {
  const ma = createdAtMs(a.createdAt)
  const mb = createdAtMs(b.createdAt)
  if (ma === null && mb === null) return 0
  if (ma === null) return 1
  if (mb === null) return -1
  return mb - ma
}

/** Cópia da lista ordenada por createdAt decrescente (mais recente primeiro). */
export function sortByCreatedAtDesc<T extends { createdAt?: CreatedAtValue }>(
  items: readonly T[],
): T[] {
  return [...items].sort(compareByCreatedAtDesc)
}
