import { Suspense } from 'react'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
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
      <AcassioNav />
      <main id="main-content">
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
      <AcassioFooter />
    </>
  )
}
