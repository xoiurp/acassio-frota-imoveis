import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingHero } from '@/components/listing/ListingHero'
import { ContactPanel } from '@/components/contact/ContactPanel'

export const metadata = {
  title: 'Contato',
  description:
    'Fale com o Acássio Frota sobre imóveis em Florianópolis e região. Atendimento por WhatsApp, Instagram e e-mail.',
}

export default function ContatoPage() {
  return (
    <>
      <AcassioNav />
      <main id="main-content" style={{ background: 'var(--bg)' }}>
        <ListingHero
          eyebrow="/ CONTATO"
          title={
            <>
              Vamos <span style={{ fontStyle: 'italic', color: '#E6CC9A' }}>conversar</span> sobre o seu próximo imóvel.
            </>
          }
          description="Atendimento direto comigo — por WhatsApp, Instagram ou e-mail. De segunda a sábado, das 9h às 19h."
          stats={[]}
        />
        <ContactPanel />
      </main>
      <AcassioFooter />
    </>
  )
}
