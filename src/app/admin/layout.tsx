import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminAuthGuard } from '@/components/admin/AdminAuthGuard'

export const metadata: Metadata = {
  title: 'Admin CRM | Acássio Frota Imóveis',
  description: 'Painel CRM do Acássio Frota Imóveis.',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      <AdminShell>{children}</AdminShell>
    </AdminAuthGuard>
  )
}
