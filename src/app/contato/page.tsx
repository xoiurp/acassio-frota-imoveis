import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ContactSection } from '@/components/sections/ContactSection'

export const metadata = {
  title: 'Contato',
  description:
    'Entre em contato com a Smolka Imóveis. Escritórios em Florianópolis Centro e Jurerê Internacional. WhatsApp: (48) 99940-9000.',
}

export default function ContatoPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-24">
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
      <Footer />
    </>
  )
}
