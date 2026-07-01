import { describe, it, expect } from 'vitest'
import { mergeTaxonomies } from './taxonomy-merge'

type T = { slug: string; name: string; order: number; active: boolean }

const seed: T[] = [
  { slug: 'a', name: 'A seed', order: 1, active: true },
  { slug: 'b', name: 'B seed', order: 2, active: true },
]

describe('mergeTaxonomies', () => {
  it('inclui extras do Firestore ordenados', () => {
    const extra: T[] = [{ slug: 'c', name: 'C', order: 3, active: true }]
    expect(mergeTaxonomies(seed, extra).map((t) => t.slug)).toEqual(['a', 'b', 'c'])
  })

  it('seed tem precedência em colisão de slug', () => {
    const extra: T[] = [{ slug: 'a', name: 'A firestore', order: 9, active: true }]
    const a = mergeTaxonomies(seed, extra).find((t) => t.slug === 'a')
    expect(a?.name).toBe('A seed')
  })

  it('remove inativos', () => {
    const extra: T[] = [{ slug: 'z', name: 'Z', order: 5, active: false }]
    expect(mergeTaxonomies(seed, extra).some((t) => t.slug === 'z')).toBe(false)
  })
})
