import Link from 'next/link'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'

const TITULO =
  'Quanto rende um studio em Florianópolis no Airbnb? A conta aberta dos meus 3 studios'
const DESCRICAO =
  'Conta aberta de novembro de 2026 dos meus 3 studios no Short Stay em Florianópolis e São José: receita, ocupação, diária média e o que sobra no líquido. Sem promessa de retorno garantido.'

export const metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: '/guia/quanto-rende-studio-florianopolis-airbnb' },
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    url: '/guia/quanto-rende-studio-florianopolis-airbnb',
    type: 'article',
  },
}

const h2 =
  'mt-10 font-display text-2xl font-light italic text-[var(--color-smolka-primary)] md:text-3xl'
const p =
  'mt-4 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]'

export default function GuiaContaAbertaPage() {
  return (
    <>
      <AcassioNav />
      <main id="main-content">
        <section className="section-padding mx-auto max-w-[1400px]">
          <article className="mx-auto max-w-2xl">
            <span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-smolka-text-muted)]">
              / Guia
            </span>
            <h1 className="mt-2 font-display text-4xl font-light italic text-[var(--color-smolka-primary)] md:text-5xl">
              {TITULO}
            </h1>

            <p className={p}>
              Eu não vendo studio falando de promessa. Eu tenho 3 studios
              rodando no Short Stay em Florianópolis e São José, e é com o
              número deles que eu converso com quem quer investir. Aqui vai a
              conta aberta de novembro de 2026, mês comum, fora de alta
              temporada.
            </p>

            <h2 className={h2}>Os números de novembro de 2026</h2>
            <p className={p}>
              Somando os 3 studios, foram R$ 15.994 de receita no mês, com
              ocupação média de 85,7% e todas as avaliações 5 estrelas no
              período.
            </p>
            <p className={p}>Por unidade:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
              <li>
                Loft na{' '}
                <Link href="/regioes/trindade" className="underline">
                  Trindade, Florianópolis
                </Link>
                : diária média de R$ 327 e ocupação de 94% no mês.
              </li>
              <li>
                Studio na{' '}
                <Link href="/regioes/agronomica" className="underline">
                  Agronômica, Florianópolis
                </Link>
                : diária média de R$ 276.
              </li>
              <li>
                Studio vista mar em Campinas, São José: diária média de
                R$ 364.
              </li>
            </ul>
            <p className={p}>
              Isso é receita bruta de hospedagem. Dela ainda saem taxa da
              plataforma, limpeza, condomínio, energia, internet e manutenção.
              Quem te mostra só o bruto está te vendendo ilusão. O que importa
              é o líquido, mês a mês, incluindo os meses fracos.
            </p>

            <h2 className={h2}>Como eu uso esse número pra comprar o próximo</h2>
            <p className={p}>
              Minha tese é simples: comprar studio em pré-lançamento, pagar
              parcelado durante a obra sem financiamento bancário e usar a
              renda do Short Stay pra ajudar nas parcelas. Quando o studio
              entrega e começa a rodar, ele ajuda a pagar o próximo. É um
              ciclo, e ele só funciona se a conta fechar no líquido.
            </p>
            <p className={p}>
              Por isso, antes de indicar qualquer lançamento, eu confiro três
              coisas: o fluxo de pagamento durante a obra cabe no bolso sem
              aperto, a região tem demanda de hospedagem o ano todo e o preço
              de entrada deixa margem. Studio bom pra investir não é o mais
              bonito, é o que a conta fecha.
            </p>
            <p className={p}>
              Exemplos que estão no site hoje:{' '}
              <Link
                href="/lancamento/oppera-smart-life-studios-no-campeche-com-rooftop"
                className="underline"
              >
                Óppera Smart Life, no Campeche
              </Link>
              ,{' '}
              <Link
                href="/lancamento/opus-agronomica-studios-com-vista-para-a-baia-norte"
                className="underline"
              >
                Opus, na Agronômica
              </Link>{' '}
              e{' '}
              <Link
                href="/lancamento/smart-jurere-studios-a-950-m-da-praia"
                className="underline"
              >
                Smart Jurerê
              </Link>
              .
            </p>

            <h2 className={h2}>
              Perguntas frequentes sobre studio para investimento em
              Florianópolis
            </h2>

            <p className={p}>
              <strong>
                Vale a pena comprar studio na planta para locação de
                temporada?
              </strong>
            </p>
            <p className={p}>
              Depende da conta completa: preço, fluxo de pagamento na obra,
              condomínio, mobília, taxas das plataformas e ocupação realista
              da região. Eu trabalho com os números dos meus próprios studios e
              monto esse cenário antes de você decidir, sem promessa de
              retorno.
            </p>

            <p className={p}>
              <strong>
                Preciso de financiamento bancário para comprar na planta?
              </strong>
            </p>
            <p className={p}>
              Em muitos lançamentos, não. A entrada e as parcelas durante a
              obra são pagas direto com a incorporadora ou no modelo de SPE, e
              o saldo na entrega pode ser quitado ou financiado. As condições
              variam por empreendimento e eu confirmo cada uma antes de cotar.
            </p>

            <p className={p}>
              <strong>
                Qual região de Florianópolis funciona melhor para Short Stay?
              </strong>
            </p>
            <p className={p}>
              Não existe uma resposta única.{' '}
              <Link href="/regioes/centro" className="underline">
                Centro
              </Link>
              ,{' '}
              <Link href="/regioes/trindade" className="underline">
                Trindade
              </Link>
              ,{' '}
              <Link href="/regioes/agronomica" className="underline">
                Agronômica
              </Link>{' '}
              e{' '}
              <Link href="/regioes/campeche" className="underline">
                Campeche
              </Link>{' '}
              têm públicos e sazonalidades diferentes, e Kobrasol, em São
              José, e Porto Belo entram na comparação pelo preço de entrada. O
              certo é cruzar região, prazo de entrega e custo total com o seu
              objetivo.
            </p>

            <p className={p}>
              <strong>
                O condomínio pode proibir locação de curta temporada?
              </strong>
            </p>
            <p className={p}>
              Pode haver regras na convenção do prédio. Por isso eu confiro
              esse ponto lançamento a lançamento antes de indicar, junto com
              portaria, acesso de hóspedes e vaga de garagem.
            </p>

            <p className={p}>
              <strong>Como começo?</strong>
            </p>
            <p className={p}>
              Me chama no WhatsApp com a faixa de entrada e de parcela que
              cabe no seu orçamento. Eu separo os{' '}
              <Link href="/lancamentos" className="underline">
                lançamentos
              </Link>{' '}
              que encaixam e monto a conta aberta de cada um para você
              comparar.
            </p>

            <h2 className={h2}>Quer a conta aberta de algum lançamento?</h2>
            <p className={p}>
              No meu site você encontra os{' '}
              <Link href="/lancamentos" className="underline">
                lançamentos que eu trabalho
              </Link>
              , com valores e fluxo atualizados. Se quiser, me chama no
              WhatsApp que eu monto a conta completa do studio que você está
              olhando, com entrada, parcelas e a estimativa de renda com base
              nos meus números reais, sem promessa de retorno garantido.
            </p>
            <p className={p}>
              Acassio Frota, corretor de imóveis em Florianópolis, CRECI SC
              62193.
            </p>

            <div className="mt-10">
              <WhatsAppButton
                variant="green"
                message="Olá! Li o guia de conta aberta e quero a conta de um lançamento. Podemos conversar?"
              >
                Pedir a conta no WhatsApp
              </WhatsAppButton>
            </div>
          </article>
        </section>
      </main>
      <AcassioFooter />
    </>
  )
}
