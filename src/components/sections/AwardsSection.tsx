'use client'

import { useEffect, useRef } from 'react'
import { Award } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { AWARDS } from '@/lib/constants'

export function AwardsSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.award-badge',
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
          },
        },
      )

      const items = gsap.utils.toArray<HTMLElement>('.award-item')
      gsap.fromTo(
        items,
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.1,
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

  return (
    <section ref={sectionRef} className="section-padding">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-center md:gap-20">
          {/* Badge */}
          <div className="award-badge flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--color-smolka-accent)]/30">
              <Award className="h-10 w-10 text-[var(--color-smolka-accent)]" strokeWidth={1.5} />
            </div>
            <span className="mt-4 font-display text-6xl font-bold text-[var(--color-smolka-accent)]">
              4×
            </span>
            <p className="mt-2 max-w-[200px] font-body text-sm text-[var(--color-smolka-text-muted)]">
              Melhor Imobiliária de Florianópolis
            </p>
          </div>

          {/* Timeline */}
          <div className="space-y-0">
            {AWARDS.map((award) => (
              <div
                key={award.year}
                className="award-item flex items-center gap-6 border-b border-[var(--color-smolka-border-light)] py-5 last:border-b-0"
              >
                <span className="font-display text-2xl font-light text-[var(--color-smolka-accent)]">
                  {award.year}
                </span>
                <div className="h-px w-8 bg-[var(--color-smolka-border)]" />
                <p className="font-body text-sm text-[var(--color-smolka-text)]">
                  {award.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
