'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  AdminCurrencyField,
  AdminDateField,
  AdminNumberField,
  AdminSelect,
  AdminTextField,
  AdminTextarea,
  type AdminSelectOption,
} from '@/components/admin/form/AdminFormFields'
import { AdminFormActions } from '@/components/admin/form/AdminFormActions'
import { AdminFormSection } from '@/components/admin/form/AdminFormSection'
import { AdminMapPicker } from '@/components/admin/form/AdminMapPicker'
import { AdminImageUpload } from '@/components/admin/form/AdminImageUpload'
import { AdminCreatableSelect } from '@/components/admin/form/AdminCreatableSelect'
import { listAllRegions, createRegion } from '@/lib/repositories/regions.admin'
import {
  DEVELOPMENT_STATUS_OPTIONS,
  EMPTY_DEVELOPMENT_FORM,
  parseDevelopmentForm,
  type DevelopmentFormErrors,
  type DevelopmentFormState,
} from '@/domain/development-form'
import {
  createDevelopment,
  setDevelopmentImages,
  updateDevelopment,
} from '@/lib/repositories/developments.admin'
import type { ImageAsset } from '@/types/common'

type DevelopmentFormProps = {
  mode: 'create' | 'edit'
  developmentId?: string
  initialState?: DevelopmentFormState
  initialImages?: ImageAsset[]
}

export function DevelopmentForm({
  mode,
  developmentId,
  initialState,
  initialImages,
}: DevelopmentFormProps) {
  const [state, setState] = useState<DevelopmentFormState>(
    initialState ?? EMPTY_DEVELOPMENT_FORM,
  )
  const [images, setImages] = useState<ImageAsset[]>(initialImages ?? [])
  const [errors, setErrors] = useState<DevelopmentFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [regionOptions, setRegionOptions] = useState<AdminSelectOption[]>([])

  useEffect(() => {
    listAllRegions()
      .then((rs) => setRegionOptions(rs.map((r) => ({ value: r.slug, label: r.name }))))
      .catch(() => setSubmitError('Falha ao carregar regiões. Recarregue a página.'))
  }, [])

  async function handleCreateRegion(name: string): Promise<AdminSelectOption> {
    const r = await createRegion(name)
    const opt = { value: r.slug, label: r.name }
    setRegionOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }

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
        await setDevelopmentImages(developmentId, images)
      } else {
        const created = await createDevelopment(validation.payload)
        if (images.length) await setDevelopmentImages(created.id, images)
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
        <AdminDateField
          id="deliveryDate"
          label="Entrega prevista"
          value={state.deliveryDate}
          onChange={(value) => update('deliveryDate', value)}
          helper="Formato DD-MM-AAAA."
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
        <AdminCreatableSelect
          id="regionId"
          label="Região"
          value={state.regionId}
          onChange={(value) => update('regionId', value)}
          options={regionOptions}
          onCreate={handleCreateRegion}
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
        <AdminMapPicker
          lat={state.lat}
          lng={state.lng}
          onChange={({ lat, lng }) => setState((current) => ({ ...current, lat, lng }))}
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
          helper="Separe por vírgula ou ponto e vírgula. Ex.: Rooftop, Piscina aquecida, Spa."
        />
      </AdminFormSection>

      <AdminFormSection title="Imagens" description="Fotos exibidas na vitrine pública.">
        {/* ponytail: na criação o id ainda não existe; o Storage usa o prefixo
            `developments/novos`. Só a URL é persistida no doc (o `path` não é relido),
            então o caminho órfão é aceitável e a imagem é vinculada ao lançamento certo
            via `setDevelopmentImages(created.id, images)` no submit. */}
        <AdminImageUpload
          basePath={`developments/${developmentId ?? 'novos'}`}
          value={images}
          onChange={setImages}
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
