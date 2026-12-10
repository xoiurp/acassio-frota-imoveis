import 'server-only'
import type { CreateClientInput } from '@/types/client'

/**
 * Avisa o corretor por e-mail sobre um novo lead (via Resend). Degrada em
 * silêncio se `RESEND_API_KEY` não estiver configurada — o lead já foi gravado;
 * a notificação é best-effort e nunca deve derrubar a resposta ao visitante.
 */
export async function notifyNewLead(lead: CreateClientInput): Promise<void> {
  const key = process.env.RESEND_API_KEY
  const to = process.env.LEAD_NOTIFY_TO ?? 'acassiofrota@hotmail.com'
  const from = process.env.LEAD_NOTIFY_FROM ?? 'Frota Imóveis <onboarding@resend.dev>'
  if (!key) return // sem chave: no-op (código pronto para quando a chave existir)

  const linha = (label: string, value?: string) =>
    value ? `<p style="margin:4px 0"><strong>${label}:</strong> ${value}</p>` : ''
  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;color:#182A33">
      <h2 style="font-family:Georgia,serif;color:#182A33">Novo lead no site</h2>
      ${linha('Nome', lead.name)}
      ${linha('E-mail', lead.email)}
      ${linha('Telefone', lead.phone)}
      ${linha('Origem', lead.source)}
      ${linha('Observações', lead.notes)}
    </div>`

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject: `Novo lead: ${lead.name}`, html }),
    })
  } catch {
    // best-effort: falha de e-mail não afeta o registro do lead
  }
}
