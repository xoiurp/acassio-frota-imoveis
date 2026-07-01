import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { PropertyDetail } from './PropertyDetail'
import { formatPrice } from '@/lib/formatters'
import {
  getPublicPropertyBySlug,
  listPropertiesByRegion,
} from '@/lib/repositories/properties.public'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const property = await getPublicPropertyBySlug(slug)
  if (!property) return { title: 'Imóvel não encontrado' }

  return {
    title: `${property.title} — ${formatPrice(property.price)}`,
    description: property.description.slice(0, 155),
    openGraph: {
      images: [{ url: property.images[0] }],
    },
  }
}

export default async function ImovelPage({ params }: Props) {
  const { slug } = await params
  const property = await getPublicPropertyBySlug(slug)
  if (!property) notFound()

  const similar = await listPropertiesByRegion(property.regionId, {
    excludeId: property.id,
    limit: 3,
  })

  return (
    <>
      <AcassioNav />
      <main id="main-content">
        <PropertyDetail property={property} similar={similar} />
      </main>
      <AcassioFooter />
    </>
  )
}
