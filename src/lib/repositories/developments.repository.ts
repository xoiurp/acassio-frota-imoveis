import { DEVELOPMENTS_SEED } from '../data/mock/developments.seed'

export function listDevelopments() {
  return DEVELOPMENTS_SEED.filter((development) => development.status === 'published')
}

export function getDevelopmentBySlug(slug: string) {
  return listDevelopments().find((development) => development.slug === slug)
}
