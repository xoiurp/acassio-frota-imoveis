'use client'

import Link from 'next/link'
import { signOut } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { ADMIN_NAV_ITEMS } from '@/domain/admin-navigation'
import { auth } from '@/lib/firebase'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  async function handleLogout() {
    await signOut(auth)
    router.replace('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[var(--color-smolka-secondary)] text-[var(--color-smolka-text)]">
      <aside className="fixed inset-y-0 left-0 hidden w-72 overflow-y-auto overscroll-contain border-r border-[var(--color-smolka-border)] bg-[var(--color-smolka-primary)] px-5 py-5 text-white [scrollbar-color:rgba(255,255,255,0.35)_transparent] [scrollbar-width:thin] lg:block">
        <Link href="/" className="block">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-white/40">Frota Imóveis</p>
          <h1 className="mt-1 font-display text-3xl font-light italic">CRM Admin</h1>
        </Link>
        <p className="mt-3 font-body text-sm leading-snug text-white/45">
          Gestão do catálogo e do funil comercial da Frota Imóveis, conectada ao Firebase.
        </p>

        <nav className="mt-5 space-y-0.5 pb-2">
          {ADMIN_NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="block rounded-[var(--radius-md)] px-3 py-2 transition-colors hover:bg-white/10"
            >
              <span className="font-body text-sm font-medium text-white/90">{item.label}</span>
              <span className="mt-0.5 block font-body text-xs leading-snug text-white/35">
                {item.description}
              </span>
            </Link>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-[var(--color-smolka-border)] bg-[var(--color-smolka-secondary)]/90 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.2em] text-[var(--color-smolka-accent)]">
                / Admin
              </p>
              <h2 className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
                CRM imobiliário Frota Imóveis
              </h2>
            </div>
            <div className="flex w-fit gap-2">
              <Link
                href="/"
                className="inline-flex w-fit rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-4 py-2 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent)]"
              >
                Ver site público
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex w-fit rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-4 py-2 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent)]"
              >
                Sair
              </button>
            </div>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {ADMIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="shrink-0 rounded-full border border-[var(--color-smolka-border)] px-3 py-1.5 font-body text-xs text-[var(--color-smolka-text-muted)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="px-5 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  )
}
