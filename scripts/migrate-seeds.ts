import { adminDb } from '../src/lib/firebase/admin'
import { PROPERTIES_SEED } from '../src/lib/data/mock/properties.seed'
import { DEVELOPMENTS_SEED } from '../src/lib/data/mock/developments.seed'
import { PRODUCTS_SEED } from '../src/lib/data/mock/products.seed'
import { SHOWCASES_SEED } from '../src/lib/data/mock/showcases.seed'
import { CLIENTS_SEED } from '../src/lib/data/mock/clients.seed'
import { OPPORTUNITIES_SEED } from '../src/lib/data/mock/opportunities.seed'

async function seedCollection<T extends { id: string }>(name: string, rows: T[]) {
  for (const row of rows) {
    const { id, ...rest } = row
    await adminDb.collection(name).doc(id).set(rest) // idempotente
  }
  console.log(`✓ ${name}: ${rows.length}`)
}

async function main() {
  await seedCollection('properties', PROPERTIES_SEED)
  await seedCollection('developments', DEVELOPMENTS_SEED)
  await seedCollection('products', PRODUCTS_SEED)
  await seedCollection('showcases', SHOWCASES_SEED)
  await seedCollection('clients', CLIENTS_SEED)
  await seedCollection('opportunities', OPPORTUNITIES_SEED)
  console.log('Migração concluída.')
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
