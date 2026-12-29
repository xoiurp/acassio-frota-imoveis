import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { PropertyDetail } from './PropertyDetail'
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

  const canonical = `/imovel/${slug}`
  const local = [property.neighborhood, property.city].filter(Boolean).join(', ')
  const title = local ? `${property.title} em ${local}` : property.title
  const description = (
    (property.description || '').replace(/\s+/g, ' ').trim() ||
    `Veja fotos e detalhes de ${property.title}${local ? ` em ${local}` : ''} e fale com Acássio Frota no WhatsApp.`
  ).slice(0, 155)
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: property.images[0] ? [{ url: property.images[0], alt: title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: property.images[0] ? [property.images[0]] : undefined,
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
