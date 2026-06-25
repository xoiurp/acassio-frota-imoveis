'use client'

import { useState } from 'react'
import {
  AdminCurrencyField,
  AdminNumberField,
  AdminSelect,
  AdminTextField,
  AdminTextarea,
  AdminToggleField,
  type AdminSelectOption,
} from '@/components/admin/form/AdminFormFields'
import { AdminFormActions } from '@/components/admin/form/AdminFormActions'
import { AdminFormSection } from '@/components/admin/form/AdminFormSection'
import {
  EMPTY_PROPERTY_FORM,
  PROPERTY_PURPOSE_OPTIONS,
  PROPERTY_STATUS_OPTIONS,
  parsePropertyForm,
  type PropertyFormErrors,
  type PropertyFormState,
} from '@/domain/property-form'
import {
  createPropertyMock,
  updatePropertyMock,
  type MockPersistResult,
} from '@/lib/repositories/properties.repository'

type PropertyFormProps = {
  mode: 'create' | 'edit'
  propertyId?: string
  initialState?: PropertyFormState
  categoryOptions: AdminSelectOption[]
  regionOptions: AdminSelectOption[]
}

export function PropertyForm({
  mode,
  propertyId,
  initialState,
  categoryOptions,
  regionOptions,
}: PropertyFormProps) {
  const [state, setState] = useState<PropertyFormState>(initialState ?? EMPTY_PROPERTY_FORM)
  const [errors, setErrors] = useState<PropertyFormErrors>({})
  const [result, setResult] = useState<MockPersistResult | null>(null)

  function update<K extends keyof PropertyFormState>(key: K, value: PropertyFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parsePropertyForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    const persistResult =
      mode === 'edit' && propertyId
        ? updatePropertyMock(propertyId, validation.payload)
        : createPropertyMock(validation.payload)

    setResult(persistResult)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection
        title="Identificação"
        description="Dados principais que aparecem na vitrine pública e no CRM."
      >
        <AdminTextField
          id="title"
          label="Título"
          value={state.title}
          onChange={(value) => update('title', value)}
          required
          error={errors.title}
          fullWidth
          placeholder="Casa em Jurerê Internacional — 4 suítes"
        />
        <AdminTextField
          id="subtitle"
          label="Subtítulo"
          value={state.subtitle}
          onChange={(value) => update('subtitle', value)}
          error={errors.subtitle}
        />
        <AdminTextField
          id="code"
          label="Código"
          value={state.code}
          onChange={(value) => update('code', value)}
          required
          error={errors.code}
          placeholder="3747"
        />
        <AdminSelect
          id="status"
          label="Status"
          value={state.status}
          onChange={(value) => update('status', value as PropertyFormState['status'])}
          options={PROPERTY_STATUS_OPTIONS}
          required
          error={errors.status}
        />
        <AdminSelect
          id="purpose"
          label="Finalidade"
          value={state.purpose}
          onChange={(value) => update('purpose', value as PropertyFormState['purpose'])}
          options={PROPERTY_PURPOSE_OPTIONS}
          required
          error={errors.purpose}
        />
        <AdminTextarea
          id="shortDescription"
          label="Resumo curto"
          value={state.shortDescription}
          onChange={(value) => update('shortDescription', value)}
          rows={2}
          error={errors.shortDescription}
          helper="Frase de destaque usada em cards e listagens."
        />
        <AdminTextarea
          id="description"
          label="Descrição completa"
          value={state.description}
          onChange={(value) => update('description', value)}
          required
          error={errors.description}
        />
      </AdminFormSection>

      <AdminFormSection
        title="Localização"
        description="Categoria, região e endereço público do imóvel."
      >
        <AdminSelect
          id="categoryId"
          label="Categoria"
          value={state.categoryId}
          onChange={(value) => update('categoryId', value)}
          options={categoryOptions}
          required
          error={errors.categoryId}
        />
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
        <AdminTextField
          id="addressPublic"
          label="Endereço público"
          value={state.addressPublic}
          onChange={(value) => update('addressPublic', value)}
          required
          error={errors.addressPublic}
          fullWidth
        />
        <AdminTextField
          id="addressPrivate"
          label="Endereço privado (interno)"
          value={state.addressPrivate}
          onChange={(value) => update('addressPrivate', value)}
          error={errors.addressPrivate}
          fullWidth
          helper="Não aparece no site. Uso interno do corretor."
        />
      </AdminFormSection>

      <AdminFormSection title="Valores" description="Preço, condomínio e IPTU.">
        <AdminToggleField
          id="priceVisible"
          label="Exibir valor no site"
          checked={state.priceVisible}
          onChange={(checked) => update('priceVisible', checked)}
          helper="Desmarque para mostrar 'Valor sob consulta'."
          fullWidth
        />
        <AdminCurrencyField
          id="price"
          label="Valor"
          value={state.price}
          onChange={(value) => update('price', value)}
          required={state.priceVisible}
          error={errors.price}
        />
        <AdminCurrencyField
          id="condominiumPrice"
          label="Condomínio"
          value={state.condominiumPrice}
          onChange={(value) => update('condominiumPrice', value)}
          error={errors.condominiumPrice}
        />
        <AdminCurrencyField
          id="iptu"
          label="IPTU (anual)"
          value={state.iptu}
          onChange={(value) => update('iptu', value)}
          error={errors.iptu}
        />
      </AdminFormSection>

      <AdminFormSection title="Características" description="Cômodos, vagas e áreas.">
        <AdminNumberField
          id="bedrooms"
          label="Dormitórios"
          value={state.bedrooms}
          onChange={(value) => update('bedrooms', value)}
          required
          error={errors.bedrooms}
        />
        <AdminNumberField
          id="suites"
          label="Suítes"
          value={state.suites}
          onChange={(value) => update('suites', value)}
          error={errors.suites}
        />
        <AdminNumberField
          id="bathrooms"
          label="Banheiros"
          value={state.bathrooms}
          onChange={(value) => update('bathrooms', value)}
          required
          error={errors.bathrooms}
        />
        <AdminNumberField
          id="parkingSpaces"
          label="Vagas"
          value={state.parkingSpaces}
          onChange={(value) => update('parkingSpaces', value)}
          error={errors.parkingSpaces}
        />
        <AdminNumberField
          id="areaPrivate"
          label="Área privativa (m²)"
          value={state.areaPrivate}
          onChange={(value) => update('areaPrivate', value)}
          required
          error={errors.areaPrivate}
        />
        <AdminNumberField
          id="areaTotal"
          label="Área total (m²)"
          value={state.areaTotal}
          onChange={(value) => update('areaTotal', value)}
          error={errors.areaTotal}
        />
        <AdminTextField
          id="amenities"
          label="Diferenciais"
          value={state.amenities}
          onChange={(value) => update('amenities', value)}
          fullWidth
          helper="Separe por vírgula. Ex.: Piscina aquecida, Churrasqueira, Jardim."
          error={errors.amenities}
        />
      </AdminFormSection>

      <AdminFormSection title="Vitrine e contato" description="Destaque e mensagem de WhatsApp.">
        <AdminToggleField
          id="featured"
          label="Marcar como destaque"
          checked={state.featured}
          onChange={(checked) => update('featured', checked)}
          helper="Imóveis em destaque podem aparecer em vitrines da home."
          fullWidth
        />
        <AdminTextarea
          id="whatsappMessage"
          label="Mensagem de WhatsApp"
          value={state.whatsappMessage}
          onChange={(value) => update('whatsappMessage', value)}
          rows={2}
          error={errors.whatsappMessage}
          helper="Deixe em branco para gerar automaticamente a partir do título e código."
        />
      </AdminFormSection>

      {result ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-smolka-accent)] bg-[var(--color-smolka-accent)]/10 p-5">
          <p className="font-body text-sm font-medium text-[var(--color-smolka-primary)]">
            {mode === 'edit' ? 'Edição validada' : 'Cadastro validado'} — persistência pendente
          </p>
          <p className="mt-1 font-body text-sm text-[var(--color-smolka-text-muted)]">
            Os dados foram validados e o registro montado, mas ainda não há gravação real. O salvar
            será ativado quando o Firebase (Auth, Firestore e Storage) for plugado no Plano 4.
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer font-body text-xs uppercase tracking-[0.1em] text-[var(--color-smolka-accent)]">
              Ver objeto que seria gravado
            </summary>
            <pre className="mt-2 max-h-72 overflow-auto rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] p-3 font-mono text-[11px] leading-relaxed text-white/80">
              {JSON.stringify(result.property, null, 2)}
            </pre>
          </details>
        </div>
      ) : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Validar edição' : 'Validar cadastro'}
        cancelHref="/admin/imoveis"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
