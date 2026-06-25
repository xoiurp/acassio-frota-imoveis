'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { TESTIMONIALS } from '@/lib/constants'
import { SectionLabel } from '@/components/shared/SectionLabel'

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.testimonial-header',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
          },
        },
      )

      const cards = gsap.utils.toArray<HTMLElement>('.testimonial-card')
      gsap.fromTo(
        cards,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.testimonial-grid',
            start: 'top 80%',
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="section-padding bg-[var(--color-smolka-surface-2)]"
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="testimonial-header mb-12 text-center">
          <SectionLabel>/ Depoimentos</SectionLabel>
          <h2 className="mt-3 font-display text-3xl font-light italic text-[var(--color-smolka-primary)] md:text-5xl">
            A arte de viver bem.
          </h2>
        </div>

        {/* Grid */}
        <div className="testimonial-grid grid gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((testimonial) => (
            <div
              key={testimonial.name}
              className="testimonial-card relative rounded-[var(--radius-md)] bg-[var(--color-smolka-surface)] p-6 md:p-8"
            >
              {/* Decorative quote */}
              <span
                className="absolute -top-2 left-6 font-display text-7xl font-bold leading-none text-[var(--color-smolka-accent)]/15 select-none md:text-8xl"
                aria-hidden="true"
              >
                &ldquo;
              </span>

              <blockquote className="relative pt-6">
                <p className="font-body text-base leading-relaxed text-[var(--color-smolka-text)] md:text-[17px]">
                  {testimonial.text}
                </p>
              </blockquote>

              <div className="mt-6 border-t border-[var(--color-smolka-border-light)] pt-4">
                <p className="font-display text-base font-medium text-[var(--color-smolka-primary)]">
                  {testimonial.name}
                </p>
                <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">
                  {testimonial.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
