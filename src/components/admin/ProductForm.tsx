'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AdminNumberField,
  AdminSelect,
  AdminTextField,
  AdminTextarea,
} from '@/components/admin/form/AdminFormFields'
import { AdminFormActions } from '@/components/admin/form/AdminFormActions'
import { AdminFormSection } from '@/components/admin/form/AdminFormSection'
import {
  EMPTY_PRODUCT_FORM,
  PRODUCT_STATUS_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  parseProductForm,
  type ProductFormErrors,
  type ProductFormState,
} from '@/domain/product-form'
import { createProduct, updateProduct } from '@/lib/repositories/products.admin'

type ProductFormProps = {
  mode: 'create' | 'edit'
  productId?: string
  initialState?: ProductFormState
}

export function ProductForm({ mode, productId, initialState }: ProductFormProps) {
  const [state, setState] = useState<ProductFormState>(initialState ?? EMPTY_PRODUCT_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    const validation = parseProductForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && productId) {
        await updateProduct(productId, validation.payload)
      } else {
        await createProduct(validation.payload)
      }
      router.push('/admin/produtos')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection title="Oferta" description="Título, tipo e descrição do produto.">
        <AdminTextField
          id="title"
          label="Título"
          value={state.title}
          onChange={(value) => update('title', value)}
          required
          error={errors.title}
          fullWidth
        />
        <AdminSelect
          id="type"
          label="Tipo"
          value={state.type}
          onChange={(value) => update('type', value as ProductFormState['type'])}
          options={PRODUCT_TYPE_OPTIONS}
          required
        />
        <AdminSelect
          id="status"
          label="Status"
          value={state.status}
          onChange={(value) => update('status', value as ProductFormState['status'])}
          options={PRODUCT_STATUS_OPTIONS}
          required
        />
        <AdminTextarea
          id="description"
          label="Descrição"
          value={state.description}
          onChange={(value) => update('description', value)}
          required
          error={errors.description}
        />
      </AdminFormSection>

      <AdminFormSection title="Apresentação" description="Ordem na vitrine e chamada para ação.">
        <AdminNumberField
          id="order"
          label="Ordem"
          value={state.order}
          onChange={(value) => update('order', value)}
          helper="Menor número aparece primeiro."
        />
        <AdminTextField
          id="ctaLabel"
          label="Rótulo do CTA"
          value={state.ctaLabel}
          onChange={(value) => update('ctaLabel', value)}
          error={errors.ctaLabel}
          placeholder="Solicitar curadoria"
        />
        <AdminTextField
          id="ctaUrl"
          label="Link do CTA"
          value={state.ctaUrl}
          onChange={(value) => update('ctaUrl', value)}
          error={errors.ctaUrl}
          placeholder="/contato"
        />
      </AdminFormSection>

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar produto'}
        cancelHref="/admin/produtos"
        isSubmitting={submitting}
      />
    </form>
  )
}
