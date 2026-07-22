import { deleteDoc, collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildDevelopmentFromInput } from './developments.mappers'
import type { ImageAsset } from '../../types/common'
import type {
  CreateDevelopmentInput,
  Development,
  UpdateDevelopmentInput,
} from '../../types/development'

const COLLECTION = 'developments'

export async function listCrmDevelopments(): Promise<Development[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => withId(d.id, d.data() as Omit<Development, 'id'>))
}

export async function getDevelopmentById(id: string): Promise<Development | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<Development, 'id'>) : undefined
}

export async function createDevelopment(input: CreateDevelopmentInput): Promise<Development> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const development = buildDevelopmentFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(development))
  return development
}

export async function updateDevelopment(
  id: string,
  input: UpdateDevelopmentInput,
): Promise<Development> {
  const existing = await getDevelopmentById(id)
  const development = buildDevelopmentFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(development))
  return development
}

export async function setDevelopmentImages(id: string, images: ImageAsset[]): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { images, updatedAt: new Date().toISOString() })
}

/** Exclui um documento de `developments` (Admin: rules permitem delete). */
export async function deleteDevelopment(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
