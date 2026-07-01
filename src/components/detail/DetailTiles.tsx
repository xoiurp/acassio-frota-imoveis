import type { ReactNode } from 'react'

export type DetailTile = {
  icon: ReactNode
  value: string
  label: string
}

export type DetailTilesProps = {
  tiles: DetailTile[]
}

/** Tiles de specs — ícone dourado, valor Cormorant, label uppercase. */
export function DetailTiles({ tiles }: DetailTilesProps) {
  if (tiles.length === 0) return null
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 14,
      }}
    >
      {tiles.map((tile) => (
        <div
          key={tile.label}
          style={{
            background: '#fff',
            border: '1px solid #E4E9E9',
            borderRadius: 14,
            padding: '24px 20px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              color: '#AD8246',
              marginBottom: 12,
            }}
          >
            {tile.icon}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontWeight: 600,
              fontSize: 26,
              lineHeight: 1.1,
              color: '#182A33',
            }}
          >
            {tile.value}
          </div>
          <div
            style={{
              font: "600 10px 'Hanken Grotesk',sans-serif",
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#9aa3a6',
              marginTop: 6,
            }}
          >
            {tile.label}
          </div>
        </div>
      ))}
    </div>
  )
}
