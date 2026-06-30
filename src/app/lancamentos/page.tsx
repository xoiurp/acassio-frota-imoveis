import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { DevelopmentCard } from '@/components/development/DevelopmentCard'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos',
  description:
    'Lançamentos de alto padrão em Florianópolis, Jurerê Internacional e Balneário Camboriú. Empreendimentos exclusivos selecionados pelo Acássio Frota.',
}

export default async function LancamentosPage() {
  const developments = await listPublicDevelopments()

  return (
    <>
      <AcassioNav />
      <main id="main-content">
        <div className="section-padding mx-auto max-w-[1400px]">
          <div className="mb-8">
            <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
              / Lançamentos
            </span>
            <h1 className="mt-2 font-display text-3xl font-light italic text-[var(--color-smolka-primary)] md:text-5xl">
              Empreendimentos em destaque.
            </h1>
          </div>

          {developments.length === 0 ? (
            <p className="py-24 text-center font-body text-base text-[var(--color-smolka-text-muted)]">
              Nenhum lançamento disponível no momento.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {developments.map((development) => (
                <DevelopmentCard
                  key={development.id}
                  development={development}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <AcassioFooter />
    </>
  )
}
