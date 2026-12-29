import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios em São José, São José',
  description: 'Lançamentos e studios em São José, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
  alternates: { canonical: '/regioes/sao-jose' },
  openGraph: {
    title: 'Lançamentos e studios em São José, São José',
    description: 'Lançamentos e studios em São José, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
    url: '/regioes/sao-jose',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em São José' }],
  },
  twitter: { card: 'summary_large_image', title: 'Lançamentos e studios em São José, São José', description: 'Lançamentos e studios em São José, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'sao-jose',
        nome: 'São José',
        cidade: 'São José',
        heroImagem: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
        heroAlt: 'São José, Santa Catarina',
        chamada: 'Lançamentos e studios no continente, perto de Florianópolis, para morar ou investir com conta aberta.',
        tituloSobre: 'Continente conectado com Florianópolis.',
        paragrafos: [
          'São José atende quem quer ficar perto de Florianópolis com bairros completos no continente, como Kobrasol e Campinas. A demanda mistura moradia, trabalho, serviços de saúde, eventos e hospedagem de passagem.',
          'Ao comparar lançamentos em São José, eu cruzo localização, acesso à ilha, fluxo na obra, condomínio e perfil de locação. Studio para Short Stay aqui precisa provar ocupação e resultado líquido contra opções de Florianópolis.',
        ],
        perfilBusca: 'quem busca corretor para lançamentos em São José e quer comparar studio para morar, alugar ou hospedar',
        ctaTitulo: 'Quer morar ou investir em São José?',
        ctaMensagem: 'Olá! Tenho interesse em lançamentos em São José, São José. Podemos conversar?',
      }}
    />
  )
}
