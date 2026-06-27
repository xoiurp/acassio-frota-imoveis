import { describe, expect, it } from 'vitest'
import { stripId, withId } from './firestore-mappers'

describe('firestore-mappers', () => {
  it('stripId remove o campo id', () => {
    expect(stripId({ id: 'x', a: 1 })).toEqual({ a: 1 })
  })
  it('withId reanexa o id ao data', () => {
    expect(withId('x', { a: 1 })).toEqual({ id: 'x', a: 1 })
  })
  it('round-trip preserva o resto', () => {
    const entity = { id: 'x', a: 1, b: 'c' }
    expect(withId('x', stripId(entity))).toEqual(entity)
  })
})
