export type AdminNavItem = {
  id:
    | 'dashboard'
    | 'properties'
    | 'developments'
    | 'products'
    | 'showcases'
    | 'clients'
    | 'opportunities'
  label: string
  href: string
  description: string
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/admin',
    description: 'Visão geral da operação imobiliária.',
  },
  {
    id: 'properties',
    label: 'Imóveis',
    href: '/admin/imoveis',
    description: 'Catálogo de imóveis prontos ou avulsos.',
  },
  {
    id: 'developments',
    label: 'Lançamentos',
    href: '/admin/lancamentos',
    description: 'Empreendimentos, plantas e unidades futuras.',
  },
  {
    id: 'products',
    label: 'Produtos',
    href: '/admin/produtos',
    description: 'Ofertas editoriais e comerciais do corretor.',
  },
  {
    id: 'showcases',
    label: 'Vitrines',
    href: '/admin/vitrines',
    description: 'Blocos do site público controlados pelo CRM.',
  },
  {
    id: 'clients',
    label: 'Clientes',
    href: '/admin/clientes',
    description: 'Base de contatos, compradores, vendedores e investidores.',
  },
  {
    id: 'opportunities',
    label: 'Oportunidades',
    href: '/admin/oportunidades',
    description: 'Funil comercial e negociações ativas.',
  },
]
