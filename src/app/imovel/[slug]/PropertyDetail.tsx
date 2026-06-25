'use client'

import Link from 'next/link'
import { Bed, Bath, Maximize, Grid3X3, MapPin, ArrowLeft } from 'lucide-react'
import { PropertyGallery } from '@/components/property/PropertyGallery'
import { PropertyMap } from '@/components/property/PropertyMap'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { PropertyCard } from '@/components/property/PropertyCard'
import { formatPrice, MOCK_PROPERTIES } from '@/lib/properties'
import type { Property } from '@/types/property'

interface PropertyDetailProps {
  property: Property
}

export function PropertyDetail({ property }: PropertyDetailProps) {
  const similar = MOCK_PROPERTIES.filter(
    (p) => p.region === property.region && p.id !== property.id,
  ).slice(0, 3)

  const specs = [
    ...(property.bedrooms > 0
      ? [{ icon: Bed, value: property.bedrooms, label: 'Dormitórios' }]
      : []),
    ...(property.bathrooms > 0
      ? [{ icon: Bath, value: property.bathrooms, label: 'Banheiros' }]
      : []),
    { icon: Maximize, value: `${property.areaPrivate}m²`, label: 'Área privativa' },
    ...(property.areaTotal
      ? [
          {
            icon: Grid3X3,
            value: `${property.areaTotal}m²`,
            label: 'Área total',
          },
        ]
      : []),
  ]

  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-16 lg:px-10">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2">
        <Link
          href="/busca"
          className="flex items-center gap-1.5 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:text-[var(--color-smolka-accent)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao portfólio
        </Link>
      </div>

      {/* Gallery */}
      <PropertyGallery images={property.images} title={property.title} />

      {/* Content */}
      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        {/* Left — Details */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="rounded-[var(--radius-sm)] bg-[var(--color-smolka-accent)]/10 px-2.5 py-1 font-body text-xs font-medium text-[var(--color-smolka-accent)]">
              {property.category}
            </span>
            <span className="font-body text-xs text-[var(--color-smolka-text-light)]">
              Cód. {property.code}
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-medium text-[var(--color-smolka-primary)] md:text-4xl">
            {property.title}
          </h1>

          <div className="mt-2 flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
            <MapPin className="h-4 w-4" />
            <span className="font-body text-sm">{property.location}</span>
          </div>

          {/* Price */}
          <p className="mt-6 font-display text-3xl font-semibold text-[var(--color-smolka-accent)] md:text-4xl">
            {formatPrice(property.price)}
          </p>

          {/* Specs grid */}
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-4 text-center"
              >
                <spec.icon className="mx-auto h-5 w-5 text-[var(--color-smolka-accent)]" />
                <p className="mt-2 font-display text-xl font-semibold text-[var(--color-smolka-primary)]">
                  {spec.value}
                </p>
                <p className="mt-0.5 font-body text-[11px] uppercase tracking-wider text-[var(--color-smolka-text-muted)]">
                  {spec.label}
                </p>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="mt-10">
            <h2 className="font-display text-xl font-medium text-[var(--color-smolka-primary)]">
              Sobre o imóvel
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              {property.description}
            </p>
          </div>

          {/* Map */}
          <div className="mt-10">
            <h2 className="mb-4 font-display text-xl font-medium text-[var(--color-smolka-primary)]">
              Localização
            </h2>
            <PropertyMap region={property.region} />
          </div>
        </div>

        {/* Right — CTA sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4 rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-6">
            <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
              Interessado neste imóvel?
            </p>
            <h3 className="font-display text-lg font-medium text-[var(--color-smolka-primary)]">
              Agende uma visita
            </h3>
            <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
              Nossa equipe está pronta para apresentar este imóvel com todos os
              detalhes que você merece.
            </p>
            <WhatsAppButton
              message={property.whatsappMsg}
              variant="green"
              className="w-full justify-center"
            >
              Falar pelo WhatsApp
            </WhatsAppButton>
            <WhatsAppButton
              message={property.whatsappMsg}
              variant="outline"
              className="w-full justify-center"
            >
              Agendar visita
            </WhatsAppButton>
          </div>
        </div>
      </div>

      {/* Similar properties */}
      {similar.length > 0 && (
        <div className="mt-16 border-t border-[var(--color-smolka-border-light)] pt-12">
          <h2 className="mb-6 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
            Imóveis similares
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {similar.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
