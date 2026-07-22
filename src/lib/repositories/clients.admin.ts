import { deleteDoc, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildClientFromInput } from './clients.mappers'
import type {
  Client,
  CreateClientInput,
  UpdateClientInput,
} from '../../types/client'

const COLLECTION = 'clients'

export async function listClients(): Promise<Client[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => withId(d.id, d.data() as Omit<Client, 'id'>))
}

export async function getClientById(id: string): Promise<Client | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<Client, 'id'>) : undefined
}

export async function createClient(input: CreateClientInput): Promise<Client> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const client = buildClientFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(client))
  return client
}

export async function updateClient(
  id: string,
  input: UpdateClientInput,
): Promise<Client> {
  const existing = await getClientById(id)
  const client = buildClientFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(client))
  return client
}

/** Exclui um documento de `clients` (Admin: rules permitem delete). */
export async function deleteClient(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
