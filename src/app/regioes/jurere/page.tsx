import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Imóveis e lançamentos em Jurerê, Florianópolis',
  description: 'Imóveis e lançamentos em Jurerê, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
  alternates: { canonical: '/regioes/jurere' },
  openGraph: {
    title: 'Imóveis e lançamentos em Jurerê, Florianópolis',
    description: 'Imóveis e lançamentos em Jurerê, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.',
    url: '/regioes/jurere',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', title: 'Imóveis e lançamentos em Jurerê, Florianópolis', description: 'Imóveis e lançamentos em Jurerê, Florianópolis: compare fluxo na obra, regras de Short Stay e conta aberta com corretor local antes de decidir. Chame no WhatsApp.', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'jurere',
        nome: 'Jurerê',
        cidade: 'Florianópolis',
        heroImagem: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
        heroAlt: 'Jurerê em Florianópolis',
        chamada: 'Praia, beach clubs e imóveis de alto padrão no norte da ilha, para morar ou investir com critério.',
        tituloSobre: 'Alto padrão com pé na areia.',
        paragrafos: [
          'Jurerê reúne praia, restaurantes, beach clubs e um padrão de moradia que atrai famílias e investidores. A busca aqui costuma ser por qualidade de vida, segunda moradia e imóvel com liquidez, mais do que por studio compacto.',
          'Quando aparece lançamento ou oportunidade em Jurerê, eu confiro padrão construtivo, condomínio, regras de locação, prazo e custo total. Para investimento, a conta precisa separar uso próprio, locação de temporada e valorização, sem promessa de retorno.',
        ],
        perfilBusca: 'quem busca imóvel ou lançamento em Jurerê para morar, segunda moradia ou investimento de alto padrão',
        ctaTitulo: 'Quer morar ou investir em Jurerê?',
        ctaMensagem: 'Olá! Tenho interesse em lançamentos em Jurerê, Florianópolis. Podemos conversar?',
      }}
    />
  )
}
