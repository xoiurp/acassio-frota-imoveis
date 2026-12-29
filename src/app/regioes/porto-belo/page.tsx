import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios em Porto Belo, Porto Belo',
  description: 'Lançamentos e studios em Porto Belo, Porto Belo: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
  alternates: { canonical: '/regioes/porto-belo' },
  openGraph: {
    title: 'Lançamentos e studios em Porto Belo, Porto Belo',
    description: 'Lançamentos e studios em Porto Belo, Porto Belo: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
    url: '/regioes/porto-belo',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Porto Belo' }],
  },
  twitter: { card: 'summary_large_image', title: 'Lançamentos e studios em Porto Belo, Porto Belo', description: 'Lançamentos e studios em Porto Belo, Porto Belo: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'porto-belo',
        nome: 'Porto Belo',
        cidade: 'Porto Belo',
        heroImagem: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
        heroAlt: 'Porto Belo, Santa Catarina',
        chamada: 'Praias, marina e lançamentos no litoral norte catarinense, para segunda moradia ou hospedagem.',
        tituloSobre: 'Litoral norte em crescimento.',
        paragrafos: [
          'Porto Belo combina praias, passeios de barco, marina e crescimento de lançamentos residenciais. O público mistura segunda moradia, família em férias e investidor que compara o litoral norte com Florianópolis e Balneário Camboriú.',
          'Em Porto Belo, eu confiro distância da praia, prazo de entrega, fluxo durante a obra, regras de locação curta e custo de condomínio. A sazonalidade pesa na conta, então ocupação realista e resultado líquido vêm antes de qualquer promessa.',
        ],
        perfilBusca: 'quem procura lançamento em Porto Belo para segunda moradia, studio de praia ou hospedagem de temporada',
        ctaTitulo: 'Quer morar ou investir em Porto Belo?',
        ctaMensagem: 'Olá! Tenho interesse em lançamentos em Porto Belo, Porto Belo. Podemos conversar?',
      }}
    />
  )
}
