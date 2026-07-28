'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import type { DivIcon } from 'leaflet'
import { MAP_PIN_COLOR } from '@/lib/constants'

const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false },
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false },
)
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false },
)

const REGION_COORDS: Record<string, [number, number]> = {
  jurere: [-27.4378, -48.4923],
  'balneario-camboriu': [-26.9906, -48.6348],
  florianopolis: [-27.5954, -48.548],
  sambaqui: [-27.4925, -48.5115],
}

interface PropertyMapProps {
  region: string
  /** Coordenadas exatas escolhidas no admin; sem elas, cai no ponto da região. */
  lat?: number
  lng?: number
  className?: string
}

export function PropertyMap({ region, lat, lng, className = '' }: PropertyMapProps) {
  const coords: [number, number] =
    lat != null && lng != null ? [lat, lng] : REGION_COORDS[region] ?? REGION_COORDS.florianopolis

  // `leaflet` toca `window` já no import, e este componente é renderizado no
  // server: por isso o import é dinâmico e o Marker só entra com o ícone pronto
  // (evita o marcador azul padrão aparecendo antes).
  const [icon, setIcon] = useState<DivIcon | null>(null)
  useEffect(() => {
    import('leaflet').then((L) =>
      setIcon(
        L.divIcon({
          className: '',
          iconSize: [26, 26],
          iconAnchor: [13, 26],
          html: `<div style="width:26px;height:26px;background:${MAP_PIN_COLOR};border:2px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(24,42,51,.45)"></div>`,
        }),
      ),
    )
  }, [])

  return (
    <div
      className={`overflow-hidden rounded-[var(--radius-md)] ${className}`}
      // isolate: confina os z-index internos do leaflet, senão cobrem a navbar
      // (z 50) e o chat (z 60). Ver InteractiveMapLeaflet.
      style={{ height: 300, isolation: 'isolate' }}
    >
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />
      <MapContainer
        center={coords}
        zoom={lat != null && lng != null ? 16 : 14}
        scrollWheelZoom={false}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
      >
        {/* híbrido: satélite Esri + camada de referência (ruas e nomes) */}
        <TileLayer
          attribution="&copy; Esri &mdash; Maxar, Earthstar Geographics"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}" />
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />
        {icon ? <Marker position={coords} icon={icon} /> : null}
      </MapContainer>
    </div>
  )
}
