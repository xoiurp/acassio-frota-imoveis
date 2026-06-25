'use client'

import { useMemo } from 'react'
import { useQueryState } from 'nuqs'
import { PropertyFilters } from '@/components/property/PropertyFilters'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { MOCK_PROPERTIES } from '@/lib/properties'

export function SearchContent() {
  const [tipo] = useQueryState('tipo')
  const [regiao] = useQueryState('regiao')
  const [quartos] = useQueryState('quartos')
  const [ordem] = useQueryState('ordem')

  const filtered = useMemo(() => {
    let results = [...MOCK_PROPERTIES]

    if (tipo) {
      results = results.filter((p) => p.category === tipo)
    }
    if (regiao) {
      results = results.filter((p) => p.region === regiao)
    }
    if (quartos) {
      const min = parseInt(quartos, 10)
      results = results.filter((p) => p.bedrooms >= min)
    }

    switch (ordem) {
      case 'preco_asc':
        results.sort((a, b) => a.price - b.price)
        break
      case 'preco_desc':
        results.sort((a, b) => b.price - a.price)
        break
      case 'area_desc':
        results.sort((a, b) => b.areaPrivate - a.areaPrivate)
        break
      default:
        break
    }

    return results
  }, [tipo, regiao, quartos, ordem])

  return (
    <>
      <PropertyFilters />
      <div className="mt-4 mb-6 font-body text-sm text-[var(--color-smolka-text-muted)]">
        {filtered.length} {filtered.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}
      </div>
      <PropertyGrid properties={filtered} />
    </>
  )
}
