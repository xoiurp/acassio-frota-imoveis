'use client'

import dynamic from 'next/dynamic'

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

  return (
    <div
      className={`overflow-hidden rounded-[var(--radius-md)] ${className}`}
      style={{ height: 300 }}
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
        <Marker position={coords} />
      </MapContainer>
    </div>
  )
}
