import { describe, expect, it } from 'vitest'
import { getAdminDashboardSummary } from './admin-dashboard.repository'

describe('admin dashboard repository', () => {
  it('aggregates read-only CRM summary metrics from repository data', () => {
    const summary = getAdminDashboardSummary()

    expect(summary.publicProperties).toBe(8)
    expect(summary.developments).toBeGreaterThanOrEqual(2)
    expect(summary.products).toBeGreaterThanOrEqual(2)
    expect(summary.showcases).toBeGreaterThanOrEqual(5)
    expect(summary.clients).toBeGreaterThanOrEqual(3)
    expect(summary.openOpportunities).toBeGreaterThanOrEqual(2)
  })
})
