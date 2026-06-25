export type Property = {
  id: string
  slug: string
  title: string
  description: string
  price: number
  category: string
  location: string
  region: string
  bedrooms: number
  bathrooms: number
  areaPrivate: number
  areaTotal?: number
  images: string[]
  featured: boolean
  code: string
  whatsappMsg: string
}

export type Region = {
  name: string
  shortName: string
  description: string
  href: string
  image: string
  stats: {
    minPrice: string
    avgM2: string
  }
}

export type Testimonial = {
  name: string
  role: string
  text: string
}

export type Office = {
  name: string
  address: string
  city: string
  cep: string
  phone: string
  whatsapp: string
  email: string
}
