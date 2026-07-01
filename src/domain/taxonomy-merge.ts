/**
 * Mescla taxonomia seed (código) com extras (Firestore): dedup por slug com o
 * seed tendo precedência, mantém só ativos e ordena por `order`.
 */
export function mergeTaxonomies<T extends { slug: string; order: number; active: boolean }>(
  seed: T[],
  extra: T[],
): T[] {
  const bySlug = new Map<string, T>()
  for (const item of extra) bySlug.set(item.slug, item)
  for (const item of seed) bySlug.set(item.slug, item) // seed sobrescreve extra
  return [...bySlug.values()].filter((i) => i.active).sort((a, b) => a.order - b.order)
}
