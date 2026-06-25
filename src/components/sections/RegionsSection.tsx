'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { listRegions } from '@/lib/repositories/regions.repository'
import { SectionLabel } from '@/components/shared/SectionLabel'

export function RegionsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const regions = listRegions().filter((region) =>
    ['jurere', 'balneario-camboriu', 'florianopolis'].includes(region.slug),
  )

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.region-card')
      gsap.fromTo(
        cards,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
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
    <section
      ref={sectionRef}
      id="regioes"
      className="section-padding mx-auto max-w-[1400px]"
    >
      <div className="mb-10 md:mb-14">
        <SectionLabel>/ Regiões</SectionLabel>
        <h2 className="mt-3 font-display text-3xl font-light italic leading-tight text-[var(--color-smolka-primary)] md:text-5xl lg:text-6xl">
          Onde o luxo encontra<br className="hidden md:block" /> o litoral catarinense.
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {regions.map((region, index) => (
          <Link
            key={region.slug}
            href={region.href}
            className={`region-card group relative overflow-hidden rounded-[var(--radius-md)] ${
              index === 1 ? 'md:row-span-1' : ''
            }`}
            style={{ aspectRatio: '3/4' }}
          >
            <Image
              src={region.image}
              alt={region.name}
              fill
              className="object-cover transition-transform duration-slow ease-luxury group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

            <div
              className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-[10px] font-medium uppercase tracking-[0.3em] text-white/30 md:left-5 md:text-xs"
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg) translateX(50%)',
              }}
            >
              {region.shortName}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
              <h3 className="font-display text-xl font-medium text-white md:text-2xl">
                {region.name}
              </h3>
              <p className="mt-1.5 font-display text-sm font-light italic text-white/60 line-clamp-2">
                {region.description}
              </p>
              <div className="mt-3 flex gap-4">
                <span className="font-body text-[11px] uppercase tracking-wider text-white/40">
                  A partir de {region.stats.minPrice}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
