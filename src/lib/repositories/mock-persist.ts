/**
 * Resultado padrão de uma operação de escrita mockada no CRM.
 *
 * Enquanto não há Firebase, nenhuma escrita é persistida. As funções
 * `create*Mock`/`update*Mock` montam o registro que SERIA gravado e devolvem
 * este envelope com `persisted: false`, para a UI deixar claro ao corretor que
 * o salvar real entra no Plano 4.
 */
export type MockPersistResult<T> = {
  persisted: false
  reason: 'firebase-not-connected'
  record: T
}

export function mockPersist<T>(record: T): MockPersistResult<T> {
  return { persisted: false, reason: 'firebase-not-connected', record }
}

/** Gera um id temporário para registros ainda não persistidos. */
export function draftId(prefix: string): string {
  return `${prefix}-draft-${Date.now()}`
}

/** Slug ASCII a partir de um título livre (acentos removidos). */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
