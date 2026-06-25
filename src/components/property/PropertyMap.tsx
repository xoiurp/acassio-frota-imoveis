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
  className?: string
}

export function PropertyMap({ region, className = '' }: PropertyMapProps) {
  const coords = REGION_COORDS[region] ?? REGION_COORDS.florianopolis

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
        zoom={14}
        scrollWheelZoom={false}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={coords} />
      </MapContainer>
    </div>
  )
}
