import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios no Campeche, Florianópolis',
  description: 'Lançamentos e studios no Campeche, Florianópolis, perto da praia e do Novo Campeche. Compare fluxo na obra e conta aberta de Short Stay.',
  alternates: { canonical: '/regioes/campeche' },
  openGraph: {
    title: 'Lançamentos e studios no Campeche, Florianópolis',
    description: 'Lançamentos e studios no Campeche, Florianópolis, perto da praia e do Novo Campeche. Compare fluxo na obra e conta aberta de Short Stay.',
    url: '/regioes/campeche',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'campeche',
        nome: 'Campeche',
        heroImagem: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
        heroAlt: 'Praia do Campeche, Florianópolis',
        chamada: 'Praia extensa, vida de bairro e demanda de hospedagem o ano todo no sul da ilha.',
        tituloSobre: 'O sul da ilha que virou endereço.',
        paragrafos: [
          'O Campeche cresceu sem perder o pé na areia. A praia é longa, o Novo Campeche trouxe comércio, restaurantes e serviços, e o bairro virou moradia de quem trabalha remoto e destino de quem vem pela temporada. Para studio, isso significa procura de locação e de hospedagem em meses diferentes do ano.',
          'A Frota Imóveis acompanha os lançamentos do Campeche com a conta aberta: fluxo durante a obra, preço de entrada e a renda real dos studios que eu mesmo opero no Short Stay, sem promessa de retorno garantido.',
        ],
        ctaTitulo: 'Quer morar ou investir no Campeche?',
        ctaMensagem:
          'Olá! Tenho interesse em lançamentos no Campeche, em Florianópolis. Podemos conversar?',
      }}
    />
  )
}
