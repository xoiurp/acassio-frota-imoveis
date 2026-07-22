import { deleteDoc, collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildCrmPropertyFromInput } from './properties.mappers'
import type { ImageAsset } from '../../types/common'
import type {
  CreatePropertyInput,
  CrmProperty,
  UpdatePropertyInput,
} from '../../types/property'

const COLLECTION = 'properties'

export async function listCrmProperties(): Promise<CrmProperty[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
}

export async function getCrmPropertyById(id: string): Promise<CrmProperty | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<CrmProperty, 'id'>) : undefined
}

export async function createProperty(input: CreatePropertyInput): Promise<CrmProperty> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const property = buildCrmPropertyFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(property))
  return property
}

export async function updateProperty(
  id: string,
  input: UpdatePropertyInput,
): Promise<CrmProperty> {
  const existing = await getCrmPropertyById(id)
  const property = buildCrmPropertyFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(property))
  return property
}

export async function setPropertyImages(id: string, images: ImageAsset[]): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { images, updatedAt: new Date().toISOString() })
}

/** Exclui um documento de `properties` (Admin: rules permitem delete). */
export async function deleteProperty(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
