'use client'

import { PropertyCard } from './PropertyCard'
import type { Property } from '@/types/property'

interface PropertyGridProps {
  properties: Property[]
  loading?: boolean
}

export function PropertyGrid({ properties, loading }: PropertyGridProps) {
  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div
              className="rounded-[var(--radius-md)] bg-[var(--color-smolka-border-light)]"
              style={{ aspectRatio: '3/2' }}
            />
            <div className="mt-3 space-y-2 px-1">
              <div className="h-3 w-24 rounded bg-[var(--color-smolka-border-light)]" />
              <div className="h-5 w-48 rounded bg-[var(--color-smolka-border-light)]" />
              <div className="h-5 w-32 rounded bg-[var(--color-smolka-border-light)]" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-2xl font-light italic text-[var(--color-smolka-text-muted)]">
          Nenhum imóvel encontrado.
        </p>
        <p className="mt-2 font-body text-sm text-[var(--color-smolka-text-light)]">
          Tente ajustar os filtros ou entre em contato conosco.
        </p>
      </div>
    )
  }

  return (
    <div className="property-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}
