'use client'

import { useState } from 'react'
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
import { createProductMock, updateProductMock } from '@/lib/repositories/products.repository'
import type { MockPersistResult } from '@/lib/repositories/mock-persist'
import type { Product } from '@/types/product'

type ProductFormProps = {
  mode: 'create' | 'edit'
  productId?: string
  initialState?: ProductFormState
}

export function ProductForm({ mode, productId, initialState }: ProductFormProps) {
  const [state, setState] = useState<ProductFormState>(initialState ?? EMPTY_PRODUCT_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [result, setResult] = useState<MockPersistResult<Product> | null>(null)

  function update<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parseProductForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setResult(
      mode === 'edit' && productId
        ? updateProductMock(productId, validation.payload)
        : createProductMock(validation.payload),
    )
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

      {result ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-smolka-accent)] bg-[var(--color-smolka-accent)]/10 p-5">
          <p className="font-body text-sm font-medium text-[var(--color-smolka-primary)]">
            {mode === 'edit' ? 'Edição validada' : 'Cadastro validado'} — persistência pendente
          </p>
          <p className="mt-1 font-body text-sm text-[var(--color-smolka-text-muted)]">
            Dados validados e registro montado, sem gravação real. Salvar será ativado com o
            Firebase no Plano 4.
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer font-body text-xs uppercase tracking-[0.1em] text-[var(--color-smolka-accent)]">
              Ver objeto que seria gravado
            </summary>
            <pre className="mt-2 max-h-72 overflow-auto rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] p-3 font-mono text-[11px] leading-relaxed text-white/80">
              {JSON.stringify(result.record, null, 2)}
            </pre>
          </details>
        </div>
      ) : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Validar edição' : 'Validar cadastro'}
        cancelHref="/admin/produtos"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
