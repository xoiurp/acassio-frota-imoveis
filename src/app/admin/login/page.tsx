'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { AdminTextField } from '@/components/admin/form/AdminFormFields'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.replace('/admin')
    } catch {
      setError('E-mail ou senha inválidos.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-16">
      <h1 className="font-display text-3xl font-light italic text-[var(--color-smolka-primary)]">
        Entrar no CRM
      </h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <AdminTextField id="email" label="E-mail" value={email} onChange={setEmail} required fullWidth />
        <AdminTextField
          id="password"
          label="Senha"
          type="password"
          value={password}
          onChange={setPassword}
          required
          fullWidth
        />
        {error ? <p className="font-body text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-3 font-body text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
