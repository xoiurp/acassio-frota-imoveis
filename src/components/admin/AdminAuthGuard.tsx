'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from '@/lib/firebase'

const LOGIN_PATH = '/admin/login'

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // Admin = custom claim `admin: true`, não "qualquer autenticado".
  // Ver docs/security-incident-2026-07-17-admin-signup.md.
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const { claims } = await u.getIdTokenResult()
        setIsAdmin(claims.admin === true)
      } else {
        setIsAdmin(false)
      }
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!loading && !(user && isAdmin) && pathname !== LOGIN_PATH) {
      router.replace(LOGIN_PATH)
    }
  }, [loading, user, isAdmin, pathname, router])

  if (pathname === LOGIN_PATH) return <>{children}</>

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-smolka-secondary)]">
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      </div>
    )
  }

  if (!(user && isAdmin)) return null

  return <>{children}</>
}
