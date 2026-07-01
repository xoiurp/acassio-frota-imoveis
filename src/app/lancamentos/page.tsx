import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingHero } from '@/components/listing/ListingHero'
import { ListingResults } from '@/components/listing/ListingResults'
import { ListingCta } from '@/components/listing/ListingCta'
import { mapDevelopment } from '@/components/listing/data'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { buildRegionNameLookup } from '@/lib/repositories/regions.public'
import { ACASSIO } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos',
  description:
    'Lançamentos de alto padrão em Florianópolis e região — empreendimentos na planta e oportunidades selecionadas pelo Acássio Frota.',
}

export default async function LancamentosPage() {
  const [developments, regionName] = await Promise.all([
    listPublicDevelopments(),
    buildRegionNameLookup(),
  ])
  const items = developments.map((d) => mapDevelopment(d, regionName))
  const regioesCobertas = new Set(items.map((i) => i.regionId)).size

  const feat = items[0] ?? null
  const featuredSpecs = feat
    ? [`${feat.prefix}${feat.price}`, feat.beds ? `${feat.beds} dorm` : null, feat.area || null]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <>
      <AcassioNav />
      <main id="main-content" style={{ background: 'var(--bg)' }}>
        <ListingHero
          eyebrow="/ LANÇAMENTOS"
          title={
            <>
              Empreendimentos <span style={{ fontStyle: 'italic', color: '#E6CC9A' }}>em destaque</span>.
            </>
          }
          description="Lançamentos de alto padrão e oportunidades na planta em Florianópolis e região, com a curadoria de Acássio Frota."
          stats={[
            { value: developments.length, label: 'lançamentos ativos' },
            { value: regioesCobertas, label: 'regiões cobertas' },
          ]}
          featured={feat ? { image: feat.image, title: feat.title, specs: featuredSpecs, badge: 'LANÇAMENTO' } : null}
        />

        <ListingResults
          items={items}
          defaultTab="empreendimento"
          showTypeFilter={false}
          resultsTitle="Lançamentos e empreendimentos"
          loadMoreLabel="Carregar mais lançamentos ↓"
        />

        <ListingCta
          eyebrow="QUER ENTRAR ANTES?"
          title="Me chame para conhecer os lançamentos com as melhores condições de pré-venda."
          href={ACASSIO.whatsappUrl('Olá Acássio! Quero saber mais sobre os lançamentos disponíveis.')}
        />
      </main>
      <AcassioFooter />
    </>
  )
}
