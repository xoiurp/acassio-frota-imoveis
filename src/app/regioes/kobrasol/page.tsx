import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios em Kobrasol, São José',
  description: 'Lançamentos e studios em Kobrasol, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
  alternates: { canonical: '/regioes/kobrasol' },
  openGraph: {
    title: 'Lançamentos e studios em Kobrasol, São José',
    description: 'Lançamentos e studios em Kobrasol, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
    url: '/regioes/kobrasol',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em São José' }],
  },
  twitter: { card: 'summary_large_image', title: 'Lançamentos e studios em Kobrasol, São José', description: 'Lançamentos e studios em Kobrasol, São José: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'kobrasol',
        nome: 'Kobrasol',
        cidade: 'São José',
        heroImagem: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
        heroAlt: 'Kobrasol em São José, Santa Catarina',
        chamada: 'Comércio, serviços e acesso rápido a Florianópolis, com studios para morar, alugar ou hospedar.',
        tituloSobre: 'Praticidade do continente, perto da ilha.',
        paragrafos: [
          'O Kobrasol é um dos bairros mais completos de São José, com comércio, gastronomia, serviços e ligação rápida com o Centro de Florianópolis. Essa rotina urbana sustenta demanda de moradia, locação mensal e hospedagem de trabalho e de passagem.',
          'Para studio no Kobrasol, a conta costuma começar pelo preço de entrada e pelo custo de condomínio, mas eu também confiro vaga, acesso de hóspedes, regras do prédio e concorrência de hospedagem na região antes de indicar.',
        ],
        perfilBusca: 'quem compara studio em São José com Florianópolis buscando entrada menor, rotina urbana e acesso rápido à ilha',
        ctaTitulo: 'Quer morar ou investir em Kobrasol?',
        ctaMensagem: 'Olá! Tenho interesse em lançamentos em Kobrasol, São José. Podemos conversar?',
      }}
    />
  )
}
