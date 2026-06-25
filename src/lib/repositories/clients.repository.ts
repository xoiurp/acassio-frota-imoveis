import { CLIENTS_SEED } from '../data/mock/clients.seed'

export function listClients() {
  return CLIENTS_SEED
}

export function getClientById(id: string) {
  return CLIENTS_SEED.find((client) => client.id === id)
}
