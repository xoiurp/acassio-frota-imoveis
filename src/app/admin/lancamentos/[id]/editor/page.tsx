'use client'

import { use, useEffect, useRef, useState } from 'react'
import { Puck, type Config, type Data } from '@measured/puck'
import '@measured/puck/puck.css'
import { doc, getDoc } from 'firebase/firestore'
import { db, auth } from '@/lib/firebase'
import { makeLancamentoConfig } from '@/lib/lancamento/puck-config'

/**
 * Editor visual do lançamento (Puck). Carrega `pageData` + galeria via client
 * SDK (rules exigem admin). Autosave debounced e publish vão por rota server
 * (o cliente nunca escreve em `lancamentos`).
 */
export default function LancamentoEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [config, setConfig] = useState<Config>(() => makeLancamentoConfig() as Config)
  const [data, setData] = useState<Data | null>(null)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    getDoc(doc(db, 'lancamentos', id)).then((snap) => {
      const d = snap.data()
      const gallery = ((d?.galleryAssets as { url: string; page: number }[]) ?? []).map((a) => ({
        url: a.url,
        page: a.page,
      }))
      setConfig(makeLancamentoConfig(gallery) as Config)
      setData((d?.pageData as Data) ?? { content: [], root: {} })
    })
  }, [id])

  async function authedPost(path: string, payload: unknown): Promise<Response> {
    const token = await auth.currentUser?.getIdToken()
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
      body: JSON.stringify(payload),
    })
  }

  function handleChange(next: Data) {
    setData(next)
    setStatus('saving')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      await authedPost(`/api/admin/lancamentos/${id}/autosave`, { pageData: next })
      setStatus('saved')
    }, 800)
  }

  async function handlePublish(next: Data) {
    const res = await authedPost(`/api/admin/lancamentos/${id}/publish`, { pageData: next })
    const j = (await res.json().catch(() => ({}))) as { ok?: boolean; slug?: string; error?: string }
    if (j.ok && j.slug) {
      window.alert(`Publicado! Link: ${location.origin}/lancamento/${j.slug}`)
    } else {
      window.alert(`Não consegui publicar${j.error ? `: ${j.error}` : ''}.`)
    }
  }

  if (!data) {
    return <div style={{ padding: 40, fontFamily: 'var(--font-dm-sans), sans-serif' }}>Carregando editor…</div>
  }

  return (
    <div style={{ height: '100vh' }}>
      <Puck
        config={config}
        data={data}
        permissions={{ drag: false, duplicate: false, delete: false, insert: false }}
        onChange={handleChange}
        onPublish={handlePublish}
        headerTitle={status === 'saving' ? 'Salvando…' : status === 'saved' ? 'Salvo' : 'Editor de lançamento'}
        iframe={{ enabled: false }}
      />
    </div>
  )
}
