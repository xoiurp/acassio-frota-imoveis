'use client'

import type { ReactNode } from 'react'
import { Bed, Bath, Maximize, Tag, Car, Check } from 'lucide-react'
import { PropertyMap } from '@/components/property/PropertyMap'
import { PropertyCard } from '@/components/property/PropertyCard'
import { DetailMasthead } from '@/components/detail/DetailMasthead'
import { DetailGallery } from '@/components/detail/DetailGallery'
import { DetailTiles } from '@/components/detail/DetailTiles'
import { DetailSection } from '@/components/detail/DetailSection'
import { DetailContactCard } from '@/components/detail/DetailContactCard'
import { ListingCta } from '@/components/listing/ListingCta'
import { ACASSIO } from '@/lib/constants'
import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'

interface PropertyDetailProps {
  property: PublicProperty
  similar: PublicProperty[]
}

const ICON = { size: 24, strokeWidth: 1.6 } as const

export function PropertyDetail({ property, similar }: PropertyDetailProps) {
  const tiles: { icon: ReactNode; value: string; label: string }[] = [
    {
      icon: <Tag {...ICON} />,
      value: formatPrice(property.price, property.priceVisible),
      label: 'Valor',
    },
    ...(property.areaPrivate > 0
      ? [
          {
            icon: <Maximize {...ICON} />,
            value: `${property.areaPrivate}m²`,
            label: 'Área privativa',
          },
        ]
      : []),
    ...(property.bedrooms > 0
      ? [
          {
            icon: <Bed {...ICON} />,
            value: String(property.bedrooms),
            label: 'Dormitórios',
          },
        ]
      : []),
    ...(property.bathrooms > 0
      ? [
          {
            icon: <Bath {...ICON} />,
            value: String(property.bathrooms),
            label: 'Banheiros',
          },
        ]
      : []),
    ...(property.parkingSpaces && property.parkingSpaces > 0
      ? [
          {
            icon: <Car {...ICON} />,
            value: String(property.parkingSpaces),
            label: 'Vagas',
          },
        ]
      : []),
  ]

  const whatsappHref = ACASSIO.whatsappUrl(property.whatsappMessage)

  return (
    <>
      <DetailMasthead
        backHref="/busca"
        backLabel="Voltar ao portfólio"
        badge={property.categoryName}
        code={property.code}
        title={property.title}
        location={property.publicLocation}
      />

      <DetailGallery
        images={property.images}
        photoCount={property.images.length}
      />

      <div
        className="detail-body-grid"
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '40px clamp(20px,5vw,48px) 56px',
          display: 'grid',
          gridTemplateColumns: '1fr 360px',
          gap: 44,
          alignItems: 'start',
        }}
      >
        <div>
          <DetailTiles tiles={tiles} />

          <DetailSection title="Sobre o imóvel">
            <p
              style={{
                font: "400 15.5px/1.75 'Hanken Grotesk',sans-serif",
                color: '#5b6770',
                whiteSpace: 'pre-line',
                margin: 0,
              }}
            >
              {property.description}
            </p>
          </DetailSection>

          {property.amenities.length > 0 ? (
            <DetailSection title="Diferenciais">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      font: "500 14.5px 'Hanken Grotesk',sans-serif",
                      color: '#3a474d',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: '#EAF0EF',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={15} stroke="#1F4E5F" strokeWidth={2.4} />
                    </span>
                    {amenity}
                  </div>
                ))}
              </div>
            </DetailSection>
          ) : null}

          <DetailSection title="Localização">
            <PropertyMap region={property.regionId} lat={property.lat} lng={property.lng} />
          </DetailSection>
        </div>

        <DetailContactCard
          eyebrow="Interessado neste imóvel?"
          title="Agende uma visita"
          text="Apresento este imóvel com todos os detalhes e organizo a melhor data para a sua visita."
          whatsappHref={whatsappHref}
          secondaryLabel="Agendar visita"
          leadSource={`imovel:${property.slug}`}
          leadContext={`Visita — ${property.title} (código ${property.code})`}
        />
      </div>

      {similar.length > 0 ? (
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 clamp(20px,5vw,48px) 64px',
          }}
        >
          <div
            style={{
              borderTop: '1px solid #EDF0F0',
              paddingTop: 44,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                font: "600 11px 'Hanken Grotesk',sans-serif",
                letterSpacing: '0.24em',
                color: '#AD8246',
                textTransform: 'uppercase',
              }}
            >
              Continue explorando
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontWeight: 600,
                fontSize: 30,
                color: '#182A33',
                margin: '8px 0 0',
              }}
            >
              Imóveis similares
            </h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: 26,
            }}
          >
            {similar.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      ) : null}

      <ListingCta
        title="Vamos visitar este imóvel juntos?"
        href={whatsappHref}
      />
    </>
  )
}
