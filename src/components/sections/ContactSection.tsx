'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin, Phone, Mail } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { SMOLKA_DATA } from '@/lib/constants'
import { SectionLabel } from '@/components/shared/SectionLabel'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    region: '',
    message: '',
  })

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-left > *',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
          },
        },
      )

      gsap.fromTo(
        '.contact-form',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const msg = `Olá! Meu nome é ${formData.name}. ${formData.message} (Região de interesse: ${formData.region || 'Não especificada'})`
    window.open(SMOLKA_DATA.whatsapp.url(msg), '_blank')
  }

  return (
    <section ref={sectionRef} className="section-padding">
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Left — Info */}
        <div className="contact-left">
          <SectionLabel>/ Contato</SectionLabel>

          <h2 className="mt-4 font-display text-3xl font-light italic leading-tight text-[var(--color-smolka-primary)] md:text-5xl">
            Comece sua jornada conosco.
          </h2>

          <p className="mt-4 max-w-md font-body text-base text-[var(--color-smolka-text-muted)]">
            Estamos prontos para ajudá-lo a encontrar o imóvel perfeito em
            Florianópolis, Jurerê Internacional ou Balneário Camboriú.
          </p>

          <div className="mt-8">
            <WhatsAppButton variant="green">
              Fale pelo WhatsApp
            </WhatsAppButton>
          </div>

          {/* Offices */}
          <div className="mt-10 space-y-6">
            {[SMOLKA_DATA.matriz, SMOLKA_DATA.jurere].map((office) => (
              <div key={office.name} className="space-y-2">
                <h3 className="font-body text-sm font-semibold text-[var(--color-smolka-primary)]">
                  {office.name}
                </h3>
                <p className="flex items-start gap-2 font-body text-sm text-[var(--color-smolka-text-muted)]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-smolka-accent)]" />
                  {office.address}, {office.city}
                </p>
                <p className="flex items-center gap-2 font-body text-sm text-[var(--color-smolka-text-muted)]">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--color-smolka-accent)]" />
                  {office.phone}
                </p>
                <p className="flex items-center gap-2 font-body text-sm text-[var(--color-smolka-text-muted)]">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--color-smolka-accent)]" />
                  {office.email}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Form */}
        <form
          onSubmit={handleSubmit}
          className="contact-form space-y-5 rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-6 md:p-8"
        >
          <div>
            <label
              htmlFor="name"
              className="block font-body text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]"
            >
              Nome completo
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="mt-2 w-full border-b border-[var(--color-smolka-border)] bg-transparent py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] focus:bg-[var(--color-smolka-surface-2)]"
              placeholder="Seu nome"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block font-body text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]"
            >
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="mt-2 w-full border-b border-[var(--color-smolka-border)] bg-transparent py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] focus:bg-[var(--color-smolka-surface-2)]"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label
              htmlFor="region"
              className="block font-body text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]"
            >
              Região de interesse
            </label>
            <select
              id="region"
              value={formData.region}
              onChange={(e) =>
                setFormData({ ...formData, region: e.target.value })
              }
              className="mt-2 w-full appearance-none border-b border-[var(--color-smolka-border)] bg-transparent py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] cursor-pointer"
            >
              <option value="">Selecione uma região</option>
              <option value="Jurerê Internacional">Jurerê Internacional</option>
              <option value="Balneário Camboriú">Balneário Camboriú</option>
              <option value="Florianópolis">Florianópolis</option>
              <option value="Sambaqui">Sambaqui</option>
              <option value="Outra">Outra</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="message"
              className="block font-body text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-smolka-text-muted)]"
            >
              Mensagem
            </label>
            <textarea
              id="message"
              rows={4}
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              className="mt-2 w-full resize-none border-b border-[var(--color-smolka-border)] bg-transparent py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none transition-colors focus:border-[var(--color-smolka-accent)] focus:bg-[var(--color-smolka-surface-2)]"
              placeholder="Conte-nos sobre o que procura..."
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] py-3.5 font-body text-sm font-medium text-white transition-colors hover:bg-[var(--color-smolka-accent-dark)] btn-sweep"
          >
            Enviar Solicitação
          </button>
        </form>
      </div>
    </section>
  )
}
