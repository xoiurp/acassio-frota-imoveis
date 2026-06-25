import type { Client } from '../../../types/client'

const now = '2026-06-25T00:00:00.000Z'

export const CLIENTS_SEED: Client[] = [
  {
    id: 'client-marcos-ventura',
    name: 'Marcos Ventura',
    email: 'marcos.ventura@example.com',
    whatsapp: '+5548999000001',
    type: 'buyer',
    source: 'website',
    tags: ['alto-padrao', 'jurere', 'familia'],
    notes: 'Busca casa pronta em Jurerê Internacional.',
    assignedTo: 'admin-endrie',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'client-ricardo-fontana',
    name: 'Ricardo Fontana',
    email: 'ricardo.fontana@example.com',
    whatsapp: '+5548999000002',
    type: 'investor',
    source: 'referral',
    tags: ['investidor', 'balneario-camboriu'],
    notes: 'Interesse em lançamentos com valorização patrimonial.',
    assignedTo: 'admin-endrie',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'client-luciana-bastos',
    name: 'Luciana Bastos',
    email: 'luciana.bastos@example.com',
    whatsapp: '+5548999000003',
    type: 'seller',
    source: 'instagram',
    tags: ['proprietario', 'sambaqui'],
    notes: 'Pode cadastrar imóvel para venda assistida.',
    assignedTo: 'admin-endrie',
    createdAt: now,
    updatedAt: now,
  },
]
