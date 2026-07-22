import { deleteDoc, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildShowcaseFromInput } from './showcases.mappers'
import type {
  CreateShowcaseInput,
  Showcase,
  UpdateShowcaseInput,
} from '../../types/showcase'

const COLLECTION = 'showcases'

/** Todas as vitrines do CRM (qualquer status), para o painel admin. */
export async function listCrmShowcases(): Promise<Showcase[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<Showcase, 'id'>))
    .sort((a, b) => a.order - b.order)
}

export async function getShowcaseById(id: string): Promise<Showcase | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<Showcase, 'id'>) : undefined
}

export async function createShowcase(input: CreateShowcaseInput): Promise<Showcase> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const showcase = buildShowcaseFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(showcase))
  return showcase
}

export async function updateShowcase(
  id: string,
  input: UpdateShowcaseInput,
): Promise<Showcase> {
  const existing = await getShowcaseById(id)
  const showcase = buildShowcaseFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(showcase))
  return showcase
}

/** Exclui um documento de `showcases` (Admin: rules permitem delete). */
export async function deleteShowcase(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
