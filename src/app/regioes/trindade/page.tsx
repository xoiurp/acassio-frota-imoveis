import { RegiaoBairroPage } from '@/components/regiao/RegiaoBairroPage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Lançamentos e studios na Trindade, Florianópolis',
  description: 'Lançamentos e studios na Trindade, Florianópolis, perto da UFSC e do Centro. Compare fluxo na obra e conta aberta de Short Stay antes de decidir.',
  alternates: { canonical: '/regioes/trindade' },
  openGraph: {
    title: 'Lançamentos e studios na Trindade, Florianópolis',
    description: 'Lançamentos e studios na Trindade, Florianópolis, perto da UFSC e do Centro. Compare fluxo na obra e conta aberta de Short Stay antes de decidir.',
    url: '/regioes/trindade',
    type: 'website',
    images: [{ url: '/sobre/acassio.jpg', alt: 'Acássio Frota, corretor em Florianópolis' }],
  },
  twitter: { card: 'summary_large_image', images: ['/sobre/acassio.jpg'] },
}

export default function Page() {
  return (
    <RegiaoBairroPage
      regiao={{
        slug: 'trindade',
        nome: 'Trindade',
        heroImagem: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
        heroAlt: 'Trindade, Florianópolis',
        chamada: 'Perto da UFSC, do Centro e dos hospitais, com demanda constante de moradia e hospedagem.',
        tituloSobre: 'O bairro universitário que nunca dorme.',
        paragrafos: [
          'A Trindade concentra a UFSC, hospitais, comércio e acesso rápido ao Centro e às praias do leste. Estudantes, profissionais de saúde e visitantes mantêm a procura por studios e apartamentos compactos em todos os meses, não só na temporada.',
          'Meu loft na Trindade roda no Short Stay e é uma das referências da conta aberta que eu mostro para quem investe: diária média, ocupação e o líquido depois das despesas, sem promessa de retorno garantido.',
        ],
        ctaTitulo: 'Quer morar ou investir na Trindade?',
        ctaMensagem:
          'Olá! Tenho interesse em lançamentos no Trindade, em Florianópolis. Podemos conversar?',
      }}
    />
  )
}
