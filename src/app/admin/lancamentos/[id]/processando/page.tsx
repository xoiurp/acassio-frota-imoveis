'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'

/** Tela de progresso: escuta o doc no Firestore (steps que o worker escreve) e
 *  redireciona ao editor quando fica `ready`. */
export default function ProcessandoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [step, setStep] = useState('Recebendo o material…')
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    return onSnapshot(doc(db, 'developments', id), (snap) => {
      const d = snap.data()
      if (!d) return
      if (d.landingStatus === 'ready') {
        router.replace(`/admin/lancamentos/${id}/editor`)
        return
      }
      if (d.landingStatus === 'failed') {
        setFailed(d.landingError ?? 'Não conseguimos processar este arquivo.')
        return
      }
      if (d.landingStep) setStep(d.landingStep)
    })
  }, [id, router])

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      {failed ? (
        <>
          <p className="font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
            Ops.
          </p>
          <p className="mt-3 font-body text-sm text-[var(--color-smolka-text-muted)]">{failed}</p>
          <button
            onClick={() => router.replace('/admin/lancamentos/importar')}
            className="mt-6 rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-3 font-body text-sm font-medium text-white"
          >
            Tentar de novo
          </button>
        </>
      ) : (
        <>
          <div
            className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--color-smolka-border)] border-t-[var(--color-smolka-accent)]"
            aria-hidden
          />
          <p className="mt-6 font-display text-2xl font-light italic text-[var(--color-smolka-primary)]">
            Montando sua página
          </p>
          <p className="mt-2 font-body text-sm text-[var(--color-smolka-text-muted)]">{step}</p>
          <p className="mt-6 font-body text-xs text-[var(--color-smolka-text-light,#A8A89F)]">
            Isso leva de alguns segundos a um ou dois minutos. Pode aguardar aqui.
          </p>
        </>
      )}
    </div>
  )
}
