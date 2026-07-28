'use client'

import { useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import { divIcon, type Map as LeafletMap } from 'leaflet'
import { MAP_PIN_COLOR } from '@/lib/constants'
import 'leaflet/dist/leaflet.css'

export type LatLng = { lat: number; lng: number }

const FLORIANOPOLIS: [number, number] = [-27.5954, -48.548]

const markerIcon = divIcon({
  className: '',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  html: `<div style="width:26px;height:26px;background:${MAP_PIN_COLOR};border:2px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(24,42,51,.45)"></div>`,
})

/** Captura cliques no mapa e posiciona o pino ali. */
function ClickToPlace({ onPick }: { onPick: (c: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

type Props = {
  value: LatLng | null
  onChange: (coords: LatLng) => void
  onClear: () => void
}

export default function AdminMapPickerInner({ value, onChange, onClear }: Props) {
  const mapRef = useRef<LeafletMap>(null)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  const center: [number, number] = value ? [value.lat, value.lng] : FLORIANOPOLIS

  function place(coords: LatLng) {
    onChange(coords)
    mapRef.current?.flyTo([coords.lat, coords.lng], Math.max(mapRef.current.getZoom(), 15), {
      duration: 0.5,
    })
  }

  async function handleSearch() {
    const q = query.trim()
    if (q === '' || searching) return
    setSearching(true)
    setSearchError(null)
    try {
      const url =
        'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=' +
        encodeURIComponent(q)
      const res = await fetch(url, { headers: { 'Accept-Language': 'pt-BR' } })
      const data = (await res.json()) as { lat: string; lon: string }[]
      if (!data.length) {
        setSearchError('Endereço não encontrado. Tente com cidade/bairro ou posicione manualmente.')
        return
      }
      place({ lat: Number(data[0].lat), lng: Number(data[0].lon) })
    } catch {
      setSearchError('Não foi possível buscar agora. Posicione manualmente no mapa.')
    } finally {
      setSearching(false)
    }
  }

  const inputControl =
    'w-full rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)] px-3 py-2.5 font-body text-sm text-[var(--color-smolka-text)] outline-none focus:border-[var(--color-smolka-accent)]'

  return (
    <div>
      <div className="mb-2 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSearch()
            }
          }}
          placeholder="Buscar endereço, bairro ou CEP…"
          aria-label="Buscar endereço no mapa"
          className={inputControl}
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="shrink-0 rounded-[var(--radius-md)] bg-[var(--color-smolka-accent)] px-4 py-2.5 font-body text-sm font-medium text-white disabled:opacity-60"
        >
          {searching ? 'Buscando…' : 'Buscar'}
        </button>
      </div>

      {/* isolate: confina os z-index internos do leaflet, que senão cobrem o
          header sticky do admin (z 30). Ver InteractiveMapLeaflet. */}
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-smolka-border)]" style={{ height: 320, isolation: 'isolate' }}>
        <MapContainer
          ref={mapRef}
          center={center}
          zoom={value ? 15 : 12}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
        >
          {/* híbrido: satélite Esri + ruas/nomes */}
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}" />
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />
          <ClickToPlace onPick={onChange} />
          {value ? (
            <Marker
              position={[value.lat, value.lng]}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend(e) {
                  const p = e.target.getLatLng()
                  onChange({ lat: p.lat, lng: p.lng })
                },
              }}
            />
          ) : null}
        </MapContainer>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">
          {value
            ? `Pino: ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}`
            : 'Clique no mapa ou busque um endereço para posicionar o pino.'}
        </p>
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 font-body text-xs font-medium text-[var(--color-smolka-danger,#c0392b)] underline"
          >
            Remover pino
          </button>
        ) : null}
      </div>

      {searchError ? (
        <p className="mt-1.5 font-body text-xs text-[var(--color-smolka-danger,#c0392b)]">{searchError}</p>
      ) : null}
    </div>
  )
}
