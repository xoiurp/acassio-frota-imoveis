'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bed, Bath, Maximize } from 'lucide-react'
import { formatPrice } from '@/lib/formatters'
import type { Property } from '@/types/property'

interface PropertyCardProps {
  property: Property
  className?: string
}

export function PropertyCard({ property, className = '' }: PropertyCardProps) {
  return (
    <Link
      href={`/imovel/${property.slug}`}
      className={`property-card group block rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-smolka-surface)] ${className}`}
    >
      {/* Image container */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '3/2' }}>
        <Image
          src={property.images[0]}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-slow ease-luxury group-hover:scale-[1.04]"
        />

        {/* Category badge */}
        <span className="absolute left-3 top-3 rounded-[var(--radius-sm)] bg-[var(--color-smolka-primary)]/80 px-2.5 py-1 font-body text-[11px] font-medium text-white backdrop-blur-sm">
          {property.categoryName}
        </span>

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-base group-hover:bg-black/40">
          <span className="translate-y-2 font-body text-sm font-medium text-white opacity-0 transition-all duration-base group-hover:translate-y-0 group-hover:opacity-100">
            Ver imóvel
          </span>
        </div>

        {/* Price on hover (inside overlay) */}
        <div className="absolute bottom-3 right-3 translate-y-1 opacity-0 transition-all duration-base group-hover:translate-y-0 group-hover:opacity-100">
          <span className="rounded-[var(--radius-sm)] bg-white/90 px-3 py-1.5 font-display text-base font-semibold text-[var(--color-smolka-primary)] backdrop-blur-sm">
            {formatPrice(property.price, property.priceVisible)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="font-body text-[11px] uppercase tracking-wider text-[var(--color-smolka-text-muted)]">
          {property.publicLocation}
        </p>
        <h3 className="mt-1.5 font-display text-lg font-medium leading-snug text-[var(--color-smolka-primary)] line-clamp-1">
          {property.title}
        </h3>

        {/* Price (visible by default, hidden on hover via parent) */}
        <p className="mt-2 font-display text-xl font-semibold text-[var(--color-smolka-accent)]">
          {formatPrice(property.price, property.priceVisible)}
        </p>

        {/* Specs — cada ícone só aparece quando o imóvel tem o atributo (> 0) */}
        {(property.bedrooms > 0 || property.bathrooms > 0 || property.areaPrivate > 0) && (
          <div className="mt-3 flex items-center gap-4 border-t border-[var(--color-smolka-border-light)] pt-3">
            {property.bedrooms > 0 && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Bed className="h-3.5 w-3.5" />
                <span className="font-body text-xs">{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms > 0 && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Bath className="h-3.5 w-3.5" />
                <span className="font-body text-xs">{property.bathrooms}</span>
              </div>
            )}
            {property.areaPrivate > 0 && (
              <div className="flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <Maximize className="h-3.5 w-3.5" />
                <span className="font-body text-xs">{property.areaPrivate}m²</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
