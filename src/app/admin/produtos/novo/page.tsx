import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ProductForm } from '@/components/admin/ProductForm'

export default function NewProductPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Ofertas / Produtos"
        title="Novo produto"
        description="Cadastre uma nova oferta editorial/comercial."
      />
      <ProductForm mode="create" />
    </>
  )
}
