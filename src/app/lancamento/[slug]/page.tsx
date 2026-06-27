import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  Bed,
  Maximize,
  Building2,
  CalendarDays,
  MapPin,
  Check,
} from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { formatPrice } from '@/lib/formatters'
import { getRegionBySlug } from '@/lib/repositories/regions.repository'
import { SMOLKA_DATA } from '@/lib/constants'
import { getPublicDevelopmentBySlug } from '@/lib/repositories/developments.public'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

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

  const cover =
    development.images.find((i) => i.isCover) ?? development.images[0]

  return {
    title: development.title,
    description: development.description.slice(0, 155),
    openGraph: cover ? { images: [{ url: cover.url }] } : undefined,
  }
}

export default async function LancamentoPage({ params }: Props) {
  const { slug } = await params
  const development = await getPublicDevelopmentBySlug(slug)
  if (!development) notFound()

  const cover =
    development.images.find((i) => i.isCover) ?? development.images[0]
  const regionName = getRegionBySlug(development.regionId)?.name
  const location = [development.neighborhood, development.city, regionName]
    .filter(Boolean)
    .join(', ')

  const specs: { icon: typeof Bed; value: string; label: string }[] = []
  if (development.priceFrom != null) {
    specs.push({
      icon: Building2,
      value: formatPrice(development.priceFrom),
      label: 'A partir de',
    })
  }
  const areaRange = formatRange(development.areaFrom, development.areaTo, 'm²')
  if (areaRange) specs.push({ icon: Maximize, value: areaRange, label: 'Área' })
  const bedroomsRange = formatRange(
    development.bedroomsFrom,
    development.bedroomsTo,
  )
  if (bedroomsRange)
    specs.push({ icon: Bed, value: bedroomsRange, label: 'Dormitórios' })
  const delivery = formatDelivery(development.deliveryDate)
  if (delivery)
    specs.push({ icon: CalendarDays, value: delivery, label: 'Entrega' })
  if (development.unitsAvailable != null) {
    specs.push({
      icon: Building2,
      value: String(development.unitsAvailable),
      label: 'Unidades disponíveis',
    })
  }

  const whatsappMessage = `Olá! Tenho interesse no lançamento ${development.title} (cód. ${development.code}). Podemos conversar?`

  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-20">
        <div className="mx-auto max-w-[1400px] px-6 pb-16 lg:px-10">
          <div className="mb-6 flex items-center gap-2">
            <Link
              href="/lancamentos"
              className="flex items-center gap-1.5 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:text-[var(--color-smolka-accent)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar aos lançamentos
            </Link>
          </div>

          {/* Cover */}
          <div
            className="relative overflow-hidden rounded-[var(--radius-md)]"
            style={{ aspectRatio: '16/9' }}
          >
            {cover ? (
              <Image
                src={cover.url}
                alt={cover.alt || development.title}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[var(--color-smolka-surface-2)]">
                <Building2 className="h-16 w-16 text-[var(--color-smolka-text-light)]" />
              </div>
            )}
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <span className="rounded-[var(--radius-sm)] bg-[var(--color-smolka-accent)]/10 px-2.5 py-1 font-body text-xs font-medium text-[var(--color-smolka-accent)]">
                  Lançamento
                </span>
                <span className="font-body text-xs text-[var(--color-smolka-text-light)]">
                  Cód. {development.code}
                </span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-medium text-[var(--color-smolka-primary)] md:text-4xl">
                {development.title}
              </h1>

              {development.developerName && (
                <p className="mt-1.5 font-body text-sm uppercase tracking-wider text-[var(--color-smolka-accent)]">
                  {development.developerName}
                </p>
              )}

              <div className="mt-2 flex items-center gap-1.5 text-[var(--color-smolka-text-muted)]">
                <MapPin className="h-4 w-4" />
                <span className="font-body text-sm">{location}</span>
              </div>

              {specs.length > 0 && (
                <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-4 text-center"
                    >
                      <spec.icon className="mx-auto h-5 w-5 text-[var(--color-smolka-accent)]" />
                      <p className="mt-2 font-display text-lg font-semibold text-[var(--color-smolka-primary)]">
                        {spec.value}
                      </p>
                      <p className="mt-0.5 font-body text-[11px] uppercase tracking-wider text-[var(--color-smolka-text-muted)]">
                        {spec.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-10">
                <h2 className="font-display text-xl font-medium text-[var(--color-smolka-primary)]">
                  Sobre o lançamento
                </h2>
                <p className="mt-3 whitespace-pre-line font-body text-base leading-relaxed text-[var(--color-smolka-text-muted)]">
                  {development.description}
                </p>
              </div>

              {development.amenities.length > 0 && (
                <div className="mt-10">
                  <h2 className="mb-4 font-display text-xl font-medium text-[var(--color-smolka-primary)]">
                    Diferenciais
                  </h2>
                  <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {development.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-2 font-body text-sm text-[var(--color-smolka-text-muted)]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[var(--color-smolka-accent)]" />
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4 rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-6">
                <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
                  Interessado neste lançamento?
                </p>
                <h3 className="font-display text-lg font-medium text-[var(--color-smolka-primary)]">
                  Fale com a Smolka
                </h3>
                <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">
                  Nossa equipe apresenta as plantas, condições e disponibilidade
                  de unidades deste empreendimento.
                </p>
                <WhatsAppButton
                  message={whatsappMessage}
                  variant="green"
                  className="w-full justify-center"
                >
                  Falar pelo WhatsApp
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
