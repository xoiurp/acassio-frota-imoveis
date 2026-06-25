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
  DEVELOPMENT_STATUS_OPTIONS,
  EMPTY_DEVELOPMENT_FORM,
  parseDevelopmentForm,
  type DevelopmentFormErrors,
  type DevelopmentFormState,
} from '@/domain/development-form'
import {
  createDevelopmentMock,
  updateDevelopmentMock,
} from '@/lib/repositories/developments.repository'
import type { MockPersistResult } from '@/lib/repositories/mock-persist'
import type { Development } from '@/types/development'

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
  const [result, setResult] = useState<MockPersistResult<Development> | null>(null)

  function update<K extends keyof DevelopmentFormState>(key: K, value: DevelopmentFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parseDevelopmentForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setResult(
      mode === 'edit' && developmentId
        ? updateDevelopmentMock(developmentId, validation.payload)
        : createDevelopmentMock(validation.payload),
    )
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

      {result ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-smolka-accent)] bg-[var(--color-smolka-accent)]/10 p-5">
          <p className="font-body text-sm font-medium text-[var(--color-smolka-primary)]">
            {mode === 'edit' ? 'Edição validada' : 'Cadastro validado'} — persistência pendente
          </p>
          <p className="mt-1 font-body text-sm text-[var(--color-smolka-text-muted)]">
            Dados validados e registro montado, sem gravação real. Salvar e upload de imagens/plantas
            serão ativados com o Firebase no Plano 4.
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
        cancelHref="/admin/lancamentos"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
