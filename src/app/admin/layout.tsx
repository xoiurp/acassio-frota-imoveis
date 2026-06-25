import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/AdminShell'

export const metadata: Metadata = {
  title: 'Admin CRM Preview | Smolka Imóveis',
  description: 'Prévia read-only da fundação CRM-first da Smolka Imóveis.',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>
}
