import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import {
  Bed,
  Maximize,
  Building2,
  CalendarDays,
  Check,
  Tag,
} from 'lucide-react'
import { AcassioNav } from '@/components/layout/AcassioNav'
import { AcassioFooter } from '@/components/home/AcassioFooter'
import { DetailMasthead } from '@/components/detail/DetailMasthead'
import { DetailGallery } from '@/components/detail/DetailGallery'
import { DetailTiles } from '@/components/detail/DetailTiles'
import { DetailSection } from '@/components/detail/DetailSection'
import { DetailContactCard } from '@/components/detail/DetailContactCard'
import { ListingCta } from '@/components/listing/ListingCta'
import { ACASSIO } from '@/lib/constants'
import { formatPrice } from '@/lib/formatters'
import { formatLocation } from '@/lib/public-format'
import { buildRegionNameLookup } from '@/lib/repositories/regions.public'
import { getPublicDevelopmentBySlug } from '@/lib/repositories/developments.public'
import { LancamentoLanding } from '@/components/lancamento/LancamentoLanding'
import {
  chooseTopGalleryImages,
  extractLandingGalleryImages,
  extractLandingImages,
  hasUsableLandingGallery,
} from '@/lib/lancamento/gallery-images'
import { ShareButton } from '@/components/shared/ShareButton'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

const ICON = { size: 24, strokeWidth: 1.6 } as const

function formatRange(from?: number, to?: number, suffix = ''): string | null {
  if (from && to && from !== to) return `${from}–${to}${suffix}`
  if (from) return `${from}${suffix}`
  if (to) return `${to}${suffix}`
  return null
}

function formatDelivery(deliveryDate?: string): string | null {
  if (!deliveryDate) return null
  const normalized = /^\d{4}-\d{2}$/.test(deliveryDate)
    ? `${deliveryDate}-01`
    : deliveryDate
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return deliveryDate
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  const development = await getPublicDevelopmentBySlug(slug)
  if (!development) return { title: 'Lançamento não encontrado' }

  const canonical = `/lancamento/${slug}`
  const hero = development.publishedData?.content.find((b) => b.type === 'HeroLancamento')
  const cover = development.images.find((i) => i.isCover) ?? development.images[0]
  const nome =
    (hero?.props?.titulo as string) || development.title || 'Lançamento em Florianópolis'
  const local = [development.neighborhood, development.city].filter(Boolean).join(', ')
  const titulo = local && !nome.toLowerCase().includes(local.split(',')[0].toLowerCase())
    ? `${nome} em ${local}`
    : nome
  const descricaoBase = (development.description || '').replace(/\s+/g, ' ').trim()
  const description = (
    descricaoBase ||
    `Veja fotos, plantas e condições de ${nome}${local ? ` em ${local}` : ''}. Compare fluxo na obra e conta aberta com Acássio Frota no WhatsApp.`
  ).slice(0, 155)
  const img = (hero?.props?.imageUrl as string | undefined) || cover?.url
  return {
    title: titulo,
    description,
    alternates: { canonical },
    openGraph: {
      title: titulo,
      description,
      url: canonical,
      type: 'website',
      images: img ? [{ url: img, alt: titulo }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: titulo,
      description,
      images: img ? [img] : undefined,
    },
  }
}

export default async function LancamentoPage({ params }: Props) {
  const { slug } = await params

  const development = await getPublicDevelopmentBySlug(slug)
  if (!development) notFound()

  // ficha manual (form do admin) renderiza EM CIMA quando há dado preenchido;
  // a landing do page-builder entra embaixo.
  const landing = development.publishedData
  // ficha legada só quando há DADO ESTRUTURADO manual (preço, plantas, unidades,
  // fotos, diferenciais). A `description` não conta: é auto-preenchida do PDF e
  // já aparece no "Sobre" da landing — evita seção duplicada.
  const hasLegacyData =
    development.priceFrom != null ||
    development.areaFrom != null ||
    development.bedroomsFrom != null ||
    development.unitsAvailable != null ||
    development.images.length > 0 ||
    development.floorPlans.length > 0 ||
    development.amenities.length > 0

  const regionLookup = await buildRegionNameLookup()
  const regionName = regionLookup.get(development.regionId)
  // bairro e região podem ter o mesmo nome (ex.: Trindade) — formatLocation
  // remove a repetição: "Trindade, Florianópolis, Trindade" vira
  // "Trindade, Florianópolis".
  const location = formatLocation([development.neighborhood, development.city, regionName])

  const cover = development.images.find((i) => i.isCover)
  const orderedImages = cover
    ? [cover, ...development.images.filter((i) => i.id !== cover.id)]
    : development.images
  const detailImages = orderedImages.map((i) => i.url)
  // Duas fontes de imagem: cadastro do detalhe e bloco de galeria da
  // landing. RISE/Regency/Ibiza/Upside têm só 1 foto no cadastro e 8–10 na
  // landing — o botão existia, mas com 1 foto e abaixo da dobra. O topo
  // complementa com as imagens da landing (sem duplicar) quando ela tem
  // mais fotos que o cadastro.
  const galleryImages = chooseTopGalleryImages(
    detailImages,
    extractLandingGalleryImages(landing),
  )

  // Quem ainda fica sem galeria é o lançamento só-landing sem bloco de
  // galeria — para esses, monta a galeria de reserva com as imagens da
  // ficha + as dos blocos da landing, logo após a landing.
  const detailGalleryVisible =
    (!landing || hasLegacyData) && galleryImages.length > 0
  const fallbackGalleryImages =
    landing && !detailGalleryVisible && !hasUsableLandingGallery(landing)
      ? [...new Set([...galleryImages, ...extractLandingImages(landing)])]
      : []

  const tiles: { icon: ReactNode; value: string; label: string }[] = []
  if (development.priceFrom != null) {
    tiles.push({
      icon: <Tag {...ICON} />,
      value: formatPrice(development.priceFrom),
      label: 'A partir de',
    })
  }
  const areaRange = formatRange(development.areaFrom, development.areaTo, 'm²')
  if (areaRange)
    tiles.push({ icon: <Maximize {...ICON} />, value: areaRange, label: 'Área' })
  const bedroomsRange = formatRange(
    development.bedroomsFrom,
    development.bedroomsTo,
  )
  if (bedroomsRange)
    tiles.push({
      icon: <Bed {...ICON} />,
      value: bedroomsRange,
      label: 'Dormitórios',
    })
  const delivery = formatDelivery(development.deliveryDate)
  if (delivery)
    tiles.push({
      icon: <CalendarDays {...ICON} />,
      value: delivery,
      label: 'Entrega',
    })
  if (development.unitsAvailable != null) {
    tiles.push({
      icon: <Building2 {...ICON} />,
      value: String(development.unitsAvailable),
      label: 'Unidades',
    })
  }

  const whatsappHref = ACASSIO.whatsappUrl(
    `Olá! Tenho interesse no lançamento ${development.title} (cód. ${development.code}).`,
  )

  return (
    <>
      <AcassioNav />
      {!landing || hasLegacyData ? (
      <main id="main-content">
        <DetailMasthead
          backHref="/lancamentos"
          backLabel="Voltar aos lançamentos"
          badge="Lançamento"
          badgeAccent
          code={development.code}
          title={development.title}
          subtitle={development.developerName}
          location={location}
        />

        <DetailGallery
          images={galleryImages}
          photoCount={galleryImages.length}
        />

        <div
          className="detail-body-grid"
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '40px clamp(20px,5vw,48px) 56px',
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: 44,
            alignItems: 'start',
          }}
        >
          <div>
            <DetailTiles tiles={tiles} />

            <DetailSection title="Sobre o lançamento">
              <p
                style={{
                  font: "400 15.5px/1.75 'Hanken Grotesk',sans-serif",
                  color: '#5b6770',
                  whiteSpace: 'pre-line',
                  margin: 0,
                }}
              >
                {development.description}
              </p>
            </DetailSection>

            {development.amenities.length > 0 ? (
              <DetailSection title="Diferenciais">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 14,
                  }}
                >
                  {development.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        font: "500 14.5px 'Hanken Grotesk',sans-serif",
                        color: '#3a474d',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: '#EAF0EF',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={15} stroke="#1F4E5F" strokeWidth={2.4} />
                      </span>
                      {amenity}
                    </div>
                  ))}
                </div>
              </DetailSection>
            ) : null}

            {development.floorPlans.length > 0 ? (
              <DetailSection title="Plantas e tipologias">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 18,
                  }}
                >
                  {development.floorPlans.map((plan, i) => (
                    <div
                      key={plan.id}
                      style={{
                        background: '#fff',
                        border: '1px solid #E4E9E9',
                        borderRadius: 14,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          aspectRatio: '4 / 3',
                          background: '#F1F4F4',
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={plan.url}
                          alt={plan.alt || `Planta ${i + 1}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            display: 'block',
                          }}
                        />
                      </div>
                      <div style={{ padding: '14px 16px 16px' }}>
                        <div
                          style={{
                            fontFamily: 'var(--font-cormorant)',
                            fontWeight: 600,
                            fontSize: 19,
                            color: '#182A33',
                          }}
                        >
                          {plan.alt || `Tipologia ${i + 1}`}
                        </div>
                        {areaRange ? (
                          <div
                            style={{
                              font: "500 12.5px 'Hanken Grotesk',sans-serif",
                              color: '#9aa3a6',
                              marginTop: 4,
                            }}
                          >
                            {areaRange}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </DetailSection>
            ) : null}
          </div>

          <DetailContactCard
            eyebrow="Interessado neste lançamento?"
            title="Fale com a Frota Imóveis"
            text="Apresento as plantas, condições de pagamento e a disponibilidade de unidades deste empreendimento."
            whatsappHref={whatsappHref}
            secondaryLabel="Receber apresentação completa"
            leadSource={`lancamento:${development.slug}`}
            leadContext={`Apresentação — ${development.title} (código ${development.code})`}
            leadContact="email"
          />
        </div>

        <ListingCta
          title={
            <>
              Garanta sua unidade no{' '}
              <i style={{ color: '#E6CC9A', fontStyle: 'italic' }}>
                {development.title}
              </i>{' '}
              antes do lançamento oficial.
            </>
          }
          href={whatsappHref}
        />
      </main>
      ) : null}
      {landing ? (
        <>
          <LancamentoLanding data={landing} />
          {fallbackGalleryImages.length > 0 ? (
            <section style={{ background: '#F4F1EA', paddingBottom: 48 }}>
              <DetailGallery
                images={fallbackGalleryImages}
                photoCount={fallbackGalleryImages.length}
              />
            </section>
          ) : null}
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 24px', background: '#F4F1EA' }}>
            <ShareButton variant="ghost" label="Compartilhar este lançamento" />
          </div>
        </>
      ) : null}
      <AcassioFooter />
    </>
  )
}
