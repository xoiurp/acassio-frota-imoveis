/**
 * Helpers puros de id/slug usados pelos mappers das entidades.
 *
 * `draftId` é só fallback: no admin real o id vem do Firestore
 * (`doc(collection(db, ...)).id`); os `build*FromInput` o usam apenas quando
 * nenhum id é fornecido.
 */

/** Gera um id temporário para registros sem id (fallback dos mappers). */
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
