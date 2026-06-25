import Link from 'next/link'
import { Globe, Play, Share2, Phone, Mail, MapPin } from 'lucide-react'
import { SMOLKA_DATA } from '@/lib/constants'

const navigation = [
  { label: 'Buscar Imóveis', href: '/busca' },
  { label: 'Jurerê Internacional', href: '/regioes/jurere' },
  { label: 'Balneário Camboriú', href: '/regioes/balneario-camboriu' },
  { label: 'Sobre a Smolka', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[var(--color-smolka-primary)] text-white/80">
      <div className="mx-auto max-w-[1400px] px-6 pt-16 pb-8 lg:px-10">
        {/* Grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="mb-4">
              <span className="font-body text-lg font-semibold tracking-tight text-white">
                SMOLKA
              </span>
              <span className="ml-1.5 font-body text-[10px] font-light tracking-[0.25em] uppercase text-white/40">
                Imóveis
              </span>
            </div>
            <p className="font-body text-sm leading-relaxed text-white/50">
              {SMOLKA_DATA.brand.slogan}. Especialistas em imóveis de alto
              padrão em Florianópolis, Jurerê Internacional e Balneário Camboriú.
            </p>
            <p className="mt-3 font-body text-xs text-white/30">
              {SMOLKA_DATA.brand.creci}
            </p>
          </div>

          {/* Locations */}
          <div>
            <h3 className="mb-4 font-body text-xs font-medium uppercase tracking-[0.15em] text-white/40">
              Escritórios
            </h3>
            <div className="space-y-4">
              {[SMOLKA_DATA.matriz, SMOLKA_DATA.jurere].map((office) => (
                <div key={office.name} className="space-y-1">
                  <p className="font-body text-sm font-medium text-white/90">
                    {office.name}
                  </p>
                  <p className="flex items-start gap-2 font-body text-xs text-white/40">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                    {office.address}, {office.city}
                  </p>
                  <p className="flex items-center gap-2 font-body text-xs text-white/40">
                    <Phone className="h-3 w-3 shrink-0" />
                    {office.phone}
                  </p>
                  <p className="flex items-center gap-2 font-body text-xs text-white/40">
                    <Mail className="h-3 w-3 shrink-0" />
                    {office.email}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 font-body text-xs font-medium uppercase tracking-[0.15em] text-white/40">
              Navegação
            </h3>
            <nav className="space-y-2.5">
              {navigation.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block font-body text-sm text-white/60 transition-colors hover:text-[var(--color-smolka-accent-light)]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Connect */}
          <div>
            <h3 className="mb-4 font-body text-xs font-medium uppercase tracking-[0.15em] text-white/40">
              Conecte-se
            </h3>
            <div className="flex gap-3">
              {SMOLKA_DATA.social.instagram && (
                <a
                  href={SMOLKA_DATA.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-white/10 text-white/50 transition-all hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent-light)]"
                  aria-label="Instagram"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-white/10 text-white/50 transition-all hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent-light)]"
                aria-label="YouTube"
              >
                <Play className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-white/10 text-white/50 transition-all hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent-light)]"
                aria-label="LinkedIn"
              >
                <Share2 className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-6">
              <a
                href={SMOLKA_DATA.whatsapp.url(SMOLKA_DATA.whatsapp.default)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-white/5 px-4 py-2.5 font-body text-sm text-white/70 transition-all hover:bg-[var(--color-smolka-accent)] hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 md:flex-row">
          <p className="font-body text-xs text-white/30">
            &copy; {currentYear} Smolka Imóveis. Todos os direitos reservados.
          </p>
          <p className="font-body text-xs text-white/20">
            Feito com excelência em Florianópolis, SC
          </p>
        </div>
      </div>
    </footer>
  )
}
