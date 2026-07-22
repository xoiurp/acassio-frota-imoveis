'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listCrmProducts, deleteProduct } from '@/lib/repositories/products.admin'
import { PRODUCT_STATUS_OPTIONS, PRODUCT_TYPE_OPTIONS } from '@/domain/product-form'
import type { Product } from '@/types/product'

function typeLabel(type: Product['type']): string {
  return PRODUCT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type
}

function statusLabel(status: Product['status']): string {
  return PRODUCT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listCrmProducts().then(setProducts).catch(() => setError(true))
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Ofertas"
          title="Produtos"
          description="Ofertas editoriais/comerciais do corretor: curadoria, off-market e consultoria."
        />
        <Link
          href="/admin/produtos/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo produto
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar produtos.</p>
      ) : products === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : products.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhum produto cadastrado.</p>
      ) : (
        <AdminDataTable<Product>
          rows={products}
          getRowKey={(product) => product.id}
          columns={[
            { header: 'Produto', render: (product) => product.title },
            { header: 'Slug', render: (product) => product.slug },
            { header: 'Tipo', render: (product) => typeLabel(product.type) },
            { header: 'CTA', render: (product) => product.ctaLabel ?? '-' },
            { header: 'Status', render: (product) => statusLabel(product.status) },
            {
              header: 'Ações',
              render: (product) => (
                <div className="flex items-center gap-4">
                  <Link
                    href={`/admin/produtos/${product.id}/editar`}
                    className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminDeleteButton
                    onConfirm={() => deleteProduct(product.id)}
                    onDone={() => setProducts((prev) => prev?.filter((x) => x.id !== product.id) ?? null)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  )
}
