/** Remove o `id` (que vira o doc id no Firestore) do objeto a gravar. */
export function stripId<T extends { id: string }>(entity: T): Omit<T, 'id'> {
  const { id: _id, ...rest } = entity
  return rest
}

/** Reanexa o doc id ao data lido do Firestore. */
export function withId<T>(id: string, data: T): T & { id: string } {
  return { ...data, id }
}
