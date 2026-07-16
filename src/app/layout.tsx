import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { cormorant, dmSans, hankenGrotesk } from '@/lib/fonts'
import { FloatingWhatsApp } from '@/components/shared/FloatingWhatsApp'
import { ChatWidget } from '@/components/shared/ChatWidget'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://acassio-frota-imoveis.vercel.app'),
  title: {
    default: 'Frota Imóveis — Lançamentos e alto padrão em Florianópolis',
    template: '%s | Frota Imóveis',
  },
  description:
    'Corretor especialista em lançamentos, imóveis de alto padrão e investimento (short stay) em Florianópolis e região. Atendimento próximo e curadoria de oportunidades.',
  keywords: [
    'acássio frota',
    'imóveis florianópolis',
    'lançamentos florianópolis',
    'apartamento florianópolis',
    'imóveis alto padrão santa catarina',
    'short stay florianópolis',
    'corretor de imóveis florianópolis',
  ],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://acassio-frota-imoveis.vercel.app',
    siteName: 'Frota Imóveis',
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
          <FloatingWhatsApp />
          <ChatWidget />
        </NuqsAdapter>
      </body>
    </html>
  )
}
