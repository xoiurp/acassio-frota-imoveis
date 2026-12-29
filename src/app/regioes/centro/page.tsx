import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios no Centro de Florianópolis',
  description: 'Lançamentos e studios no Centro de Florianópolis, perto da Beira Mar Norte e do comércio. Compare fluxo na obra e conta aberta de Short Stay.',
  alternates: { canonical: '/regioes/centro' },
  openGraph: {
    title: 'Lançamentos e studios no Centro de Florianópolis',
    description: 'Lançamentos e studios no Centro de Florianópolis, perto da Beira Mar Norte e do comércio. Compare fluxo na obra e conta aberta de Short Stay.',
    url: '/regioes/centro',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'centro',
        nome: 'Centro',
        heroImagem: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
        heroAlt: 'Centro de Florianópolis',
        chamada: 'Comércio, serviços e a Beira-Mar Norte a poucos minutos, para morar ou hospedar.',
        tituloSobre: 'O endereço mais prático da ilha.',
        paragrafos: [
          'O Centro reúne trabalho, comércio, gastronomia e a orla da Beira-Mar Norte. Para quem mora, é resolver a vida a pé. Para quem hospeda, é receber hóspede de trabalho, de evento e de passagem durante o ano todo, com menos dependência da temporada de praia.',
          'Nos lançamentos do Centro eu confiro o mesmo de sempre: fluxo durante a obra sem financiamento bancário, preço de entrada com margem e demanda de hospedagem fora do verão, com a conta aberta e sem promessa de retorno garantido.',
        ],
        ctaTitulo: 'Quer morar ou investir no Centro?',
        ctaMensagem:
          'Olá! Tenho interesse em lançamentos no Centro, em Florianópolis. Podemos conversar?',
      }}
    />
  )
}
