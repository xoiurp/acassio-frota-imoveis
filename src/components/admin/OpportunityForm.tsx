'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  createOpportunity,
  updateOpportunity,
} from '@/lib/repositories/opportunities.admin'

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
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof OpportunityFormState>(key: K, value: OpportunityFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const validation = parseOpportunityForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && opportunityId) {
        await updateOpportunity(opportunityId, validation.payload)
      } else {
        await createOpportunity(validation.payload)
      }
      router.push('/admin/oportunidades')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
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
        <AdminTextField
          id="source"
          label="Origem"
          value={state.source}
          onChange={(value) => update('source', value)}
          helper="Ex.: contato, lancamento:bleu-living-jp."
        />
        <AdminSelect
          id="temperature"
          label="Temperatura"
          value={state.temperature}
          onChange={(value) => update('temperature', value as OpportunityFormState['temperature'])}
          options={[
            { value: '', label: 'Não definida' },
            { value: 'frio', label: 'Frio' },
            { value: 'morno', label: 'Morno' },
            { value: 'quente', label: 'Quente' },
          ]}
        />
        <AdminSelect
          id="stage"
          label="Etapa"
          value={state.stage}
          onChange={(value) => update('stage', value as OpportunityFormState['stage'])}
          options={OPPORTUNITY_STAGE_OPTIONS}
          required
        />
        {state.stage === 'lost' ? (
          <AdminTextarea
            id="lostReason"
            label="Motivo da perda"
            value={state.lostReason}
            onChange={(value) => update('lostReason', value)}
            required
            error={errors.lostReason}
            rows={2}
          />
        ) : null}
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

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar oportunidade'}
        cancelHref="/admin/oportunidades"
        isSubmitting={submitting}
      />
    </form>
  )
}
