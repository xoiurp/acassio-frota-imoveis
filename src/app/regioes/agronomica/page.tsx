import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios na Agronômica, Florianópolis',
  description: 'Lançamentos e studios na Agronômica, Florianópolis, ao lado da Beira Mar Norte. Compare fluxo na obra e conta aberta de Short Stay antes de decidir.',
  alternates: { canonical: '/regioes/agronomica' },
  openGraph: {
    title: 'Lançamentos e studios na Agronômica, Florianópolis',
    description: 'Lançamentos e studios na Agronômica, Florianópolis, ao lado da Beira Mar Norte. Compare fluxo na obra e conta aberta de Short Stay antes de decidir.',
    url: '/regioes/agronomica',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'agronomica',
        nome: 'Agronômica',
        heroImagem: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
        heroAlt: 'Agronômica e Beira-Mar Norte, Florianópolis',
        chamada: 'Ao lado da Beira-Mar Norte, com vista para a Baía Norte e tudo a poucos minutos.',
        tituloSobre: 'Central, valorizada e com vista para a baía.',
        paragrafos: [
          'A Agronômica fica entre o Centro e a Beira-Mar Norte, perto de hospitais, universidades, shoppings e da orla mais valorizada da cidade. É bairro de moradia permanente e de passagem de quem vem a trabalho ou tratamento, combinação que sustenta a demanda por studios o ano inteiro.',
          'Eu opero um studio na Agronômica no Short Stay e uso esse número real para avaliar cada lançamento do bairro: entrada, parcelas na obra e o que a hospedagem devolve no líquido, sem promessa de retorno garantido.',
        ],
        ctaTitulo: 'Quer morar ou investir na Agronômica?',
        ctaMensagem:
          'Olá! Tenho interesse em lançamentos no Agronômica, em Florianópolis. Podemos conversar?',
      }}
    />
  )
}
