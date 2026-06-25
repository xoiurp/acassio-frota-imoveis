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
  EMPTY_SHOWCASE_FORM,
  SHOWCASE_ITEM_TYPE_OPTIONS,
  SHOWCASE_MODE_OPTIONS,
  SHOWCASE_PLACEMENT_OPTIONS,
  SHOWCASE_STATUS_OPTIONS,
  parseShowcaseForm,
  type ShowcaseFormErrors,
  type ShowcaseFormState,
} from '@/domain/showcase-form'
import { createShowcaseMock, updateShowcaseMock } from '@/lib/repositories/showcases.repository'
import type { MockPersistResult } from '@/lib/repositories/mock-persist'
import type { Showcase } from '@/types/showcase'

type ShowcaseFormProps = {
  mode: 'create' | 'edit'
  showcaseId?: string
  initialState?: ShowcaseFormState
}

export function ShowcaseForm({ mode, showcaseId, initialState }: ShowcaseFormProps) {
  const [state, setState] = useState<ShowcaseFormState>(initialState ?? EMPTY_SHOWCASE_FORM)
  const [errors, setErrors] = useState<ShowcaseFormErrors>({})
  const [result, setResult] = useState<MockPersistResult<Showcase> | null>(null)

  function update<K extends keyof ShowcaseFormState>(key: K, value: ShowcaseFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parseShowcaseForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setResult(
      mode === 'edit' && showcaseId
        ? updateShowcaseMock(showcaseId, validation.payload)
        : createShowcaseMock(validation.payload),
    )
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

      {result ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-smolka-accent)] bg-[var(--color-smolka-accent)]/10 p-5">
          <p className="font-body text-sm font-medium text-[var(--color-smolka-primary)]">
            {mode === 'edit' ? 'Edição validada' : 'Cadastro validado'} — persistência pendente
          </p>
          <p className="mt-1 font-body text-sm text-[var(--color-smolka-text-muted)]">
            Dados validados e registro montado, sem gravação real. Salvar e o editor de filtros
            dinâmicos serão ativados com o Firebase no Plano 4.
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
        cancelHref="/admin/vitrines"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
