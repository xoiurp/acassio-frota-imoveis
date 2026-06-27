import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { SearchContent } from './SearchContent'
import { listPublicProperties } from '@/lib/repositories/properties.public'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Buscar Imóveis',
  description:
    'Encontre imóveis de luxo em Florianópolis, Jurerê Internacional e Balneário Camboriú. Filtros por tipo, região, quartos e preço.',
}

export default async function BuscaPage() {
  const properties = await listPublicProperties()

  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-24">
        <div className="section-padding mx-auto max-w-[1400px]">
          <div className="mb-8">
            <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
              / Portfólio
            </span>
            <h1 className="mt-2 font-display text-3xl font-light italic text-[var(--color-smolka-primary)] md:text-5xl">
              Encontre seu imóvel.
            </h1>
          </div>

          <Suspense fallback={<div className="h-96" />}>
            <SearchContent properties={properties} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}
