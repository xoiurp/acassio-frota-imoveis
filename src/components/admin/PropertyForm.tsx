'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
import { AdminMapPicker } from '@/components/admin/form/AdminMapPicker'
import { AdminImageUpload } from '@/components/admin/form/AdminImageUpload'
import { AdminCreatableSelect } from '@/components/admin/form/AdminCreatableSelect'
import { listAllCategories, createCategory } from '@/lib/repositories/categories.admin'
import { listAllRegions, createRegion } from '@/lib/repositories/regions.admin'
import {
  EMPTY_PROPERTY_FORM,
  PROPERTY_PURPOSE_OPTIONS,
  PROPERTY_STATUS_OPTIONS,
  parsePropertyForm,
  type PropertyFormErrors,
  type PropertyFormState,
} from '@/domain/property-form'
import {
  createProperty,
  setPropertyImages,
  updateProperty,
} from '@/lib/repositories/properties.admin'
import type { ImageAsset } from '@/types/common'

type PropertyFormProps = {
  mode: 'create' | 'edit'
  propertyId?: string
  initialState?: PropertyFormState
  initialImages?: ImageAsset[]
}

export function PropertyForm({
  mode,
  propertyId,
  initialState,
  initialImages,
}: PropertyFormProps) {
  const [state, setState] = useState<PropertyFormState>(initialState ?? EMPTY_PROPERTY_FORM)
  const [images, setImages] = useState<ImageAsset[]>(initialImages ?? [])
  const [errors, setErrors] = useState<PropertyFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [categoryOptions, setCategoryOptions] = useState<AdminSelectOption[]>([])
  const [regionOptions, setRegionOptions] = useState<AdminSelectOption[]>([])

  useEffect(() => {
    listAllCategories()
      .then((cs) => setCategoryOptions(cs.map((c) => ({ value: c.slug, label: c.name }))))
      .catch(() => setSubmitError('Falha ao carregar categorias. Recarregue a página.'))
    listAllRegions()
      .then((rs) => setRegionOptions(rs.map((r) => ({ value: r.slug, label: r.name }))))
      .catch(() => setSubmitError('Falha ao carregar regiões. Recarregue a página.'))
  }, [])

  async function handleCreateCategory(name: string): Promise<AdminSelectOption> {
    const c = await createCategory(name)
    const opt = { value: c.slug, label: c.name }
    setCategoryOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }

  async function handleCreateRegion(name: string): Promise<AdminSelectOption> {
    const r = await createRegion(name)
    const opt = { value: r.slug, label: r.name }
    setRegionOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }

  function update<K extends keyof PropertyFormState>(key: K, value: PropertyFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    const validation = parsePropertyForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && propertyId) {
        await updateProperty(propertyId, validation.payload)
        await setPropertyImages(propertyId, images)
      } else {
        const created = await createProperty(validation.payload)
        if (images.length) await setPropertyImages(created.id, images)
      }
      router.push('/admin/imoveis')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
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
        <AdminCreatableSelect
          id="categoryId"
          label="Categoria"
          value={state.categoryId}
          onChange={(value) => update('categoryId', value)}
          options={categoryOptions}
          onCreate={handleCreateCategory}
          required
          error={errors.categoryId}
        />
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
        <AdminMapPicker
          lat={state.lat}
          lng={state.lng}
          onChange={({ lat, lng }) => setState((current) => ({ ...current, lat, lng }))}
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
          helper="Separe por vírgula ou ponto e vírgula. Ex.: Piscina aquecida, Churrasqueira, Jardim."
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

      <AdminFormSection title="Imagens" description="Fotos exibidas na vitrine pública.">
        {/* ponytail: na criação o id ainda não existe; o Storage usa o prefixo
            `properties/novos`. Só a URL é persistida no doc (o `path` não é relido),
            então o caminho órfão é aceitável e a imagem é vinculada ao imóvel certo
            via `setPropertyImages(created.id, images)` no submit. */}
        <AdminImageUpload
          basePath={`properties/${propertyId ?? 'novos'}`}
          value={images}
          onChange={setImages}
        />
      </AdminFormSection>

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar imóvel'}
        cancelHref="/admin/imoveis"
        isSubmitting={submitting}
      />
    </form>
  )
}
