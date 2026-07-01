import type { OrderedEntity, SeoFields } from './common'

export type Region = OrderedEntity & {
  shortName?: string
  description?: string
  href?: string
  city?: string
  state?: string
  image?: string
  stats?: {
    minPrice: string
    avgM2: string
  }
  seo?: SeoFields
}
