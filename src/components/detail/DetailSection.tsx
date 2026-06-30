import type { ReactNode } from 'react'

export type DetailSectionProps = {
  title: string
  children: ReactNode
}

/** Bloco de seção — título Cormorant + barra dourada + conteúdo. */
export function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section style={{ marginTop: 48 }}>
      <h2
        style={{
          fontFamily: 'var(--font-cormorant)',
          fontWeight: 600,
          fontSize: 30,
          lineHeight: 1.1,
          color: '#182A33',
          margin: 0,
        }}
      >
        {title}
      </h2>
      <div
        style={{
          width: 46,
          height: 2,
          background: '#AD8246',
          margin: '14px 0 22px',
        }}
      />
      {children}
    </section>
  )
}
