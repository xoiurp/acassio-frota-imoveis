'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AdminSelect,
  AdminTextField,
  AdminTextarea,
} from '@/components/admin/form/AdminFormFields'
import { AdminFormActions } from '@/components/admin/form/AdminFormActions'
import { AdminFormSection } from '@/components/admin/form/AdminFormSection'
import {
  CLIENT_TYPE_OPTIONS,
  EMPTY_CLIENT_FORM,
  parseClientForm,
  type ClientFormErrors,
  type ClientFormState,
} from '@/domain/client-form'
import { createClient, updateClient } from '@/lib/repositories/clients.admin'

type ClientFormProps = {
  mode: 'create' | 'edit'
  clientId?: string
  initialState?: ClientFormState
}

export function ClientForm({ mode, clientId, initialState }: ClientFormProps) {
  const [state, setState] = useState<ClientFormState>(initialState ?? EMPTY_CLIENT_FORM)
  const [errors, setErrors] = useState<ClientFormErrors>({})
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof ClientFormState>(key: K, value: ClientFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    const validation = parseClientForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      if (mode === 'edit' && clientId) {
        await updateClient(clientId, validation.payload)
      } else {
        await createClient(validation.payload)
      }
      router.push('/admin/clientes')
    } catch {
      setSubmitError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AdminFormSection title="Identificação" description="Nome e classificação do contato.">
        <AdminTextField
          id="name"
          label="Nome"
          value={state.name}
          onChange={(value) => update('name', value)}
          required
          error={errors.name}
          fullWidth
        />
        <AdminSelect
          id="type"
          label="Tipo"
          value={state.type}
          onChange={(value) => update('type', value as ClientFormState['type'])}
          options={CLIENT_TYPE_OPTIONS}
          required
        />
        <AdminTextField
          id="document"
          label="Documento (CPF/CNPJ)"
          value={state.document}
          onChange={(value) => update('document', value)}
          error={errors.document}
        />
      </AdminFormSection>

      <AdminFormSection
        title="Contato"
        description="Informe ao menos um meio de contato (e-mail, telefone ou WhatsApp)."
      >
        <AdminTextField
          id="email"
          label="E-mail"
          value={state.email}
          onChange={(value) => update('email', value)}
          error={errors.email}
        />
        <AdminTextField
          id="phone"
          label="Telefone"
          value={state.phone}
          onChange={(value) => update('phone', value)}
          error={errors.phone}
        />
        <AdminTextField
          id="whatsapp"
          label="WhatsApp"
          value={state.whatsapp}
          onChange={(value) => update('whatsapp', value)}
          error={errors.whatsapp}
        />
      </AdminFormSection>

      <AdminFormSection title="CRM" description="Origem, responsável, tags e notas internas.">
        <AdminTextField
          id="source"
          label="Origem"
          value={state.source}
          onChange={(value) => update('source', value)}
          helper="Ex.: website, indicação, instagram."
        />
        <AdminTextField
          id="assignedTo"
          label="Responsável"
          value={state.assignedTo}
          onChange={(value) => update('assignedTo', value)}
        />
        <AdminTextField
          id="tags"
          label="Tags"
          value={state.tags}
          onChange={(value) => update('tags', value)}
          fullWidth
          helper="Separe por vírgula. Ex.: alto-padrao, jurere, investidor."
        />
        <AdminTextarea
          id="notes"
          label="Notas internas"
          value={state.notes}
          onChange={(value) => update('notes', value)}
          rows={3}
        />
      </AdminFormSection>

      {submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}

      <AdminFormActions
        submitLabel={mode === 'edit' ? 'Salvar alterações' : 'Cadastrar cliente'}
        cancelHref="/admin/clientes"
        isSubmitting={submitting}
      />
    </form>
  )
}
