import { arrayUnion, deleteDoc, deleteField, collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { CLOSED_STAGES, buildOpportunityFromInput } from './opportunities.mappers'
import type {
  CreateOpportunityInput,
  Opportunity,
  OpportunityStage,
  UpdateOpportunityInput,
} from '../../types/opportunity'

const COLLECTION = 'opportunities'

export async function listOpportunities(
  options: { onlyOpen?: boolean } = {},
): Promise<Opportunity[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  const opportunities = snap.docs.map((d) =>
    withId(d.id, d.data() as Omit<Opportunity, 'id'>),
  )

  if (options.onlyOpen) {
    return opportunities.filter((opportunity) => !CLOSED_STAGES.includes(opportunity.stage))
  }

  return opportunities
}

export async function getOpportunityById(id: string): Promise<Opportunity | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<Opportunity, 'id'>) : undefined
}

export async function createOpportunity(input: CreateOpportunityInput): Promise<Opportunity> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const now = new Date().toISOString()
  const opportunity = buildOpportunityFromInput(
    { ...input, stageHistory: input.stageHistory ?? [{ to: input.stage, at: now }] },
    { id: ref.id },
  )
  await setDoc(ref, stripId(opportunity))
  return opportunity
}

export async function updateOpportunity(
  id: string,
  input: UpdateOpportunityInput,
): Promise<Opportunity> {
  const existing = await getOpportunityById(id)
  const now = new Date().toISOString()
  const stageHistory =
    existing && existing.stage !== input.stage
      ? [...(existing.stageHistory ?? []), { from: existing.stage, to: input.stage, at: now, ...(input.lostReason ? { reason: input.lostReason } : {}) }]
      : existing?.stageHistory
  const opportunity = buildOpportunityFromInput({ ...input, stageHistory }, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(opportunity))
  return opportunity
}

/** Exclui um documento de `opportunities` (Admin: rules permitem delete). */
export async function deleteOpportunity(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}


export async function moveOpportunityStage(
  id: string,
  stage: OpportunityStage,
  lostReason?: string,
): Promise<void> {
  const existing = await getOpportunityById(id)
  if (!existing) throw new Error('Oportunidade não encontrada.')
  if (stage === 'lost' && !lostReason?.trim()) throw new Error('Informe o motivo da perda.')
  if (existing.stage === stage && stage !== 'lost') return
  const now = new Date().toISOString()
  await updateDoc(doc(db, COLLECTION, id), {
    stage,
    updatedAt: now,
    lastInteractionAt: now,
    lostReason: stage === 'lost' ? lostReason!.trim() : deleteField(),
    stageHistory: arrayUnion({
      from: existing.stage,
      to: stage,
      at: now,
      ...(stage === 'lost' ? { reason: lostReason!.trim() } : {}),
    }),
  })
}
