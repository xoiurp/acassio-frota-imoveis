import Image from 'next/image'
import Link from 'next/link'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { ListingResults } from '@/components/listing/ListingResults'
import { mapDevelopment } from '@/components/listing/data'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { listPublicDevelopments } from '@/lib/repositories/developments.public'
import { buildRegionNameLookup } from '@/lib/repositories/regions.public'

export type RegiaoBairro = {
  slug: string
  nome: string
  heroImagem: string
  heroAlt: string
  chamada: string
  tituloSobre: string
  paragrafos: string[]
  ctaTitulo: string
  ctaMensagem: string
  cidade?: string
  perfilBusca?: string
  pontosConferencia?: string[]
}

function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Página de região por bairro, no mesmo padrão visual das páginas
 * existentes em src/app/regioes/. Lista os lançamentos publicados cujo
 * bairro (ou regionId) corresponde ao slug, direto dos dados públicos,
 * sem preço hardcoded.
 */
export async function RegiaoBairroPage({ regiao }: { regiao: RegiaoBairro }) {
  const [developments, regionName] = await Promise.all([
    listPublicDevelopments(),
    buildRegionNameLookup(),
  ])
  const alvo = normalizar(regiao.slug)
  const doBairro = developments.filter(
    (d) => normalizar(d.neighborhood) === alvo || normalizar(d.regionId) === alvo,
  )
  const items = doBairro.map((d) => mapDevelopment(d, regionName))
  const cidade = regiao.cidade ?? 'Florianópolis'
  const perfilBusca = regiao.perfilBusca ?? 'quem procura lançamento na planta, studio para investimento ou imóvel para Short Stay'
  const pontos = regiao.pontosConferencia ?? [
    'fluxo de pagamento durante a obra e condições na entrega das chaves',
    'regras do condomínio para locação de curta temporada e acesso de hóspedes',
    'custos depois da chave, como condomínio, mobília, gestão e taxas das plataformas',
    'perfil de demanda da região ao longo do ano, sem depender só da alta temporada',
  ]
  const perguntas = [
    {
      pergunta: `Vale a pena comprar studio em ${regiao.nome} para Short Stay?`,
      resposta: `Depende da conta completa e do seu objetivo. Em ${regiao.nome}, eu comparo preço de entrada, fluxo na obra, condomínio, mobília, ocupação realista e resultado líquido antes de indicar, sem promessa de retorno.`,
    },
    {
      pergunta: `Como comprar lançamento na planta em ${regiao.nome} sem financiamento bancário?`,
      resposta: 'Em muitos lançamentos, entrada e parcelas durante a obra são pagas direto com a incorporadora ou no modelo de SPE. O saldo na entrega pode ser quitado ou financiado, conforme as condições de cada empreendimento, que eu confirmo antes de cotar.',
    },
    {
      pergunta: `O que um corretor confere antes de indicar um studio em ${regiao.nome}?`,
      resposta: `Localização, prazo de entrega, fluxo de pagamento, regras do prédio para hospedagem, custo do condomínio e demanda real da região. É essa conferência que separa uma boa compra de uma compra só pelo preço de tabela.`,
    },
  ]
  const regioes = [
    ['Centro', '/regioes/centro'], ['Trindade', '/regioes/trindade'], ['Agronômica', '/regioes/agronomica'],
    ['Campeche', '/regioes/campeche'], ['Jurerê', '/regioes/jurere'], ['Canasvieiras', '/regioes/canasvieiras'],
    ['Kobrasol', '/regioes/kobrasol'], ['São José', '/regioes/sao-jose'], ['Porto Belo', '/regioes/porto-belo'],
  ]
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `https://www.frotaimoveis.net.br/regioes/${regiao.slug}#pagina`,
        url: `https://www.frotaimoveis.net.br/regioes/${regiao.slug}`,
        name: `Lançamentos e studios em ${regiao.nome}, ${cidade}`,
        description: regiao.chamada,
        about: { '@type': 'Place', name: `${regiao.nome}, ${cidade}` },
        author: { '@id': 'https://www.frotaimoveis.net.br/#corretor' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: perguntas.map((item) => ({
          '@type': 'Question',
          name: item.pergunta,
          acceptedAnswer: { '@type': 'Answer', text: item.resposta },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://www.frotaimoveis.net.br' },
          { '@type': 'ListItem', position: 2, name: 'Lançamentos', item: 'https://www.frotaimoveis.net.br/lancamentos' },
          { '@type': 'ListItem', position: 3, name: regiao.nome, item: `https://www.frotaimoveis.net.br/regioes/${regiao.slug}` },
        ],
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <AcassioNav />
      <main id="main-content">
        <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
          <Image
            src={regiao.heroImagem}
            alt={regiao.heroAlt}
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--color-smolka-primary)]/50" />
          <div className="absolute inset-0 flex flex-col items-start justify-end px-6 pb-12 lg:px-10">
            <div className="mx-auto w-full max-w-[1400px]">
              <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-white/50">
                / Região
              </span>
              <h1 className="mt-2 font-display text-4xl font-light italic text-white md:text-6xl">
                {regiao.nome}, {cidade}
              </h1>
              <p className="mt-3 max-w-lg font-body text-base text-white/70">
                {regiao.chamada}
              </p>
            </div>
          </div>
        </section>

        <section className="section-padding mx-auto max-w-[1400px]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">
              {regiao.tituloSobre}
            </h2>
            {regiao.paragrafos.map((texto) => (
              <p
                key={texto.slice(0, 32)}
                className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]"
              >
                {texto}
              </p>
            ))}
            <p className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              Quer entender a conta de um studio aqui, com entrada, parcelas
              durante a obra e a renda real dos meus studios no Short Stay?
              Veja o{' '}
              <Link
                href="/guia/quanto-rende-studio-florianopolis-airbnb"
                className="underline"
              >
                guia de conta aberta
              </Link>{' '}
              ou todos os{' '}
              <Link href="/lancamentos" className="underline">
                lançamentos
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="section-padding bg-[var(--color-smolka-surface)]">
          <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">
                Studio para investimento em {regiao.nome}: o que eu confiro
              </h2>
              <p className="mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
                Esta página é para {perfilBusca}. Como corretor em {cidade}, eu monto a conta aberta antes da decisão, com entrada, parcelas, custos reais e cenário de hospedagem, para você comparar {regiao.nome} com outras regiões sem promessa de retorno.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/lancamentos" className="underline">Ver lançamentos</Link>
                <Link href="/guia/quanto-rende-studio-florianopolis-airbnb" className="underline">Guia de conta aberta</Link>
                <Link href="/contato" className="underline">Falar com o corretor</Link>
              </div>
            </div>
            <ul className="space-y-3 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              {pontos.map((ponto) => <li key={ponto}>• {ponto}</li>)}
            </ul>
          </div>
        </section>

        {items.length > 0 ? (
          <ListingResults
            items={items}
            defaultTab="empreendimento"
            showTypeFilter={false}
            resultsTitle={`Lançamentos: ${regiao.nome}`}
            loadMoreLabel="Carregar mais lançamentos ↓"
          />
        ) : (
          <section className="section-padding bg-[var(--color-smolka-surface)]">
            <div className="mx-auto max-w-[1400px]">
              <h2 className="mb-8 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
                Lançamentos: {regiao.nome}
              </h2>
              <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
                Nenhum lançamento publicado no momento. Entre em contato para
                oportunidades que ainda não foram ao ar.
              </p>
            </div>
          </section>
        )}

        <section className="section-padding mx-auto max-w-[1400px]">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl">Perguntas frequentes sobre {regiao.nome}</h2>
            {perguntas.map((item) => (
              <div key={item.pergunta} className="mt-6">
                <h3 className="font-body text-lg font-semibold text-[var(--color-smolka-primary)]">{item.pergunta}</h3>
                <p className="mt-2 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">{item.resposta}</p>
              </div>
            ))}
            <h2 className="mt-12 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">Compare outras regiões</h2>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
              {regioes.filter(([, href]) => href !== `/regioes/${regiao.slug}`).map(([nome, href]) => (
                <Link key={href} href={href} className="underline">{nome}</Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding text-center">
          <div className="mx-auto max-w-lg">
            <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
              {regiao.ctaTitulo}
            </h2>
            <div className="mt-6">
              <WhatsAppButton variant="green" message={regiao.ctaMensagem}>
                Fale com um especialista
              </WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
      <AcassioFooter />
    </>
  )
}
