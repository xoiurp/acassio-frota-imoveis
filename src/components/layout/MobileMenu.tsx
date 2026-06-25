'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Phone, MapPin, Mail } from 'lucide-react'
import { NAV_LINKS, SMOLKA_DATA } from '@/lib/constants'

interface MobileMenuProps {
  open: boolean
  onClose: () => void
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-40 lg:hidden"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[var(--color-smolka-primary)]/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-[var(--color-smolka-secondary)] shadow-2xl"
          >
            <div className="flex h-full flex-col overflow-y-auto pt-20 pb-8 px-6">
              {/* Nav Links */}
              <nav className="flex-1 space-y-1">
                {NAV_LINKS.map((link) => (
                  <div key={link.label}>
                    {'submenu' in link ? (
                      <>
                        <button
                          onClick={() =>
                            setExpandedItem(
                              expandedItem === link.label ? null : link.label,
                            )
                          }
                          className="flex w-full items-center justify-between py-3 font-display text-2xl font-light text-[var(--color-smolka-primary)]"
                        >
                          {link.label}
                          <ChevronDown
                            className={`h-5 w-5 transition-transform duration-300 ${
                              expandedItem === link.label ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence>
                          {expandedItem === link.label && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-1 pb-2 pl-4">
                                {link.submenu.map((sub) => (
                                  <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={onClose}
                                    className="block py-2 font-body text-base text-[var(--color-smolka-text-muted)] transition-colors hover:text-[var(--color-smolka-accent)]"
                                  >
                                    {sub.label}
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="block py-3 font-display text-2xl font-light text-[var(--color-smolka-primary)] transition-colors hover:text-[var(--color-smolka-accent)]"
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                ))}
              </nav>

              {/* Contact Info */}
              <div className="mt-8 space-y-4 border-t border-[var(--color-smolka-border)] pt-6">
                <a
                  href={SMOLKA_DATA.whatsapp.url(SMOLKA_DATA.whatsapp.default)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-3 text-center font-body text-sm font-medium text-white btn-sweep"
                >
                  <Phone className="h-4 w-4" />
                  {SMOLKA_DATA.whatsapp.display}
                </a>

                <div className="space-y-2 text-sm text-[var(--color-smolka-text-muted)]">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {SMOLKA_DATA.matriz.address}, {SMOLKA_DATA.matriz.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>{SMOLKA_DATA.matriz.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
