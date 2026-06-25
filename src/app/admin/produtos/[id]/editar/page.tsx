import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ProductForm } from '@/components/admin/ProductForm'
import { getProductById, listCrmProducts } from '@/lib/repositories/products.repository'
import { productToFormState } from '@/domain/product-form'

export function generateStaticParams() {
  return listCrmProducts().map((product) => ({ id: product.id }))
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = getProductById(id)

  if (!product) {
    notFound()
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Ofertas / Produtos"
        title={`Editar: ${product.title}`}
        description="Edite os dados do produto. As alterações são validadas no client, mas ainda não são gravadas — a persistência entra com o Firebase no Plano 4."
      />
      <ProductForm mode="edit" productId={product.id} initialState={productToFormState(product)} />
    </>
  )
}
