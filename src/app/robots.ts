import type { MetadataRoute } from 'next'

const SITE_URL = 'https://www.frotaimoveis.net.br'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Área administrativa e APIs não devem ser indexadas.
      disallow: ['/admin/', '/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
