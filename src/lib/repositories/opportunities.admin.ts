import { deleteDoc, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { CLOSED_STAGES, buildOpportunityFromInput } from './opportunities.mappers'
import type {
  CreateOpportunityInput,
  Opportunity,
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
  const opportunity = buildOpportunityFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(opportunity))
  return opportunity
}

export async function updateOpportunity(
  id: string,
  input: UpdateOpportunityInput,
): Promise<Opportunity> {
  const existing = await getOpportunityById(id)
  const opportunity = buildOpportunityFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(opportunity))
  return opportunity
}

/** Exclui um documento de `opportunities` (Admin: rules permitem delete). */
export async function deleteOpportunity(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
