import 'server-only'
import { createHash } from 'node:crypto'
import { FieldValue, type DocumentData, type QueryDocumentSnapshot } from 'firebase-admin/firestore'
import { adminDb } from '@/lib/firebase/admin'
import { leadOpportunityTitle, normalizeEmail, normalizePhone, normalizeSource } from '@/domain/crm'
import { stripId } from './firestore-mappers'
import { buildClientFromInput } from './clients.mappers'
import { buildOpportunityFromInput, CLOSED_STAGES } from './opportunities.mappers'
import type { CreateClientInput } from '../../types/client'
import type { Opportunity } from '../../types/opportunity'

export type LeadResult = { id: string; opportunityId: string; isNew: boolean; opportunityIsNew: boolean }

function stableId(prefix: string, value: string): string {
  return `${prefix}_${createHash('sha256').update(value).digest('hex').slice(0, 32)}`
}

async function findExistingClient(
  input: CreateClientInput,
  normalizedEmail?: string,
  normalizedPhone?: string,
): Promise<QueryDocumentSnapshot<DocumentData> | undefined> {
  const col = adminDb.collection('clients')
  const queries = [
    ...(normalizedEmail
      ? [
          col.where('normalizedEmail', '==', normalizedEmail).limit(1).get(),
          col.where('email', '==', normalizedEmail).limit(1).get(),
          ...(input.email && input.email !== normalizedEmail
            ? [col.where('email', '==', input.email).limit(1).get()]
            : []),
        ]
      : []),
    ...(normalizedPhone
      ? [
          col.where('normalizedPhone', '==', normalizedPhone).limit(1).get(),
          col.where('phone', '==', normalizedPhone).limit(1).get(),
          col.where('whatsapp', '==', normalizedPhone).limit(1).get(),
          ...(input.phone && input.phone !== normalizedPhone
            ? [col.where('phone', '==', input.phone).limit(1).get()]
            : []),
        ]
      : []),
  ]
  const snapshots = await Promise.all(queries)
  return snapshots.find((snap) => !snap.empty)?.docs[0]
}

/**
 * Grava lead público sem duplicar cliente por email/telefone normalizados e
 * garante uma oportunidade aberta para o mesmo cliente e origem.
 */
export async function createLeadAsClient(input: CreateClientInput): Promise<LeadResult> {
  const now = new Date().toISOString()
  const normalizedEmail = normalizeEmail(input.email)
  const normalizedPhone = normalizePhone(input.phone ?? input.whatsapp)
  const source = normalizeSource(input.source)
  const existing = await findExistingClient(input, normalizedEmail, normalizedPhone)
  const contactKey = normalizedEmail ?? normalizedPhone ?? input.name.trim().toLowerCase()
  const clientId = existing?.id ?? stableId('lead', contactKey)
  const clientRef = adminDb.collection('clients').doc(clientId)
  const existingData = existing?.data() ?? (await clientRef.get()).data()
  const isNew = !existingData

  if (isNew) {
    const client = buildClientFromInput(
      {
        ...input,
        email: normalizedEmail ?? input.email,
        source,
        normalizedEmail,
        normalizedPhone,
        leadSources: [source],
        leadNotes: input.notes ? [input.notes] : [],
        lastInteractionAt: now,
      },
      { id: clientId },
    )
    await clientRef.set(stripId(client), { merge: true })
  } else {
    const currentName = typeof existingData.name === 'string' ? existingData.name : ''
    const placeholderName = !currentName || currentName === existingData.email || currentName === existingData.phone
    await clientRef.set(
      {
        ...(placeholderName && input.name ? { name: input.name } : {}),
        ...(!existingData.email && normalizedEmail ? { email: normalizedEmail } : {}),
        ...(!existingData.phone && input.phone ? { phone: input.phone } : {}),
        normalizedEmail: normalizedEmail ?? existingData.normalizedEmail,
        normalizedPhone: normalizedPhone ?? existingData.normalizedPhone,
        updatedAt: now,
        lastInteractionAt: now,
        tags: FieldValue.arrayUnion('retorno'),
        leadSources: FieldValue.arrayUnion(source),
        ...(input.notes ? { leadNotes: FieldValue.arrayUnion(input.notes) } : {}),
      },
      { merge: true },
    )
  }

  const opportunitiesCol = adminDb.collection('opportunities')
  const clientOpportunities = await opportunitiesCol.where('clientId', '==', clientId).get()
  const equivalent = clientOpportunities.docs.find((doc) => {
    const opportunity = doc.data() as Omit<Opportunity, 'id'>
    return !CLOSED_STAGES.includes(opportunity.stage) && normalizeSource(opportunity.source) === source
  })

  if (equivalent) {
    await equivalent.ref.set(
      {
        updatedAt: now,
        lastInteractionAt: now,
        ...(input.notes ? { lastLeadNote: input.notes } : {}),
      },
      { merge: true },
    )
    return { id: clientId, opportunityId: equivalent.id, isNew, opportunityIsNew: false }
  }

  const deterministicRef = opportunitiesCol.doc(stableId('lead_opp', `${clientId}:${source}`))
  const deterministicSnap = await deterministicRef.get()
  const opportunityRef = deterministicSnap.exists ? opportunitiesCol.doc() : deterministicRef
  const opportunity = buildOpportunityFromInput(
    {
      clientId,
      title: leadOpportunityTitle(source, input.name),
      type: source.startsWith('lancamento:') ? 'development' : 'other',
      stage: 'new',
      interest: { categoryIds: [], regionIds: [], notes: input.notes },
      source,
      lastInteractionAt: now,
      lastLeadNote: input.notes,
      stageHistory: [{ to: 'new', at: now }],
    },
    { id: opportunityRef.id },
  )
  await opportunityRef.set(stripId(opportunity), { merge: true })

  return { id: clientId, opportunityId: opportunityRef.id, isNew, opportunityIsNew: true }
}
