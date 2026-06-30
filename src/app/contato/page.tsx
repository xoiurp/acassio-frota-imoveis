import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ContactSection } from '@/components/sections/ContactSection'

export const metadata = {
  title: 'Contato',
  description:
    'Fale com o Acássio Frota sobre imóveis em Florianópolis e região. Atendimento por WhatsApp, Instagram e e-mail.',
}

export default function ContatoPage() {
  return (
    <>
      <AcassioNav />
      <main id="main-content">
        <div className="section-padding mx-auto max-w-[1400px]">
          <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
            / Contato
          </span>
          <h1 className="mt-3 font-display text-4xl font-light italic text-[var(--color-smolka-primary)] md:text-6xl">
            Estamos aqui para você.
          </h1>
        </div>
        <ContactSection />
      </main>
      <AcassioFooter />
    </>
  )
}
