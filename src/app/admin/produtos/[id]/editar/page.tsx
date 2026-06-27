'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ProductForm } from '@/components/admin/ProductForm'
import { getProductById } from '@/lib/repositories/products.admin'
import { productToFormState } from '@/domain/product-form'
import type { Product } from '@/types/product'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [product, setProduct] = useState<Product | null | undefined>(null)

  useEffect(() => {
    getProductById(id).then((p) => setProduct(p ?? undefined))
  }, [id])

  if (product === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (product === undefined) notFound()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Ofertas / Produtos"
        title={`Editar: ${product.title}`}
        description="Edite os dados do produto."
      />
      <ProductForm mode="edit" productId={product.id} initialState={productToFormState(product)} />
    </>
  )
}
