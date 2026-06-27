import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/hero/HeroSection'
import { RegionsSection } from '@/components/sections/RegionsSection'
import { FeaturedListings } from '@/components/sections/FeaturedListings'
import { FounderSection } from '@/components/sections/FounderSection'
import { AwardsSection } from '@/components/sections/AwardsSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { ContactSection } from '@/components/sections/ContactSection'
import { listFeaturedProperties } from '@/lib/repositories/properties.public'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const featured = await listFeaturedProperties()

  return (
    <>
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <RegionsSection />
        <FeaturedListings properties={featured} />
        <FounderSection />
        <AwardsSection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  )
}
