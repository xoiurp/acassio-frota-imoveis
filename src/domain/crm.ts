import type { OpportunityStage } from '@/types/opportunity'

export const CRM_STAGES: { value: OpportunityStage; label: string }[] = [
  { value: 'new', label: 'Novo' },
  { value: 'welcome', label: 'Boas-vindas' },
  { value: 'in_service', label: 'Em atendimento' },
  { value: 'qualified', label: 'Qualificado' },
  { value: 'call_visit', label: 'Call ou visita' },
  { value: 'proposal', label: 'Proposta' },
  { value: 'negotiation', label: 'Negociação' },
  { value: 'signature', label: 'Assinatura' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'won', label: 'Ganho' },
  { value: 'lost', label: 'Perdido' },
]

/** Etapas antigas continuam legíveis e caem na coluna equivalente do funil novo. */
export function canonicalStage(stage: OpportunityStage): OpportunityStage {
  if (stage === 'contacted') return 'welcome'
  if (stage === 'visit_scheduled') return 'call_visit'
  return stage
}

export function stageLabel(stage: OpportunityStage): string {
  const canonical = canonicalStage(stage)
  return CRM_STAGES.find((item) => item.value === canonical)?.label ?? stage
}

export function normalizeEmail(value?: string): string | undefined {
  const normalized = value?.trim().toLowerCase()
  return normalized || undefined
}

/** Telefone BR comparável: só dígitos, sem código do país quando presente. */
export function normalizePhone(value?: string): string | undefined {
  let digits = value?.replace(/\D/g, '') ?? ''
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    digits = digits.slice(2)
  }
  return digits.length >= 10 ? digits : undefined
}

export function normalizeSource(value?: string): string {
  return (value?.trim().toLowerCase() || 'site').slice(0, 120)
}

export function leadOpportunityTitle(source: string, name: string): string {
  const normalized = normalizeSource(source)
  const [kind, slug] = normalized.split(':', 2)
  if (slug) {
    const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    return `${kind === 'lancamento' ? 'Interesse em lançamento' : 'Interesse em imóvel'}: ${label}`
  }
  const labels: Record<string, string> = {
    home: 'Lead da home',
    contato: 'Lead de contato',
    quiz: 'Lead do quiz',
    chatbot: 'Lead do chatbot',
    site: 'Lead do site',
  }
  return `${labels[normalized] ?? `Lead ${normalized}`} · ${name}`
}

export function isStalled(updatedAt: string, stage: OpportunityStage, now = Date.now()): boolean {
  if (canonicalStage(stage) === 'won' || canonicalStage(stage) === 'lost') return false
  const time = Date.parse(updatedAt)
  return Number.isFinite(time) && now - time > 24 * 60 * 60 * 1000
}
