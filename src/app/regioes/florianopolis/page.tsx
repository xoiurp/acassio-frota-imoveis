import Image from 'next/image'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { PropertyCard } from '@/components/property/PropertyCard'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { listPropertiesByRegion } from '@/lib/repositories/properties.public'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Imóveis e lançamentos em Florianópolis por bairro',
  description: 'Veja imóveis e lançamentos em Florianópolis por bairro, do Centro e Trindade ao Campeche e Jurerê, com curadoria para morar ou investir em Short Stay.',
  alternates: { canonical: '/regioes/florianopolis' },
  openGraph: {
    title: 'Imóveis e lançamentos em Florianópolis por bairro',
    description: 'Veja imóveis e lançamentos em Florianópolis por bairro, do Centro e Trindade ao Campeche e Jurerê, com curadoria para morar ou investir em Short Stay.',
    url: '/regioes/florianopolis',
    type: 'website',
  },
}

export default async function FlorianopolisPage() {
  const properties = await listPropertiesByRegion('florianopolis')

  return (
    <>
      <AcassioNav />
      <main id="main-content">
        {/* Hero */}
        <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1599946347371-68eb71b16afc?w=1920&q=80"
            alt="Florianópolis — vista aérea"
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
                Florianópolis
              </h1>
              <p className="mt-3 max-w-lg font-body text-base text-white/70">
                A ilha da magia. Capital catarinense que combina praias
                paradisíacas, natureza preservada e qualidade de vida
                incomparável.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-[var(--color-smolka-primary)] text-white">
          <div className="mx-auto flex max-w-[1400px] flex-wrap gap-8 px-6 py-8 lg:px-10">
            {[
              { value: 'R$ 15.000', label: 'preço médio/m²' },
              { value: 'R$ 500K+', label: 'a partir de' },
              { value: '42', label: 'praias na ilha' },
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
              A ilha que conquistou o Brasil.
            </h2>
            <p className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              Florianópolis é muito mais que turismo. É uma capital com
              infraestrutura urbana completa cercada por 42 praias, lagoas e uma
              natureza que impressiona até quem já morou em metrópoles globais.
              Bairros como Sambaqui, João Paulo e Canasvieiras oferecem
              experiências de vida únicas — cada um com sua personalidade, todos
              com a curadoria e o atendimento próximo da Frota Imóveis.
            </p>
          </div>
        </section>

        {/* Properties */}
        <section className="section-padding bg-[var(--color-smolka-surface)]">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-8 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
              Imóveis em Florianópolis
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
              Quer morar na ilha da magia?
            </h2>
            <div className="mt-6">
              <WhatsAppButton
                variant="green"
                message="Olá! Tenho interesse em imóveis em Florianópolis. Podemos conversar?"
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
