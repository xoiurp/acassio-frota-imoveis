'use client'

import { useState } from 'react'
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
import { createClientMock, updateClientMock } from '@/lib/repositories/clients.repository'
import type { MockPersistResult } from '@/lib/repositories/mock-persist'
import type { Client } from '@/types/client'

type ClientFormProps = {
  mode: 'create' | 'edit'
  clientId?: string
  initialState?: ClientFormState
}

export function ClientForm({ mode, clientId, initialState }: ClientFormProps) {
  const [state, setState] = useState<ClientFormState>(initialState ?? EMPTY_CLIENT_FORM)
  const [errors, setErrors] = useState<ClientFormErrors>({})
  const [result, setResult] = useState<MockPersistResult<Client> | null>(null)

  function update<K extends keyof ClientFormState>(key: K, value: ClientFormState[K]) {
    setState((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const validation = parseClientForm(state)
    if (!validation.ok) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setResult(
      mode === 'edit' && clientId
        ? updateClientMock(clientId, validation.payload)
        : createClientMock(validation.payload),
    )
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
        cancelHref="/admin/clientes"
        disabledHint="Salvar real será ativado com Firebase (Plano 4)."
      />
    </form>
  )
}
