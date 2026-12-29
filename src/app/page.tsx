import type { Metadata } from 'next'
import { listFeaturedProperties, listPublicProperties } from '@/lib/repositories/properties.public'
import { listAllCategories } from '@/lib/repositories/categories.public'
import { listAllRegions } from '@/lib/repositories/regions.public'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { buildMapPins } from '@/components/home/map-data'
import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'
import { AcassioHero } from '@/components/home/AcassioHero'
import { StatStrip } from '@/components/home/StatStrip'
import { GoalsSection } from '@/components/home/GoalsSection'
import { WhyInvestSection } from '@/components/home/WhyInvestSection'
import {
  OpportunitiesSection,
  type OpportunityCard,
} from '@/components/home/OpportunitiesSection'
import { InteractiveMap } from '@/components/home/InteractiveMap'
import { FeaturedShowcaseSection } from '@/components/home/FeaturedShowcaseSection'
import { AboutAcassio } from '@/components/home/AboutAcassio'
import { CreatorSection } from '@/components/home/CreatorSection'
import { ProcessSection } from '@/components/home/ProcessSection'
import { FaqSection } from '@/components/home/FaqSection'
import { LeadCapture } from '@/components/home/LeadCapture'
import { FinalCta } from '@/components/home/FinalCta'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { PropertyQuiz } from '@/components/home/PropertyQuiz'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Corretor de imóveis em Florianópolis: lançamentos e studios para investimento',
  description:
    'Veja lançamentos e studios em Florianópolis, São José e Porto Belo com Acássio Frota. Conta aberta de Short Stay, fluxo na obra e atendimento direto no WhatsApp.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Corretor de imóveis em Florianópolis: lançamentos e studios',
    description:
      'Lançamentos e studios para investimento e Short Stay, com conta aberta e atendimento direto.',
    url: '/',
    type: 'website',
  },
}

function buildSpecs(p: PublicProperty): string {
  const parts: string[] = []
  if (p.bedrooms) parts.push(`${p.bedrooms} suítes`)
  if (p.parkingSpaces) parts.push(`${p.parkingSpaces} vagas`)
  if (p.areaPrivate) parts.push(`${p.areaPrivate} m²`)
  return parts.join(' · ')
}

function toCard(p: PublicProperty): OpportunityCard {
  return {
    slug: p.slug,
    image: p.images[0],
    badge: p.featured ? 'ALTO PADRÃO' : p.categoryName.toUpperCase(),
    badgeVariant: p.featured ? 'alto' : 'default',
    specs: buildSpecs(p),
    title: p.title,
    location: p.regionName || p.city,
    price: formatPrice(p.price, p.priceVisible),
  }
}

async function getOpportunities(): Promise<OpportunityCard[]> {
  const selected: PublicProperty[] = [...(await listFeaturedProperties())]
  if (selected.length < 6) {
    const seen = new Set(selected.map((p) => p.id))
    for (const p of await listPublicProperties()) {
      if (seen.has(p.id)) continue
      selected.push(p)
      seen.add(p.id)
      if (selected.length >= 6) break
    }
  }
  return selected.slice(0, 6).map(toCard)
}

export default async function HomePage() {
  const [cards, categoriesRaw, regionsRaw, allPublic, developments] = await Promise.all([
    getOpportunities(),
    listAllCategories(),
    listAllRegions(),
    listPublicProperties(),
    listPublicDevelopments(),
  ])
  const categories = categoriesRaw.map((c) => ({ slug: c.slug, name: c.name }))
  const regions = regionsRaw.map((r) => ({ slug: r.slug, name: r.name }))
  const mapPins = buildMapPins(allPublic, developments)

  return (
    <main
      id="main-content"
      style={{
        fontFamily: 'var(--font-hanken), system-ui, sans-serif',
        background: 'var(--bg)',
        color: 'var(--ink)',
        // 'clip' (não 'hidden'): previne scroll horizontal sem forçar overflow-y:auto,
        // que estava recortando o box-shadow do card do corretor (BrokerCard).
        overflowX: 'clip',
      }}
    >
      <AcassioHero categories={categories} regions={regions} />
      <StatStrip />
      <GoalsSection />
      <PropertyQuiz properties={allPublic} />
      <FeaturedShowcaseSection cards={cards} />
      <OpportunitiesSection cards={cards} />
      <InteractiveMap pins={mapPins} />
      <WhyInvestSection />
      <AboutAcassio />
      {/*
        Depoimentos ocultos até haver depoimentos reais de clientes.
        O componente TestimonialsSection.tsx continua no projeto com os
        placeholders e só volta quando houver depoimentos reais.
      */}
      <CreatorSection />
      <ProcessSection />
      <FaqSection />
      <LeadCapture />
      <FinalCta />
      <AcassioFooter />
    </main>
  )
}
