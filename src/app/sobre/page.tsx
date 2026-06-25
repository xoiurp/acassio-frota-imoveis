import Image from 'next/image'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { FOUNDER, AWARDS, SMOLKA_DATA } from '@/lib/constants'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { Award } from 'lucide-react'

export const metadata = {
  title: 'Sobre a Smolka',
  description:
    'Conheça a Smolka Imóveis — 4× eleita melhor imobiliária de Florianópolis. 14 anos de excelência no mercado imobiliário de luxo.',
}

export default function SobrePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-24">
        {/* Hero */}
        <section className="section-padding mx-auto max-w-[1400px]">
          <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
            / Nossa história
          </span>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-light italic leading-tight text-[var(--color-smolka-primary)] md:text-6xl">
            Construindo legado, uma chave por vez.
          </h1>
          <p className="mt-6 max-w-xl font-body text-lg leading-relaxed text-[var(--color-smolka-text-muted)]">
            A Smolka Imóveis nasceu da convicção de que o mercado imobiliário de
            Florianópolis merecia algo melhor. Não mais um portal de listagens,
            mas uma experiência de curadoria para quem entende que a escolha de
            onde morar define a qualidade de cada dia.
          </p>
        </section>

        {/* Founder */}
        <section className="bg-[var(--color-smolka-primary)] text-white">
          <div className="mx-auto grid max-w-[1400px] lg:grid-cols-2">
            <div className="relative" style={{ minHeight: 400 }}>
              <Image
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80"
                alt="Endrie Smolka"
                fill
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center px-6 py-14 lg:py-20 lg:pl-16 lg:pr-10">
              <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-white/40">
                {FOUNDER.label}
              </span>
              <h2 className="mt-4 font-display text-3xl font-light italic md:text-4xl">
                {FOUNDER.headline}
              </h2>
              <p className="mt-6 font-body text-base leading-relaxed text-white/60">
                {FOUNDER.body}
              </p>
              <div className="mt-8 flex gap-8">
                {FOUNDER.stats.map((stat) => (
                  <div key={stat.label}>
                    <span className="font-display text-3xl font-semibold text-[var(--color-smolka-accent-light)]">
                      {stat.value}
                    </span>
                    <p className="mt-1 font-body text-xs uppercase tracking-wider text-white/40">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="font-display text-xl italic text-[var(--color-smolka-accent-light)]">
                  {FOUNDER.signature}
                </p>
                <p className="mt-1 font-body text-xs text-white/40">
                  {FOUNDER.role}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Awards */}
        <section className="section-padding mx-auto max-w-[1400px] text-center">
          <div className="flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[var(--color-smolka-accent)]/30">
              <Award
                className="h-8 w-8 text-[var(--color-smolka-accent)]"
                strokeWidth={1.5}
              />
            </div>
          </div>
          <h2 className="mt-6 font-display text-3xl font-light italic text-[var(--color-smolka-primary)] md:text-4xl">
            {SMOLKA_DATA.brand.slogan}
          </h2>
          <div className="mx-auto mt-8 max-w-md space-y-0">
            {AWARDS.map((award) => (
              <div
                key={award.year}
                className="flex items-center justify-center gap-6 border-b border-[var(--color-smolka-border-light)] py-4 last:border-b-0"
              >
                <span className="font-display text-xl font-light text-[var(--color-smolka-accent)]">
                  {award.year}
                </span>
                <div className="h-px w-6 bg-[var(--color-smolka-border)]" />
                <p className="font-body text-sm text-[var(--color-smolka-text)]">
                  {award.title}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Values */}
        <section className="section-padding bg-[var(--color-smolka-surface)]">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-10 text-center font-display text-3xl font-light italic text-[var(--color-smolka-primary)]">
              Nossos valores
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  title: 'Curadoria',
                  text: 'Não trabalhamos com volume. Cada imóvel no nosso portfólio é selecionado pessoalmente pela equipe Smolka.',
                },
                {
                  title: 'Transparência',
                  text: 'Documentação, histórico, potencial de valorização — tudo é apresentado com clareza antes de qualquer decisão.',
                },
                {
                  title: 'Relacionamento',
                  text: 'Nossos clientes se tornam amigos. O pós-venda é tão importante quanto a primeira visita.',
                },
              ].map((value) => (
                <div key={value.title} className="text-center md:text-left">
                  <h3 className="font-display text-xl font-medium text-[var(--color-smolka-primary)]">
                    {value.title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-[var(--color-smolka-text-muted)]">
                    {value.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-padding text-center">
          <div className="mx-auto max-w-lg">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">
              Pronto para conhecer a diferença Smolka?
            </h2>
            <div className="mt-6">
              <WhatsAppButton variant="green">
                Fale conosco pelo WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
