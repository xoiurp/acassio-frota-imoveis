import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// notify-lead.ts é server-only; no vitest o pacote `server-only` barra a
// importação — o mock só desliga essa guarda, sem tocar na lógica testada.
vi.mock('server-only', () => ({}))

import { notifyNewLead } from './notify-lead'
import type { CreateClientInput } from '@/types/client'

const lead: CreateClientInput = {
  name: 'Ana',
  type: 'other',
  email: 'ana@x.com',
  phone: '48999998888',
  tags: ['lead-site', 'novo'],
  source: 'contato',
}

describe('notifyNewLead', () => {
  const fetchMock = vi.fn()
  const OLD_KEY = process.env.RESEND_API_KEY
  const OLD_TO = process.env.LEAD_NOTIFY_TO

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (OLD_KEY === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = OLD_KEY
    if (OLD_TO === undefined) delete process.env.LEAD_NOTIFY_TO
    else process.env.LEAD_NOTIFY_TO = OLD_TO
  })

  it('não faz nada sem RESEND_API_KEY (lead já gravado; aviso é best-effort)', async () => {
    delete process.env.RESEND_API_KEY
    await notifyNewLead(lead)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('envia o alerta para acassiofrota@hotmail.com por padrão', async () => {
    process.env.RESEND_API_KEY = 're_test'
    delete process.env.LEAD_NOTIFY_TO
    await notifyNewLead(lead)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.method).toBe('POST')
    const body = JSON.parse(init.body as string) as { to: string; subject: string }
    expect(body.to).toBe('acassiofrota@hotmail.com')
    expect(body.subject).toContain('Ana')
  })

  it('respeita LEAD_NOTIFY_TO quando configurado', async () => {
    process.env.RESEND_API_KEY = 're_test'
    process.env.LEAD_NOTIFY_TO = 'outro@x.com'
    await notifyNewLead(lead)
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const body = JSON.parse(init.body as string) as { to: string }
    expect(body.to).toBe('outro@x.com')
  })

  it('falha de rede no e-mail não derruba a chamada', async () => {
    process.env.RESEND_API_KEY = 're_test'
    fetchMock.mockRejectedValue(new Error('rede'))
    await expect(notifyNewLead(lead)).resolves.toBeUndefined()
  })
})
