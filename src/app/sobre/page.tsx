import Image from 'next/image'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ACASSIO } from '@/lib/constants'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'

export const metadata = {
  title: 'Sobre o Acássio',
  description:
    'Conheça o Acássio Frota — corretor de imóveis em Florianópolis e região. Lançamentos, alto padrão, investimento e short stay com atendimento próximo.',
}

const STATS = [
  { value: '+8', label: 'anos de mercado' },
  { value: '+150', label: 'empreendimentos' },
  { value: '+500', label: 'clientes' },
]

const VALUES = [
  {
    title: 'Curadoria',
    text: 'Não trabalho com volume. Cada imóvel que apresento é selecionado de acordo com o seu momento e os seus objetivos.',
  },
  {
    title: 'Transparência',
    text: 'Documentação, histórico e potencial de valorização — tudo é apresentado com clareza antes de qualquer decisão.',
  },
  {
    title: 'Relacionamento',
    text: 'Atendimento próximo do primeiro contato à entrega das chaves. O pós-venda é tão importante quanto a primeira conversa.',
  },
]

export default function SobrePage() {
  return (
    <>
      <AcassioNav />
      <main id="main-content">
        {/* Hero */}
        <section className="section-padding mx-auto max-w-[1400px]">
          <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
            / Sobre Acássio
          </span>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-light italic leading-tight text-[var(--color-smolka-primary)] md:text-6xl">
            Corretor focado em resultados e relações de confiança.
          </h1>
          <p className="mt-6 max-w-xl font-body text-lg leading-relaxed text-[var(--color-smolka-text-muted)]">
            Atuo em Florianópolis e região com lançamentos, alto padrão e
            imóveis para investimento, short stay e oportunidades com potencial
            de valorização. Meu objetivo é ajudar você a fazer uma escolha
            inteligente, alinhada ao seu momento de vida e aos seus objetivos.
          </p>
        </section>

        {/* Bio */}
        <section className="bg-[var(--color-smolka-primary)] text-white">
          <div className="mx-auto grid max-w-[1400px] lg:grid-cols-2">
            <div className="relative" style={{ minHeight: 400 }}>
              <Image
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80"
                alt="Acássio Frota"
                fill
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center px-6 py-14 lg:py-20 lg:pl-16 lg:pr-10">
              <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-white/40">
                / O corretor
              </span>
              <h2 className="mt-4 font-display text-3xl font-light italic md:text-4xl">
                Florianópolis é onde escolho viver e trabalhar.
              </h2>
              <p className="mt-6 font-body text-base leading-relaxed text-white/60">
                Conheço a ilha e a região como quem vive aqui. Cada negociação
                é conduzida com cuidado, discrição e responsabilidade — porque
                escolher um imóvel não é só uma transação, é uma decisão que
                acompanha você por anos.
              </p>
              <div className="mt-8 flex gap-8">
                {STATS.map((stat) => (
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
                  {ACASSIO.name}
                </p>
                <p className="mt-1 font-body text-xs text-white/40">
                  {ACASSIO.creci} · {ACASSIO.location}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="section-padding bg-[var(--color-smolka-surface)]">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-10 text-center font-display text-3xl font-light italic text-[var(--color-smolka-primary)]">
              Como eu trabalho
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              {VALUES.map((value) => (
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
              Vamos encontrar o imóvel certo para você?
            </h2>
            <div className="mt-6">
              <WhatsAppButton variant="green">
                Fale pelo WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
      <AcassioFooter />
    </>
  )
}
