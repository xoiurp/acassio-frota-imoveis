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
  DEVELOPMENT_STATUS_OPTIONS,
  EMPTY_DEVELOPMENT_FORM,
  parseDevelopmentForm,
  type DevelopmentFormErrors,
  type DevelopmentFormState,
} from '@/domain/development-form'
import {
  createDevelopment,
  updateDevelopment,
} from '@/lib/repositories/developments.admin'

type DevelopmentFormProps = {
  mode: 'create' | 'edit'
  developmentId?: string
  initialState?: DevelopmentFormState
  regionOptions: AdminSelectOption[]
}

export function DevelopmentForm({
  mode,
  developmentId,
  initialState,
  regionOptions,
}: DevelopmentFormProps) {
  const [state, setState] = useState<DevelopmentFormState>(
    initialState ?? EMPTY_DEVELOPMENT_FORM,
  )
  const [errors, setErrors] = useState<DevelopmentFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof DevelopmentFormState>(key: K, value: DevelopmentFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    const validation = parseDevelopmentForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && developmentId) {
        await updateDevelopment(developmentId, validation.payload)
      } else {
        await createDevelopment(validation.payload)
      }
      router.push('/admin/lancamentos')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection title="Identificação" description="Dados principais do empreendimento.">
        <AdminTextField
          id="title"
          label="Título"
          value={state.title}
          onChange={(value) => update('title', value)}
          required
          error={errors.title}
          fullWidth
        />
        <AdminTextField
          id="code"
          label="Código"
          value={state.code}
          onChange={(value) => update('code', value)}
          required
          error={errors.code}
          placeholder="LAN-1001"
        />
        <AdminTextField
          id="developerName"
          label="Incorporadora"
          value={state.developerName}
          onChange={(value) => update('developerName', value)}
          error={errors.developerName}
        />
        <AdminSelect
          id="status"
          label="Status"
          value={state.status}
          onChange={(value) => update('status', value as DevelopmentFormState['status'])}
          options={DEVELOPMENT_STATUS_OPTIONS}
          required
        />
        <AdminTextField
          id="deliveryDate"
          label="Entrega prevista"
          value={state.deliveryDate}
          onChange={(value) => update('deliveryDate', value)}
          helper="Formato AAAA-MM-DD."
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

      <AdminFormSection title="Localização" description="Região, cidade e bairro.">
        <AdminSelect
          id="regionId"
          label="Região"
          value={state.regionId}
          onChange={(value) => update('regionId', value)}
          options={regionOptions}
          required
          error={errors.regionId}
        />
        <AdminTextField
          id="city"
          label="Cidade"
          value={state.city}
          onChange={(value) => update('city', value)}
          required
          error={errors.city}
        />
        <AdminTextField
          id="neighborhood"
          label="Bairro"
          value={state.neighborhood}
          onChange={(value) => update('neighborhood', value)}
          required
          error={errors.neighborhood}
        />
      </AdminFormSection>

      <AdminFormSection title="Unidades e valores" description="Faixas de área, dormitórios e preço.">
        <AdminCurrencyField
          id="priceFrom"
          label="A partir de"
          value={state.priceFrom}
          onChange={(value) => update('priceFrom', value)}
          error={errors.priceFrom}
        />
        <AdminNumberField
          id="unitsAvailable"
          label="Unidades disponíveis"
          value={state.unitsAvailable}
          onChange={(value) => update('unitsAvailable', value)}
          error={errors.unitsAvailable}
        />
        <AdminNumberField
          id="areaFrom"
          label="Área mínima (m²)"
          value={state.areaFrom}
          onChange={(value) => update('areaFrom', value)}
          error={errors.areaFrom}
        />
        <AdminNumberField
          id="areaTo"
          label="Área máxima (m²)"
          value={state.areaTo}
          onChange={(value) => update('areaTo', value)}
          error={errors.areaTo}
        />
        <AdminNumberField
          id="bedroomsFrom"
          label="Dormitórios (mín.)"
          value={state.bedroomsFrom}
          onChange={(value) => update('bedroomsFrom', value)}
          error={errors.bedroomsFrom}
        />
        <AdminNumberField
          id="bedroomsTo"
          label="Dormitórios (máx.)"
          value={state.bedroomsTo}
          onChange={(value) => update('bedroomsTo', value)}
          error={errors.bedroomsTo}
        />
        <AdminTextField
          id="amenities"
          label="Diferenciais"
          value={state.amenities}
          onChange={(value) => update('amenities', value)}
          fullWidth
          helper="Separe por vírgula. Ex.: Rooftop, Piscina aquecida, Spa."
        />
      </AdminFormSection>

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar lançamento'}
        cancelHref="/admin/lancamentos"
        isSubmitting={submitting}
      />
    </form>
  )
}
