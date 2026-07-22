import { deleteDoc, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildProductFromInput } from './products.mappers'
import type {
  CreateProductInput,
  Product,
  UpdateProductInput,
} from '../../types/product'

const COLLECTION = 'products'

export async function listCrmProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<Product, 'id'>))
    .sort((a, b) => a.order - b.order)
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<Product, 'id'>) : undefined
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const product = buildProductFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(product))
  return product
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput,
): Promise<Product> {
  const existing = await getProductById(id)
  const product = buildProductFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(product))
  return product
}

/** Exclui um documento de `products` (Admin: rules permitem delete). */
export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
