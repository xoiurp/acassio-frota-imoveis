import type { TimestampLike } from './common'

export type AdminRole = 'admin' | 'broker' | 'editor'

export type AdminUser = {
  id: string
  name: string
  email: string
  role: AdminRole
  active: boolean
  createdAt: TimestampLike
  updatedAt: TimestampLike
}
