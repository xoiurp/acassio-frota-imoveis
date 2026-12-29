import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingHero } from '@/components/listing/ListingHero'
import { ListingCta } from '@/components/listing/ListingCta'
import { ACASSIO } from '@/lib/constants'

export const metadata = {
  title: 'Acássio Frota, corretor de imóveis em Florianópolis',
  description: 'Conheça Acássio Frota, CRECI SC 62193 F: lançamentos, studios para investimento e Short Stay em Florianópolis, São José e Porto Belo, com conta aberta.',
  alternates: { canonical: '/sobre' },
  openGraph: {
    title: 'Acássio Frota, corretor de imóveis em Florianópolis',
    description: 'Conheça Acássio Frota, CRECI SC 62193 F: lançamentos, studios para investimento e Short Stay em Florianópolis, São José e Porto Belo, com conta aberta.',
    url: '/sobre',
    type: 'website',
  },
}

const BROKER_PHOTO = '/sobre/acassio.jpg'

const VALUES = [
  {
    title: 'Curadoria',
    text: 'Não trabalho com volume. Cada imóvel que apresento é selecionado de acordo com o seu momento e os seus objetivos.',
  },
  {
    title: 'Transparência',
    text: 'Documentação, histórico e potencial de valorização, tudo é apresentado com clareza antes de qualquer decisão.',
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
      <main id="main-content" style={{ background: 'var(--bg)' }}>
        <ListingHero
          eyebrow="/ SOBRE"
          title={
            <>
              Florianópolis é onde escolho <span style={{ fontStyle: 'italic', color: '#E6CC9A' }}>viver</span> e trabalhar.
            </>
          }
          description="Atuo em Florianópolis e região com lançamentos, alto padrão e imóveis para investimento, short stay e oportunidades com potencial de valorização. Meu objetivo é ajudar você a fazer a escolha certa, alinhada ao seu momento de vida."
          stats={[
            { value: '+8', label: 'anos de mercado' },
            { value: '+150', label: 'empreendimentos' },
            { value: '+500', label: 'clientes' },
          ]}
          featured={{
            image: BROKER_PHOTO,
            title: ACASSIO.name,
            specs: `${ACASSIO.creci} · ${ACASSIO.location}`,
            aspect: '3 / 4',
            imagePosition: 'center 18%',
          }}
        />

        {/* FILOSOFIA */}
        <section style={{ background: 'var(--surface)', padding: '76px clamp(20px,5vw,48px)' }}>
          <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 18 }}>/ O CORRETOR</div>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontStyle: 'italic', fontSize: 'clamp(22px,3.4vw,32px)', lineHeight: 1.4, color: '#182A33', margin: 0 }}>
              Conheço a ilha e a região como quem vive aqui. Cada negociação é conduzida com cuidado, discrição e responsabilidade, porque escolher um imóvel não é só uma transação, é uma decisão que acompanha você por anos.
            </p>
          </div>
        </section>

        {/* COMO EU TRABALHO */}
        <section style={{ background: 'var(--bg)', padding: '20px clamp(20px,5vw,48px) 84px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>/ COMO EU TRABALHO</div>
            <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(28px,4vw,40px)', lineHeight: 1.05, color: '#182A33', margin: '0 0 36px' }}>
              Princípios que guiam cada negociação.
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 26 }}>
              {VALUES.map((v, i) => (
                <div key={v.title} style={{ background: '#fff', border: '1px solid #E4E9E9', borderRadius: 16, padding: '28px 26px' }}>
                  <div style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 22, color: 'var(--gold)' }}>0{i + 1}</div>
                  <h3 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, color: '#182A33', margin: '12px 0 10px' }}>{v.title}</h3>
                  <p style={{ font: "400 14.5px/1.65 'Hanken Grotesk',sans-serif", color: '#5b6770', margin: 0 }}>{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ListingCta
          eyebrow="VAMOS CONVERSAR?"
          title="Vamos encontrar o imóvel certo para você?"
          href={ACASSIO.whatsappUrl('Olá! Vim pela página Sobre e gostaria de conversar.')}
          label="Falar pelo WhatsApp"
        />
      </main>
      <AcassioFooter />
    </>
  )
}
