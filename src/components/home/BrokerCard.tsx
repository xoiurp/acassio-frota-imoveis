'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ACASSIO } from '@/lib/constants'

const CARD_W = 460
const CARD_H = 600

// Empreendimentos cruzando o fundo (mesma ordem/timing do Claude Design)
const BUILDINGS = [
  { src: '/broker/bldg-1.png', width: 300, top: '34%', bob: '-6px', peak: 0.95, delay: '0s' },
  { src: '/broker/bldg-2.png', width: 320, top: '37%', bob: '4px', peak: 0.92, delay: '-7s' },
  { src: '/broker/bldg-3.png', width: 330, top: '40%', bob: '-2px', peak: 0.9, delay: '-14s' },
]

export function BrokerCard() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / CARD_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={frameRef}
      style={{
        width: '100%',
        maxWidth: CARD_W,
        aspectRatio: `${CARD_W} / ${CARD_H}`,
        position: 'relative',
        margin: '0 auto',
      }}
    >
      <div
        className="broker-card"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: CARD_W,
          height: CARD_H,
          transformOrigin: 'top left',
          transform: `scale(${scale})`,
          borderRadius: 22,
          overflow: 'hidden',
          background:
            'linear-gradient(178deg,#cfe0dc 0%,#7fb3ab 30%,#3f8088 55%,#1F4E5F 78%,#15323d 100%)',
          boxShadow: '0 30px 70px rgba(21,50,61,.32), inset 0 1px 0 rgba(255,255,255,.25)',
        }}
      >
        {/* textura sutil */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'repeating-linear-gradient(102deg,rgba(255,255,255,.04) 0 2px,transparent 2px 13px)',
            pointerEvents: 'none',
          }}
        />
        {/* glow superior */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '30%',
            width: 520,
            height: 420,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side,rgba(255,247,228,.6),transparent 70%)',
            animation: 'haloDrift 9s ease-in-out infinite',
            pointerEvents: 'none',
            mixBlendMode: 'soft-light',
          }}
        />

        {/* empreendimentos passando atrás */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          {BUILDINGS.map((b) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={b.src}
              src={b.src}
              alt=""
              className="drift-building"
              style={
                {
                  position: 'absolute',
                  left: '50%',
                  top: b.top,
                  width: b.width,
                  marginLeft: -(b.width / 2),
                  filter: 'drop-shadow(0 22px 28px rgba(10,28,34,.43)) saturate(1)',
                  opacity: 0,
                  willChange: 'transform,opacity',
                  '--bob': b.bob,
                  '--peak': b.peak,
                  animation: `driftBuilding 21s linear infinite`,
                  animationDelay: b.delay,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* véu p/ profundidade */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg,rgba(21,50,61,.12) 0%,transparent 30%,transparent 52%,rgba(21,50,61,.42) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* texto centralizado acima do corretor */}
        <div
          style={{
            position: 'absolute',
            top: 30,
            left: 0,
            right: 0,
            zIndex: 6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '0 26px',
          }}
        >
          <div
            style={{
              font: "600 10px 'Hanken Grotesk',sans-serif",
              letterSpacing: '.32em',
              color: 'rgba(255,255,255,.82)',
              textTransform: 'uppercase',
              textShadow: '0 1px 8px rgba(0,0,0,.4)',
            }}
          >
            Seu corretor em Floripa
          </div>
          <div
            style={{
              fontFamily: 'var(--font-cormorant), serif',
              fontWeight: 600,
              fontSize: 38,
              color: '#fff',
              lineHeight: 1,
              letterSpacing: '.01em',
              marginTop: 12,
              textShadow: '0 2px 16px rgba(8,22,28,.4)',
            }}
          >
            {ACASSIO.name}
          </div>
          <div
            style={{
              font: "500 11.5px 'Hanken Grotesk',sans-serif",
              letterSpacing: '.16em',
              color: 'rgba(255,255,255,.82)',
              marginTop: 9,
              textTransform: 'uppercase',
              textShadow: '0 1px 8px rgba(0,0,0,.35)',
            }}
          >
            Corretor · {ACASSIO.creci}
          </div>
          <Link
            href={ACASSIO.whatsappUrl('Olá Acássio! Vim pelo site e gostaria de conversar.')}
            target="_blank"
            rel="noopener noreferrer"
            className="broker-cta"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255,255,255,.16)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,.36)',
              color: '#fff',
              font: "600 12.5px 'Hanken Grotesk',sans-serif",
              padding: '11px 22px',
              borderRadius: 30,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              marginTop: 18,
              textDecoration: 'none',
              transition: 'background .3s',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#7fb3ab',
                boxShadow: '0 0 0 3px rgba(127,179,171,.35)',
              }}
            />
            Falar agora
          </Link>
        </div>

        {/* sombra de chão */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 14,
            width: 250,
            height: 30,
            background: 'radial-gradient(closest-side,rgba(8,22,28,.5),transparent 72%)',
            borderRadius: '50%',
            animation: 'shadowPulse 6.2s ease-in-out infinite',
            zIndex: 3,
          }}
        />

        {/* corretor fixo no inferior */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/broker/agent.png"
          alt={ACASSIO.name}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            width: 360,
            marginLeft: -180,
            zIndex: 4,
            filter: 'drop-shadow(0 14px 26px rgba(8,22,28,.4))',
            animation: 'agentBreathe 6.2s ease-in-out infinite',
            transformOrigin: 'bottom center',
          }}
        />
      </div>
    </div>
  )
}
