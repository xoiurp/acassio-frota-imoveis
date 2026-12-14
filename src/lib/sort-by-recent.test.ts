import { describe, expect, it } from 'vitest'
import { createdAtMs, sortByCreatedAtDesc } from './sort-by-recent'

describe('createdAtMs', () => {
  it('lê string ISO', () => {
    expect(createdAtMs('2026-12-10T10:00:00.000Z')).toBe(Date.parse('2026-12-10T10:00:00.000Z'))
  })

  it('lê Date', () => {
    expect(createdAtMs(new Date('2026-12-10T10:00:00.000Z'))).toBe(
      Date.parse('2026-12-10T10:00:00.000Z'),
    )
  })

  it('lê Timestamp do Firestore ({ seconds, nanoseconds } e { toDate })', () => {
    expect(createdAtMs({ seconds: 1765360800, nanoseconds: 0 })).toBe(1765360800 * 1000)
    expect(createdAtMs({ toDate: () => new Date('2026-12-10T10:00:00.000Z') })).toBe(
      Date.parse('2026-12-10T10:00:00.000Z'),
    )
  })

  it('retorna null para ausente ou inválido (nunca quebra)', () => {
    expect(createdAtMs(null)).toBeNull()
    expect(createdAtMs(undefined)).toBeNull()
    expect(createdAtMs('now')).toBeNull()
    expect(createdAtMs({})).toBeNull()
  })
})

describe('sortByCreatedAtDesc', () => {
  it('ordena mais recente primeiro', () => {
    const items = [
      { id: 'antigo', createdAt: '2026-11-01T00:00:00.000Z' },
      { id: 'novo', createdAt: '2026-12-10T00:00:00.000Z' },
      { id: 'meio', createdAt: '2026-11-20T00:00:00.000Z' },
    ]
    expect(sortByCreatedAtDesc(items).map((i) => i.id)).toEqual(['novo', 'meio', 'antigo'])
  })

  it('documento sem createdAt vai pro fim, sem quebrar', () => {
    const items = [
      { id: 'sem-data' },
      { id: 'novo', createdAt: '2026-12-10T00:00:00.000Z' },
      { id: 'invalido', createdAt: 'now' },
      { id: 'antigo', createdAt: '2026-11-01T00:00:00.000Z' },
    ]
    expect(sortByCreatedAtDesc(items).map((i) => i.id)).toEqual([
      'novo',
      'antigo',
      'sem-data',
      'invalido',
    ])
  })

  it('não muta a lista original', () => {
    const items = [
      { id: 'a', createdAt: '2026-11-01T00:00:00.000Z' },
      { id: 'b', createdAt: '2026-12-10T00:00:00.000Z' },
    ]
    sortByCreatedAtDesc(items)
    expect(items.map((i) => i.id)).toEqual(['a', 'b'])
  })
})
