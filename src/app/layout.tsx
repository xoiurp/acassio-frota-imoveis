import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { cormorant, dmSans, hankenGrotesk } from '@/lib/fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://smolkaimoveis.com.br'),
  title: {
    default: 'Smolka Imóveis — Imóveis de Luxo em Florianópolis e Balneário Camboriú',
    template: '%s | Smolka Imóveis',
  },
  description:
    '4× eleita melhor imobiliária de Florianópolis. Especialistas em Jurerê Internacional, Balneário Camboriú e imóveis de alto padrão em Santa Catarina.',
  keywords: [
    'imóveis florianópolis',
    'imóveis jurerê internacional',
    'imóveis balneário camboriú',
    'apartamento jurerê',
    'casa jurerê',
    'imobiliária florianópolis luxo',
    'smolka imóveis',
  ],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://smolkaimoveis.com.br',
    siteName: 'Smolka Imóveis',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
  robots: {
    index: true,
    follow: true,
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
        <NuqsAdapter>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[var(--color-smolka-primary)] focus:text-white focus:px-4 focus:py-2 focus:rounded-[var(--radius-md)]"
          >
            Pular para o conteúdo
          </a>
          {children}
        </NuqsAdapter>
      </body>
    </html>
  )
}
