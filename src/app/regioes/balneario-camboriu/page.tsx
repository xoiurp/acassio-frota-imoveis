import Image from 'next/image'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { PropertyCard } from '@/components/property/PropertyCard'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { listPropertiesByRegion } from '@/lib/repositories/properties.public'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Imóveis em Balneário Camboriú',
  description: 'Imóveis e lançamentos em Balneário Camboriú com curadoria de Acássio Frota. Compare opções para morar ou investir e chame no WhatsApp.',
  alternates: { canonical: '/regioes/balneario-camboriu' },
  openGraph: {
    title: 'Imóveis em Balneário Camboriú',
    description: 'Imóveis e lançamentos em Balneário Camboriú com curadoria de Acássio Frota. Compare opções para morar ou investir e chame no WhatsApp.',
    url: '/regioes/balneario-camboriu',
    type: 'website',
  },
}

export default async function BalnearioCamboriuPage() {
  const properties = await listPropertiesByRegion('balneario-camboriu')

  return (
    <>
      <AcassioNav />
      <main id="main-content">
        {/* Hero */}
        <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&q=80"
            alt="Balneário Camboriú — skyline"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--color-smolka-primary)]/50" />
          <div className="absolute inset-0 flex flex-col items-start justify-end px-6 pb-12 lg:px-10">
            <div className="mx-auto w-full max-w-[1400px]">
              <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-white/50">
                / Região
              </span>
              <h1 className="mt-2 font-display text-4xl font-light italic text-white md:text-6xl">
                Balneário Camboriú
              </h1>
              <p className="mt-3 max-w-lg font-body text-base text-white/70">
                O metro quadrado mais caro do Brasil. Arranha-céus recordistas,
                praias urbanas e um skyline que rivaliza com Dubai.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-[var(--color-smolka-primary)] text-white">
          <div className="mx-auto flex max-w-[1400px] flex-wrap gap-8 px-6 py-8 lg:px-10">
            {[
              { value: 'R$ 35.000', label: 'preço médio/m²' },
              { value: 'R$ 1.5M+', label: 'a partir de' },
              { value: '#1', label: 'm² mais caro do Brasil' },
            ].map((stat) => (
              <div key={stat.label}>
                <span className="font-display text-2xl font-semibold text-[var(--color-smolka-accent-light)]">
                  {stat.value}
                </span>
                <p className="mt-1 font-body text-xs uppercase tracking-wider text-white/40">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="section-padding mx-auto max-w-[1400px]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">
              Onde o céu encontra o mar.
            </h2>
            <p className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              Balneário Camboriú é um fenômeno imobiliário brasileiro. Com
              arranha-céus que figuram entre os mais altos da América Latina, a
              cidade se reinventa a cada temporada mantendo o charme das praias
              do sul. Aqui, cada andar a mais é uma vista que vale milhões — e
              os números comprovam.
            </p>
            <p className="mt-3 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              A Frota Imóveis oferece acesso às coberturas e apartamentos mais
              exclusivos de BC, com acompanhamento de ponta a ponta na sua
              aquisição.
            </p>
          </div>
        </section>

        {/* Properties */}
        <section className="section-padding bg-[var(--color-smolka-surface)]">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-8 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
              Imóveis em Balneário Camboriú
            </h2>
            {properties.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {properties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
                Nenhum imóvel disponível no momento. Entre em contato para
                oportunidades exclusivas.
              </p>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="section-padding text-center">
          <div className="mx-auto max-w-lg">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
              Quer investir em Balneário Camboriú?
            </h2>
            <div className="mt-6">
              <WhatsAppButton
                variant="green"
                message="Olá! Tenho interesse em imóveis em Balneário Camboriú. Podemos conversar?"
              >
                Fale com um especialista
              </WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
      <AcassioFooter />
    </>
  )
}
