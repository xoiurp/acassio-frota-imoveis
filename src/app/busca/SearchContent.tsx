'use client'

import { useMemo } from 'react'
import { useQueryState } from 'nuqs'
import { PropertyFilters } from '@/components/property/PropertyFilters'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { filterPublicProperties } from '@/lib/repositories/properties.mappers'
import type { PublicProperty, PublicPropertyFilters } from '@/types/property'

function normalizeOrder(order: string | null): PublicPropertyFilters['orderBy'] {
  switch (order) {
    case 'preco_asc':
      return 'price_asc'
    case 'preco_desc':
      return 'price_desc'
    case 'area_desc':
      return 'area_desc'
    default:
      return 'recent'
  }
}

export function SearchContent({ properties }: { properties: PublicProperty[] }) {
  const [tipo] = useQueryState('tipo')
  const [regiao] = useQueryState('regiao')
  const [quartos] = useQueryState('quartos')
  const [ordem] = useQueryState('ordem')

  const filtered = useMemo(() => {
    return filterPublicProperties(properties, {
      categoryId: tipo,
      regionId: regiao,
      minBedrooms: quartos ? parseInt(quartos, 10) : null,
      orderBy: normalizeOrder(ordem),
    })
  }, [properties, tipo, regiao, quartos, ordem])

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
