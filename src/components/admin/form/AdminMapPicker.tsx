'use client'

import dynamic from 'next/dynamic'
import { AdminFieldShell } from './AdminFormFields'
import type { LatLng } from './AdminMapPickerInner'

const PickerInner = dynamic(() => import('./AdminMapPickerInner'), {
  ssr: false,
  loading: () => (
    <div
      className="flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] font-body text-xs uppercase tracking-[0.18em] text-[var(--color-smolka-text-muted)]"
      style={{ height: 320 }}
    >
      Carregando mapa…
    </div>
  ),
})

type Props = {
  label?: string
  helper?: string
  lat: string
  lng: string
  onChange: (coords: { lat: string; lng: string }) => void
}

/**
 * Campo de localização geográfica: mapa híbrido com busca de endereço e pino
 * clicável/arrastável. Guarda lat/lng como string (padrão dos formulários) e
 * converte na borda. Vazio = sem pino (o site cai no ponto da região).
 */
export function AdminMapPicker({ label = 'Posição no mapa', helper, lat, lng, onChange }: Props) {
  const parsed: LatLng | null =
    lat.trim() !== '' && lng.trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
      ? { lat: Number(lat), lng: Number(lng) }
      : null

  return (
    <div className="md:col-span-2">
      <AdminFieldShell
        label={label}
        htmlFor="map-picker"
        fullWidth
        helper={
          helper ??
          'Opcional. Sem pino, o imóvel aparece no ponto da região no mapa do site.'
        }
      >
        <PickerInner
          value={parsed}
          onChange={(c) => onChange({ lat: String(c.lat), lng: String(c.lng) })}
          onClear={() => onChange({ lat: '', lng: '' })}
        />
      </AdminFieldShell>
    </div>
  )
}
