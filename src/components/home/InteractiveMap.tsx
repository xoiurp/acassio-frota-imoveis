'use client'

import dynamic from 'next/dynamic'
import type { MapPin } from './map-data'

/**
 * Mapa híbrido de empreendimentos (satélite + ruas/nomes via Leaflet).
 * O mapa em si (InteractiveMapLeaflet) importa leaflet, que não roda no
 * servidor — por isso o carregamento é ssr:false com placeholder do mesmo
 * tamanho para não deslocar o layout.
 */
const LeafletMap = dynamic(() => import('./InteractiveMapLeaflet'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: 1180,
        maxWidth: '100%',
        height: 680,
        margin: '0 auto',
        borderRadius: 18,
        border: '1px solid #D0DADA',
        background: 'linear-gradient(160deg,#D7E4E4,#C2D3D3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        font: '600 12px sans-serif',
        letterSpacing: '0.18em',
        color: '#5b6770',
      }}
    >
      CARREGANDO MAPA…
    </div>
  ),
})

export function InteractiveMap({ pins }: { pins: MapPin[] }) {
  return (
    <section style={{ padding: '40px clamp(20px, 5vw, 48px)', background: 'var(--seafoam)', color: 'var(--ink)' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto 22px' }}>
        <div style={{ font: '600 11px sans-serif', letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>
          EXPLORE POR REGIÃO
        </div>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 40, lineHeight: 1 }}>
          Mapa de empreendimentos
        </h2>
        <p style={{ font: '400 14px/1.6 sans-serif', color: 'var(--home-muted)', marginTop: 10, maxWidth: 560 }}>
          Arraste para navegar pela região, use o zoom e clique em um pin para ver o resumo do empreendimento.
        </p>
      </div>
      <LeafletMap pins={pins} />
    </section>
  )
}
