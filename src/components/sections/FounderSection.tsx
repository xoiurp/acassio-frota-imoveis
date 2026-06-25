'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { FOUNDER } from '@/lib/constants'
import { SectionLabel } from '@/components/shared/SectionLabel'

export function FounderSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.founder-image',
        { opacity: 0, x: -40 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 70%',
          },
        },
      )

      gsap.fromTo(
        '.founder-content > *',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 70%',
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="bg-[var(--color-smolka-primary)] text-white"
    >
      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-5">
        {/* Photo */}
        <div className="founder-image relative lg:col-span-2">
          <div className="relative aspect-[3/4] lg:aspect-auto lg:h-full">
            <Image
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80"
              alt="Endrie Smolka — Fundador da Smolka Imóveis"
              fill
              className="object-cover object-top"
            />
            {/* Warm golden overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[var(--color-smolka-primary)]/80 lg:bg-gradient-to-r lg:from-transparent lg:to-[var(--color-smolka-primary)]" />

            {/* Badge */}
            <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-smolka-accent)]/90 px-4 py-2.5 backdrop-blur-sm">
              <span className="font-display text-3xl font-bold text-white">14</span>
              <span className="font-body text-[11px] uppercase leading-tight tracking-wider text-white/80">
                anos de<br />excelência
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="founder-content flex flex-col justify-center px-6 py-14 lg:col-span-3 lg:py-20 lg:pl-16 lg:pr-10">
          <SectionLabel dark>{FOUNDER.label}</SectionLabel>

          <h2 className="mt-4 max-w-lg font-display text-3xl font-light italic leading-tight md:text-4xl lg:text-5xl">
            {FOUNDER.headline}
          </h2>

          <p className="mt-6 max-w-md font-body text-base leading-relaxed text-white/60">
            {FOUNDER.body}
          </p>

          {/* Stats */}
          <div className="mt-8 flex gap-8">
            {FOUNDER.stats.map((stat) => (
              <div key={stat.label}>
                <span className="font-display text-3xl font-semibold text-[var(--color-smolka-accent-light)]">
                  {stat.value}
                </span>
                <p className="mt-1 font-body text-xs uppercase tracking-wider text-white/40">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Signature */}
          <div className="mt-10 border-t border-white/10 pt-6">
            <p className="font-display text-xl italic text-[var(--color-smolka-accent-light)]">
              {FOUNDER.signature}
            </p>
            <p className="mt-1 font-body text-xs text-white/40">
              {FOUNDER.role}
            </p>
          </div>

          <Link
            href="/sobre"
            className="mt-8 group flex items-center gap-2 font-body text-sm text-[var(--color-smolka-accent-light)] transition-colors hover:text-white"
          >
            Conheça nossa história
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
