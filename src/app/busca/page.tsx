import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingHero } from '@/components/listing/ListingHero'
import { ListingResults } from '@/components/listing/ListingResults'
import { ListingCta } from '@/components/listing/ListingCta'
import { mapProperty, mapDevelopment, sortListingByRecent } from '@/components/listing/data'
import { listPublicProperties } from '@/lib/repositories/properties.public'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { buildRegionNameLookup } from '@/lib/repositories/regions.public'
import { formatPrice } from '@/lib/formatters'
import { ACASSIO } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Imóveis e lançamentos em Florianópolis e região',
  description: 'Busque imóveis, lançamentos e studios em Florianópolis e região por bairro, tipo e quartos. Curadoria de Acássio Frota com atendimento direto no WhatsApp.',
  alternates: { canonical: '/busca' },
  openGraph: {
    title: 'Imóveis e lançamentos em Florianópolis e região',
    description: 'Busque imóveis, lançamentos e studios em Florianópolis e região por bairro, tipo e quartos. Curadoria de Acássio Frota com atendimento direto no WhatsApp.',
    url: '/busca',
    type: 'website',
  },
}

export default async function BuscaPage() {
  const [properties, developments, regionName] = await Promise.all([
    listPublicProperties(),
    listPublicDevelopments(),
    buildRegionNameLookup(),
  ])

  // Cada grupo já vem ordenado por mais recente primeiro; aqui a lista
  // combinada é intercalada pelo mesmo critério, então o item novo aparece
  // em primeiro também na aba "Todos". As abas Imóveis/Lançamentos filtram
  // essa lista e mantêm a ordem. Uma ordem explícita (?ordem=) escolhida
  // pelo usuário em applyListingFilters continua valendo por cima.
  const items = sortListingByRecent([
    ...properties.map(mapProperty),
    ...developments.map((d) => mapDevelopment(d, regionName)),
  ])
  const regioesCobertas = new Set(items.map((i) => i.regionId)).size

  const featured = properties.find((p) => p.featured) ?? properties[0] ?? null
  const featuredSpecs = featured
    ? [
        featured.priceVisible ? formatPrice(featured.price) : null,
        (featured.suites ?? featured.bedrooms) > 0 ? `${featured.suites ?? featured.bedrooms} suítes` : null,
        featured.areaPrivate > 0 ? `${featured.areaPrivate} m²` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <>
      <AcassioNav />
      <main id="main-content" style={{ background: 'var(--bg)' }}>
        <ListingHero
          eyebrow="/ PORTFÓLIO"
          title={
            <>
              Encontre seu <span style={{ fontStyle: 'italic', color: '#E6CC9A' }}>imóvel</span> em Floripa.
            </>
          }
          description="Lançamentos, alto padrão e oportunidades de investimento, curadoria da Frota Imóveis em Florianópolis e região."
          stats={[
            { value: properties.length, label: 'imóveis disponíveis' },
            { value: developments.length, label: 'lançamentos ativos' },
            { value: regioesCobertas, label: 'regiões cobertas' },
          ]}
          featured={featured ? { image: featured.images[0] ?? null, title: featured.title, specs: featuredSpecs, badge: 'DESTAQUE' } : null}
        />

        <ListingResults
          items={items}
          tabs={[
            { id: 'todos', label: 'Todos' },
            { id: 'imovel', label: 'Imóveis' },
            { id: 'empreendimento', label: 'Lançamentos' },
          ]}
          loadMoreLabel="Carregar mais imóveis ↓"
        />

        <ListingCta
          eyebrow="NÃO ENCONTROU O IDEAL?"
          title="Me conte o que procura, busco a oportunidade certa pra você."
          href={ACASSIO.whatsappUrl('Olá! Estou buscando um imóvel e não encontrei o ideal no site. Podem me ajudar?')}
        />
      </main>
      <AcassioFooter />
    </>
  )
}
