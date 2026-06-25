'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { listShowcaseItems } from '@/lib/repositories/showcases.repository'
import { PropertyCard } from '@/components/property/PropertyCard'
import { SectionLabel } from '@/components/shared/SectionLabel'

export function FeaturedListings() {
  const sectionRef = useRef<HTMLElement>(null)
  const featured = listShowcaseItems('home-featured-properties')
    .filter((item) => item.itemType === 'property')
    .map((item) => item.item)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.featured-header',
        { opacity: 0, y: 40 },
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

      const cards = gsap.utils.toArray<HTMLElement>('.property-card')
      gsap.fromTo(
        cards,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.property-grid',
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
      className="section-padding bg-[var(--color-smolka-surface)]"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="featured-header mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel>/ Portfólio Editorial</SectionLabel>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-light italic leading-tight text-[var(--color-smolka-primary)] md:text-5xl">
              Residências selecionadas para os mais exigentes.
            </h2>
          </div>
          <Link
            href="/busca"
            className="group flex items-center gap-2 font-body text-sm text-[var(--color-smolka-accent)] transition-colors hover:text-[var(--color-smolka-accent-dark)]"
          >
            Ver todo o portfólio
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="property-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 3).map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </div>
    </section>
  )
}
