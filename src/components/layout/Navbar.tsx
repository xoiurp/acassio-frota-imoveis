'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, Phone } from 'lucide-react'
import { NAV_LINKS, SMOLKA_DATA } from '@/lib/constants'
import { MobileMenu } from './MobileMenu'

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null)
  const submenuTimeout = useRef<ReturnType<typeof setTimeout>>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSubmenuEnter = (label: string) => {
    if (submenuTimeout.current) clearTimeout(submenuTimeout.current)
    setActiveSubmenu(label)
  }

  const handleSubmenuLeave = () => {
    submenuTimeout.current = setTimeout(() => {
      setActiveSubmenu(null)
    }, 150)
  }

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 transition-colors duration-base"
        initial={false}
        animate={{
          backgroundColor: isScrolled
            ? 'rgba(245, 240, 232, 0.92)'
            : 'transparent',
          backdropFilter: isScrolled ? 'blur(12px)' : 'blur(0px)',
        }}
        transition={{ duration: 0.4 }}
      >
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4 lg:px-10">
          {/* Logo */}
          <Link href="/" className="flex items-baseline gap-1.5 group">
            <span
              className={`font-body text-xl font-semibold tracking-tight transition-colors duration-base ${
                isScrolled ? 'text-[var(--color-smolka-primary)]' : 'text-white'
              }`}
            >
              SMOLKA
            </span>
            <span
              className={`font-body text-[11px] font-light tracking-[0.25em] uppercase transition-colors duration-base ${
                isScrolled
                  ? 'text-[var(--color-smolka-text-muted)]'
                  : 'text-white/60'
              }`}
            >
              Imóveis
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() =>
                  'submenu' in link ? handleSubmenuEnter(link.label) : undefined
                }
                onMouseLeave={handleSubmenuLeave}
              >
                <Link
                  href={link.href}
                  className={`flex items-center gap-1 font-body text-sm tracking-wide transition-colors duration-base hover:opacity-70 ${
                    isScrolled
                      ? 'text-[var(--color-smolka-primary)]'
                      : 'text-white'
                  }`}
                >
                  {link.label}
                  {'submenu' in link && (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </Link>

                {/* Submenu */}
                {'submenu' in link && (
                  <AnimatePresence>
                    {activeSubmenu === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 top-full mt-2 min-w-[220px] rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-2 shadow-lg shadow-black/5"
                        onMouseEnter={() => handleSubmenuEnter(link.label)}
                        onMouseLeave={handleSubmenuLeave}
                      >
                        {link.submenu.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block rounded-[var(--radius-sm)] px-4 py-2.5 font-body text-sm text-[var(--color-smolka-text)] transition-colors hover:bg-[var(--color-smolka-surface-2)]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </div>

          {/* CTA + Mobile Toggle */}
          <div className="flex items-center gap-4">
            {/* WhatsApp CTA */}
            <a
              href={SMOLKA_DATA.whatsapp.url(SMOLKA_DATA.whatsapp.default)}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden items-center gap-2 rounded-[var(--radius-md)] px-5 py-2.5 font-body text-sm font-medium transition-all duration-base btn-sweep lg:flex ${
                isScrolled
                  ? 'bg-[var(--color-smolka-primary)] text-white'
                  : 'bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{SMOLKA_DATA.whatsapp.display}</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`rounded-[var(--radius-md)] p-2 transition-colors lg:hidden ${
                isScrolled
                  ? 'text-[var(--color-smolka-primary)]'
                  : 'text-white'
              }`}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </nav>
      </motion.header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}
