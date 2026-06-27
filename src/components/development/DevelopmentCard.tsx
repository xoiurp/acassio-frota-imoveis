'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bed, Maximize, Building2 } from 'lucide-react'
import { formatPrice } from '@/lib/formatters'
import { getRegionBySlug } from '@/lib/repositories/regions.repository'
import type { Development } from '@/types/development'

interface DevelopmentCardProps {
  development: Development
  className?: string
}

function formatRange(from?: number, to?: number, suffix = ''): string | null {
  if (from && to && from !== to) return `${from}–${to}${suffix}`
  if (from) return `${from}${suffix}`
  if (to) return `${to}${suffix}`
  return null
}

export function DevelopmentCard({
  development,
  className = '',
}: DevelopmentCardProps) {
  const cover =
    development.images.find((i) => i.isCover) ?? development.images[0]
  const regionName = getRegionBySlug(development.regionId)?.name
  const location = [development.neighborhood, development.city, regionName]
    .filter(Boolean)
    .join(', ')

  const areaRange = formatRange(
    development.areaFrom,
    development.areaTo,
    'm²',
  )
  const bedroomsRange = formatRange(
    development.bedroomsFrom,
    development.bedroomsTo,
  )

  return (
    <Link
      href={`/lancamento/${development.slug}`}
      className={`development-card group block rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-smolka-surface)] ${className}`}
    >
      {/* Image container */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '3/2' }}>
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt || development.title}
            fill
            className="object-cover transition-transform duration-slow ease-luxury group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--color-smolka-surface-2)]">
            <Building2 className="h-10 w-10 text-[var(--color-smolka-text-light)]" />
          </div>
        )}

        {/* Launch badge */}
        <span className="absolute left-3 top-3 rounded-[var(--radius-sm)] bg-[var(--color-smolka-accent)]/90 px-2.5 py-1 font-body text-[11px] font-medium text-white backdrop-blur-sm">
          Lançamento
        </span>

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-base group-hover:bg-black/40">
          <span className="translate-y-2 font-body text-sm font-medium text-white opacity-0 transition-all duration-base group-hover:translate-y-0 group-hover:opacity-100">
            Ver lançamento
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {development.developerName && (
          <p className="font-body text-[11px] uppercase tracking-wider text-[var(--color-smolka-accent)]">
            {development.developerName}
          </p>
        )}
        <p className="mt-1 font-body text-[11px] uppercase tracking-wider text-[var(--color-smolka-text-muted)]">
          {location}
        </p>
        <h3 className="mt-1.5 font-display text-lg font-medium leading-snug text-[var(--color-smolka-primary)] line-clamp-1">
          {development.title}
        </h3>

        {development.priceFrom != null && (
          <p className="mt-2 font-display text-xl font-semibold text-[var(--color-smolka-accent)]">
            A partir de {formatPrice(development.priceFrom)}
          </p>
        )}

        {(areaRange || bedroomsRange || development.unitsAvailable != null) && (
          <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[var(--color-smolka-border-light)] pt-3">
            {bedroomsRange && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Bed className="h-3.5 w-3.5" />
                <span className="font-body text-xs">{bedroomsRange}</span>
              </div>
            )}
            {areaRange && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Maximize className="h-3.5 w-3.5" />
                <span className="font-body text-xs">{areaRange}</span>
              </div>
            )}
            {development.unitsAvailable != null && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Building2 className="h-3.5 w-3.5" />
                <span className="font-body text-xs">
                  {development.unitsAvailable} unidades
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
