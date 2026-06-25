import type { TimestampLike } from './common'

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'archived'

export type Lead = {
  id: string
  name: string
  email?: string
  phone?: string
  message?: string
  regionId?: string
  propertyId?: string
  source: string
  status: LeadStatus
  createdAt: TimestampLike
  updatedAt: TimestampLike
}
