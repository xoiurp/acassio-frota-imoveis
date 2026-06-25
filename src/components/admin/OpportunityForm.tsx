'use client'

import { useState } from 'react'
import {
  AdminCurrencyField,
  AdminNumberField,
  AdminSelect,
  AdminTextField,
  AdminTextarea,
  type AdminSelectOption,
} from '@/components/admin/form/AdminFormFields'
import { AdminFormActions } from '@/components/admin/form/AdminFormActions'
import { AdminFormSection } from '@/components/admin/form/AdminFormSection'
import {
  EMPTY_OPPORTUNITY_FORM,
  OPPORTUNITY_STAGE_OPTIONS,
  OPPORTUNITY_TYPE_OPTIONS,
  parseOpportunityForm,
  type OpportunityFormErrors,
  type OpportunityFormState,
} from '@/domain/opportunity-form'
import {
  createOpportunityMock,
  updateOpportunityMock,
} from '@/lib/repositories/opportunities.repository'
import type { MockPersistResult } from '@/lib/repositories/mock-persist'
import type { Opportunity } from '@/types/opportunity'

type OpportunityFormProps = {
  mode: 'create' | 'edit'
  opportunityId?: string
  initialState?: OpportunityFormState
  clientOptions: AdminSelectOption[]
}

export function OpportunityForm({
  mode,
  opportunityId,
  initialState,
  clientOptions,
}: OpportunityFormProps) {
  const [state, setState] = useState<OpportunityFormState>(
    initialState ?? EMPTY_OPPORTUNITY_FORM,
  )
  const [errors, setErrors] = useState<OpportunityFormErrors>({})
  const [result, setResult] = useState<MockPersistResult<Opportunity> | null>(null)

  function update<K extends keyof OpportunityFormState>(key: K, value: OpportunityFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parseOpportunityForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setResult(
      mode === 'edit' && opportunityId
        ? updateOpportunityMock(opportunityId, validation.payload)
        : createOpportunityMock(validation.payload),
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection title="Negócio" description="Cliente, tipo e etapa do funil.">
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
          id="clientId"
          label="Cliente"
          value={state.clientId}
          onChange={(value) => update('clientId', value)}
          options={clientOptions}
          required
          error={errors.clientId}
        />
        <AdminSelect
          id="type"
          label="Tipo"
          value={state.type}
          onChange={(value) => update('type', value as OpportunityFormState['type'])}
          options={OPPORTUNITY_TYPE_OPTIONS}
          required
        />
        <AdminSelect
          id="stage"
          label="Etapa"
          value={state.stage}
          onChange={(value) => update('stage', value as OpportunityFormState['stage'])}
          options={OPPORTUNITY_STAGE_OPTIONS}
          required
        />
      </AdminFormSection>

      <AdminFormSection title="Interesse" description="Perfil de busca do cliente.">
        <AdminTextField
          id="categoryIds"
          label="Categorias"
          value={state.categoryIds}
          onChange={(value) => update('categoryIds', value)}
          helper="Slugs separados por vírgula. Ex.: casa, cobertura."
        />
        <AdminTextField
          id="regionIds"
          label="Regiões"
          value={state.regionIds}
          onChange={(value) => update('regionIds', value)}
          helper="Slugs separados por vírgula. Ex.: jurere, balneario-camboriu."
        />
        <AdminCurrencyField
          id="minPrice"
          label="Preço mínimo"
          value={state.minPrice}
          onChange={(value) => update('minPrice', value)}
          error={errors.minPrice}
        />
        <AdminCurrencyField
          id="maxPrice"
          label="Preço máximo"
          value={state.maxPrice}
          onChange={(value) => update('maxPrice', value)}
          error={errors.maxPrice}
        />
        <AdminNumberField
          id="bedrooms"
          label="Dormitórios"
          value={state.bedrooms}
          onChange={(value) => update('bedrooms', value)}
        />
        <AdminTextarea
          id="interestNotes"
          label="Notas de interesse"
          value={state.interestNotes}
          onChange={(value) => update('interestNotes', value)}
          rows={2}
        />
      </AdminFormSection>

      <AdminFormSection title="Previsão" description="Estimativa, probabilidade e próxima ação.">
        <AdminCurrencyField
          id="valueEstimate"
          label="Valor estimado"
          value={state.valueEstimate}
          onChange={(value) => update('valueEstimate', value)}
        />
        <AdminNumberField
          id="probability"
          label="Probabilidade (%)"
          value={state.probability}
          onChange={(value) => update('probability', value)}
          error={errors.probability}
        />
        <AdminTextField
          id="assignedTo"
          label="Responsável"
          value={state.assignedTo}
          onChange={(value) => update('assignedTo', value)}
        />
        <AdminTextField
          id="nextActionAt"
          label="Próxima ação"
          value={state.nextActionAt}
          onChange={(value) => update('nextActionAt', value)}
          helper="Data/hora ISO. Ex.: 2026-06-28T14:00:00.000Z."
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
        cancelHref="/admin/oportunidades"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
