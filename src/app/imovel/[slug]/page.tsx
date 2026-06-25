import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { PropertyDetail } from './PropertyDetail'
import { MOCK_PROPERTIES, getPropertyBySlug, formatPrice } from '@/lib/properties'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return MOCK_PROPERTIES.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const property = getPropertyBySlug(slug)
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
  const property = getPropertyBySlug(slug)
  if (!property) notFound()

  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-20">
        <PropertyDetail property={property} />
      </main>
      <Footer />
    </>
  )
}
