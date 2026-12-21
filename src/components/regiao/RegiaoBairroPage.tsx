import Image from 'next/image'
import Link from 'next/link'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingResults } from '@/components/listing/ListingResults'
import { mapDevelopment } from '@/components/listing/data'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { buildRegionNameLookup } from '@/lib/repositories/regions.public'

export type RegiaoBairro = {
  slug: string
  nome: string
  heroImagem: string
  heroAlt: string
  chamada: string
  tituloSobre: string
  paragrafos: string[]
  ctaTitulo: string
  ctaMensagem: string
}

function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Página de região por bairro, no mesmo padrão visual das páginas
 * existentes em src/app/regioes/. Lista os lançamentos publicados cujo
 * bairro (ou regionId) corresponde ao slug, direto dos dados públicos,
 * sem preço hardcoded.
 */
export async function RegiaoBairroPage({ regiao }: { regiao: RegiaoBairro }) {
  const [developments, regionName] = await Promise.all([
    listPublicDevelopments(),
    buildRegionNameLookup(),
  ])
  const alvo = normalizar(regiao.slug)
  const doBairro = developments.filter(
    (d) => normalizar(d.neighborhood) === alvo || normalizar(d.regionId) === alvo,
  )
  const items = doBairro.map((d) => mapDevelopment(d, regionName))

  return (
    <>
      <AcassioNav />
      <main id="main-content">
        <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
          <Image
            src={regiao.heroImagem}
            alt={regiao.heroAlt}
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
                {regiao.nome}, Florianópolis
              </h1>
              <p className="mt-3 max-w-lg font-body text-base text-white/70">
                {regiao.chamada}
              </p>
            </div>
          </div>
        </section>

        <section className="section-padding mx-auto max-w-[1400px]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">
              {regiao.tituloSobre}
            </h2>
            {regiao.paragrafos.map((texto) => (
              <p
                key={texto.slice(0, 32)}
                className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]"
              >
                {texto}
              </p>
            ))}
            <p className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              Quer entender a conta de um studio aqui, com entrada, parcelas
              durante a obra e a renda real dos meus studios no Short Stay?
              Veja o{' '}
              <Link
                href="/guia/quanto-rende-studio-florianopolis-airbnb"
                className="underline"
              >
                guia de conta aberta
              </Link>{' '}
              ou todos os{' '}
              <Link href="/lancamentos" className="underline">
                lançamentos
              </Link>
              .
            </p>
          </div>
        </section>

        {items.length > 0 ? (
          <ListingResults
            items={items}
            defaultTab="empreendimento"
            showTypeFilter={false}
            resultsTitle={`Lançamentos: ${regiao.nome}`}
            loadMoreLabel="Carregar mais lançamentos ↓"
          />
        ) : (
          <section className="section-padding bg-[var(--color-smolka-surface)]">
            <div className="mx-auto max-w-[1400px]">
              <h2 className="mb-8 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
                Lançamentos: {regiao.nome}
              </h2>
              <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
                Nenhum lançamento publicado no momento. Entre em contato para
                oportunidades que ainda não foram ao ar.
              </p>
            </div>
          </section>
        )}

        <section className="section-padding text-center">
          <div className="mx-auto max-w-lg">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
              {regiao.ctaTitulo}
            </h2>
            <div className="mt-6">
              <WhatsAppButton variant="green" message={regiao.ctaMensagem}>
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
