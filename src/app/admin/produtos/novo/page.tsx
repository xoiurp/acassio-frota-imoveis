import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ProductForm } from '@/components/admin/ProductForm'

export default function NewProductPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Ofertas / Produtos"
        title="Novo produto"
        description="Cadastre uma nova oferta editorial/comercial. O formulário valida os dados no client e monta o registro, sem gravar — a persistência entra com o Firebase no Plano 4."
      />
      <ProductForm mode="create" />
    </>
  )
}
