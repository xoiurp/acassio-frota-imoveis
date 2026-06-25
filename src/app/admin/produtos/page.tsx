import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listProducts } from '@/lib/repositories/products.repository'
import type { Product } from '@/types/product'

export default function AdminProductsPage() {
  const products = listProducts()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Ofertas"
        title="Produtos"
        description="Produtos são ofertas editoriais/comerciais do corretor, como curadoria, off-market e consultoria de investimento."
      />
      <AdminDataTable<Product>
        rows={products}
        getRowKey={(product) => product.id}
        columns={[
          { header: 'Produto', render: (product) => product.title },
          { header: 'Slug', render: (product) => product.slug },
          { header: 'Tipo', render: (product) => product.type },
          { header: 'CTA', render: (product) => product.ctaLabel ?? '-' },
          { header: 'Status', render: (product) => product.status },
        ]}
      />
    </>
  )
}
