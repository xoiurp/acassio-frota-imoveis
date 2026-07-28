'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { divIcon, type Map as LeafletMap } from 'leaflet'
import { ACASSIO, MAP_PIN_COLOR } from '@/lib/constants'
import type { MapPin } from './map-data'
import 'leaflet/dist/leaflet.css'

/**
 * Mapa híbrido de empreendimentos (satélite Esri + ruas/nomes) com pins
 * clicáveis e card de resumo — este módulo importa leaflet direto, então só
 * pode ser carregado com ssr:false (ver InteractiveMap.tsx).
 */

const CENTER: [number, number] = [-27.5, -48.5]

// Cor única em todos os pins. O selecionado se distingue pela escala (o mapa
// também dá flyTo e abre o card de resumo no clique).
function pinIcon(selected: boolean) {
  const size = selected ? 34 : 28
  return divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `<div class="map-pin" style="width:${size}px;height:${size}px;background:${MAP_PIN_COLOR};border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 6px 14px rgba(24,42,51,.4);display:flex;align-items:center;justify-content:center"><span style="width:9px;height:9px;background:#fff;border-radius:50%;transform:rotate(45deg)"></span></div>`,
  })
}

export default function InteractiveMapLeaflet({ pins }: { pins: MapPin[] }) {
  const mapRef = useRef<LeafletMap>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const sel = selected !== null ? pins[selected] : null

  function selectPin(i: number) {
    setSelected(i)
    mapRef.current?.flyTo([pins[i].lat, pins[i].lng], Math.max(mapRef.current.getZoom(), 14), {
      duration: 0.6,
    })
  }

  return (
    <div
      style={{
        position: 'relative',
        // `position:relative` sozinho não cria stacking context, então os
        // z-index 1000 do leaflet (e dos overlays abaixo) vazavam para a raiz e
        // cobriam navbar (z 50) e chat (z 60). `isolate` confina os dois.
        isolation: 'isolate',
        width: 1180,
        maxWidth: '100%',
        height: 680,
        margin: '0 auto',
        borderRadius: 18,
        overflow: 'hidden',
        border: '1px solid #D0DADA',
        boxShadow: '0 30px 70px rgba(24,42,51,0.18)',
      }}
    >
      <MapContainer
        ref={mapRef}
        center={CENTER}
        zoom={11}
        minZoom={9}
        maxZoom={18}
        scrollWheelZoom
        zoomControl
        style={{ height: '100%', width: '100%' }}
      >
        {/* híbrido: satélite Esri + camadas de referência (ruas e nomes) */}
        <TileLayer
          attribution="&copy; Esri &mdash; Maxar, Earthstar Geographics"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}" />
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />

        {pins.map((p, i) => (
          <Marker
            key={p.href}
            position={[p.lat, p.lng]}
            icon={pinIcon(i === selected)}
            alt={p.title}
            eventHandlers={{ click: () => selectPin(i) }}
          />
        ))}
      </MapContainer>

      {/* LEGEND */}
      <div style={{ position: 'absolute', left: 18, bottom: 18, zIndex: 1000, display: 'flex', gap: 16, background: 'rgba(255,255,255,.88)', backdropFilter: 'blur(6px)', border: '1px solid #DDE2E2', borderRadius: 12, padding: '11px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, font: '600 11px sans-serif', color: '#5b6770' }}>
          <span style={{ width: 11, height: 11, background: MAP_PIN_COLOR, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)' }} />
          Empreendimento
        </div>
        {/* mesma cor dos demais: o selecionado agora se distingue pelo tamanho */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, font: '600 11px sans-serif', color: '#5b6770' }}>
          <span style={{ width: 14, height: 14, background: MAP_PIN_COLOR, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)' }} />
          Selecionado
        </div>
      </div>

      {/* SUMMARY CARD */}
      {sel ? (
        <div style={{ position: 'absolute', right: 18, top: 18, zIndex: 1000, width: 322, maxWidth: 'calc(100% - 36px)', background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 50px rgba(24,42,51,.28)', animation: 'mapCardIn .35s cubic-bezier(.2,.7,.2,1)' }}>
          <div style={{ position: 'relative', aspectRatio: '16/10', background: '#EAF0EF', overflow: 'hidden' }}>
            {sel.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sel.image} alt={sel.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : null}
            <span style={{ position: 'absolute', top: 12, left: 12, background: '#182A33', color: '#fff', font: '700 9.5px sans-serif', letterSpacing: '0.1em', padding: '6px 12px', borderRadius: 30 }}>
              {sel.badge}
            </span>
            <button type="button" onClick={() => setSelected(null)} aria-label="Fechar" style={{ position: 'absolute', top: 12, right: 12, width: 30, height: 30, borderRadius: '50%', background: 'rgba(24,42,51,.55)', backdropFilter: 'blur(4px)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, cursor: 'pointer' }}>
              ✕
            </button>
          </div>
          <div style={{ padding: '18px 20px 20px' }}>
            <div style={{ font: '500 11px sans-serif', color: '#1F4E5F', marginBottom: 4 }}>◷ {sel.loc}</div>
            <h3 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, lineHeight: 1.05 }}>{sel.title}</h3>
            <div style={{ font: '500 12px sans-serif', color: '#8893a0', marginTop: 10, paddingTop: 12, borderTop: '1px solid #EEF1F1' }}>{sel.specs}</div>
            <div style={{ marginTop: 14 }}>
              <span style={{ font: '700 20px sans-serif', color: '#1F4E5F' }}>{sel.price}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
              <a
                href={ACASSIO.whatsappUrl(`Olá! Tenho interesse no empreendimento ${sel.whatsappTitle} (${sel.loc}).`)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#1F4E5F', color: '#fff', font: '700 13px sans-serif', padding: 13, borderRadius: 8, textDecoration: 'none' }}
              >
                <span style={{ width: 14, height: 14, borderRadius: '50%', border: '1.5px solid #fff' }} />
                WhatsApp
              </a>
              <Link
                href={sel.href}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #DDE2E2', color: '#182A33', font: '600 13px sans-serif', padding: '13px 16px', borderRadius: 8, textDecoration: 'none' }}
              >
                Detalhes
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
