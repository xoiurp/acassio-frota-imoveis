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
  EMPTY_SHOWCASE_FORM,
  SHOWCASE_ITEM_TYPE_OPTIONS,
  SHOWCASE_MODE_OPTIONS,
  SHOWCASE_PLACEMENT_OPTIONS,
  SHOWCASE_STATUS_OPTIONS,
  parseShowcaseForm,
  type ShowcaseFormErrors,
  type ShowcaseFormState,
} from '@/domain/showcase-form'
import { createShowcase, updateShowcase } from '@/lib/repositories/showcases.admin'

type ShowcaseFormProps = {
  mode: 'create' | 'edit'
  showcaseId?: string
  initialState?: ShowcaseFormState
}

export function ShowcaseForm({ mode, showcaseId, initialState }: ShowcaseFormProps) {
  const [state, setState] = useState<ShowcaseFormState>(initialState ?? EMPTY_SHOWCASE_FORM)
  const [errors, setErrors] = useState<ShowcaseFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof ShowcaseFormState>(key: K, value: ShowcaseFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const validation = parseShowcaseForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && showcaseId) {
        await updateShowcase(showcaseId, validation.payload)
      } else {
        await createShowcase(validation.payload)
      }
      router.push('/admin/vitrines')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const isManual = state.type === 'manual'

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection title="Vitrine" description="Título, modo e descrição.">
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
          label="Modo"
          value={state.type}
          onChange={(value) => update('type', value as ShowcaseFormState['type'])}
          options={SHOWCASE_MODE_OPTIONS}
          required
        />
        <AdminSelect
          id="status"
          label="Status"
          value={state.status}
          onChange={(value) => update('status', value as ShowcaseFormState['status'])}
          options={SHOWCASE_STATUS_OPTIONS}
          required
        />
        <AdminTextarea
          id="description"
          label="Descrição"
          value={state.description}
          onChange={(value) => update('description', value)}
          rows={2}
        />
      </AdminFormSection>

      <AdminFormSection title="Posicionamento" description="Onde e o que a vitrine exibe.">
        <AdminSelect
          id="placement"
          label="Posição"
          value={state.placement}
          onChange={(value) => update('placement', value as ShowcaseFormState['placement'])}
          options={SHOWCASE_PLACEMENT_OPTIONS}
          required
        />
        <AdminSelect
          id="itemType"
          label="Tipo de item"
          value={state.itemType}
          onChange={(value) => update('itemType', value as ShowcaseFormState['itemType'])}
          options={SHOWCASE_ITEM_TYPE_OPTIONS}
          required
        />
        <AdminNumberField
          id="order"
          label="Ordem"
          value={state.order}
          onChange={(value) => update('order', value)}
          helper="Menor número aparece primeiro."
        />
        <AdminTextField
          id="itemIds"
          label="Itens (manual)"
          value={state.itemIds}
          onChange={(value) => update('itemIds', value)}
          fullWidth
          error={errors.itemIds}
          helper={
            isManual
              ? 'IDs/slugs separados por vírgula. Ex.: 1, 2, 3.'
              : 'Vitrine dinâmica usa filtros (editor dedicado no Plano 4); itens manuais são ignorados.'
          }
        />
      </AdminFormSection>

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar vitrine'}
        cancelHref="/admin/vitrines"
        isSubmitting={submitting}
      />
    </form>
  )
}
