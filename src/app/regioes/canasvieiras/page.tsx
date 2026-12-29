import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios em Canasvieiras, Florianópolis',
  description: 'Lançamentos e studios em Canasvieiras, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
  alternates: { canonical: '/regioes/canasvieiras' },
  openGraph: {
    title: 'Lançamentos e studios em Canasvieiras, Florianópolis',
    description: 'Lançamentos e studios em Canasvieiras, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
    url: '/regioes/canasvieiras',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', title: 'Lançamentos e studios em Canasvieiras, Florianópolis', description: 'Lançamentos e studios em Canasvieiras, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'canasvieiras',
        nome: 'Canasvieiras',
        cidade: 'Florianópolis',
        heroImagem: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
        heroAlt: 'Praia de Canasvieiras em Florianópolis',
        chamada: 'Praia, comércio e hospedagem no norte da ilha, com demanda forte de famílias e visitantes.',
        tituloSobre: 'Norte da ilha com vida própria.',
        paragrafos: [
          'Canasvieiras reúne praia de mar calmo, comércio, restaurantes e serviços que atendem morador e visitante. Para hospedagem, o público costuma buscar praticidade, proximidade da areia e estrutura para família, com movimento mais forte na temporada e em feriados.',
          'Nos lançamentos e studios de Canasvieiras, eu confiro distância real da praia, vaga, regras de locação curta, condomínio e fluxo durante a obra. A decisão precisa considerar a sazonalidade do norte da ilha e o resultado líquido, não só a diária da alta temporada.',
        ],
        perfilBusca: 'quem busca studio perto da praia no norte da ilha para hospedar famílias ou morar com comércio por perto',
        ctaTitulo: 'Quer morar ou investir em Canasvieiras?',
        ctaMensagem: 'Olá! Tenho interesse em lançamentos em Canasvieiras, Florianópolis. Podemos conversar?',
      }}
    />
  )
}
