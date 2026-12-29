import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { cormorant, dmSans, hankenGrotesk } from '@/lib/fonts'
import { FloatingWhatsApp } from '@/components/shared/FloatingWhatsApp'
import { ChatWidget } from '@/components/shared/ChatWidget'
import './globals.css'
import { ACASSIO } from '@/lib/constants'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.frotaimoveis.net.br'),
  title: {
    default: 'Corretor de imóveis em Florianópolis: lançamentos e studios | Frota Imóveis',
    template: '%s | Frota Imóveis',
  },
  description:
    'Acássio Frota, corretor em Florianópolis, São José e Porto Belo. Lançamentos, studios para investimento e Short Stay com conta aberta. Chame no WhatsApp e compare.',
  keywords: [
    'corretor de imóveis Florianópolis',
    'lançamentos Florianópolis',
    'studio para investimento Florianópolis',
    'studio Short Stay Florianópolis',
    'apartamento na planta Florianópolis',
    'imóveis Campeche',
    'imóveis Trindade Florianópolis',
    'imóveis Agronômica Florianópolis',
    'lançamentos Porto Belo',
    'studios Kobrasol São José',
    'Acássio Frota corretor',
  ],
  authors: [{ name: 'Acássio Frota' }],
  creator: 'Acássio Frota',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://www.frotaimoveis.net.br',
    siteName: 'Frota Imóveis',
    title: 'Corretor de imóveis em Florianópolis: lançamentos e studios',
    description:
      'Lançamentos, studios para investimento e Short Stay em Florianópolis e região, com conta aberta e atendimento direto.',
    images: [{ url: '/sobre/acassio.jpg', width: 900, height: 1244, alt: 'Acássio Frota, corretor de imóveis em Florianópolis' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Corretor de imóveis em Florianópolis: lançamentos e studios',
    description:
      'Lançamentos, studios para investimento e Short Stay em Florianópolis e região, com conta aberta.',
    images: ['/sobre/acassio.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
}

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': 'https://www.frotaimoveis.net.br/#corretor',
  name: 'Acássio Frota Imóveis',
  alternateName: 'Frota Imóveis',
  url: 'https://www.frotaimoveis.net.br',
  email: ACASSIO.email,
  telephone: '+55 48 98836-7473',
  image: 'https://www.frotaimoveis.net.br/sobre/acassio.jpg',
  identifier: ACASSIO.creci,
  description:
    'Corretor de imóveis em Florianópolis, São José, Palhoça, Biguaçu e Porto Belo, com foco em lançamentos, studios para investimento e Short Stay.',
  areaServed: ['Florianópolis', 'São José', 'Palhoça', 'Biguaçu', 'Porto Belo'].map((name) => ({
    '@type': 'City',
    name,
  })),
  knowsAbout: [
    'Lançamentos imobiliários em Florianópolis',
    'Studios para investimento',
    'Short Stay',
    'Imóveis na planta',
  ],
  sameAs: [
    'https://instagram.com/acassiofrota',
    'https://www.instagram.com/frotadimoveis',
    'https://www.youtube.com/@acassiofrotaimoveis',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+55 48 98836-7473',
    email: ACASSIO.email,
    contactType: 'sales',
    areaServed: 'BR',
    availableLanguage: 'pt-BR',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${dmSans.variable} ${hankenGrotesk.variable}`}
    >
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
        <NuqsAdapter>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[var(--color-smolka-primary)] focus:text-white focus:px-4 focus:py-2 focus:rounded-[var(--radius-md)]"
          >
            Pular para o conteúdo
          </a>
          {children}
          <FloatingWhatsApp />
          <ChatWidget />
        </NuqsAdapter>
      </body>
    </html>
  )
}
