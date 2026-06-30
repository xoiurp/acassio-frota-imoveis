'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ACASSIO } from '@/lib/constants'

const PHONE_W = 540
const PHONE_H = 1089

const STAT = (n: string, l: string) => ({ n, l })
const STATS = [STAT('127', 'posts'), STAT('1.802', 'seguidores'), STAT('1.264', 'seguindo')]

function WhatsAppChip() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        border: '1px solid #363636',
        borderRadius: 9,
        padding: '7px 14px',
        fontSize: 14,
        fontWeight: 600,
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366">
        <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 0 1 0 16 8 8 0 0 1-4.1-1.1l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 0 1 12 4zm-2.7 4.3c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.7s1.5-.6 1.7-1.2c.2-.6.2-1.1.1-1.2l-.6-.3c-.3-.2-1.5-.8-1.7-.9-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-1.9-1.2 7 7 0 0 1-1.3-1.6c-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.4-.4-.4-.5-.4z" />
      </svg>
      WhatsApp
    </div>
  )
}

export function InstagramPhone() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.55)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / PHONE_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={frameRef}
      style={{
        width: '100%',
        maxWidth: 300,
        aspectRatio: `${PHONE_W} / ${PHONE_H}`,
        position: 'relative',
        justifySelf: 'center',
      }}
    >
      <Link
        href={ACASSIO.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir o Instagram ${ACASSIO.instagram} em nova aba`}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: PHONE_W,
          height: PHONE_H,
          transformOrigin: 'top left',
          transform: `scale(${scale})`,
          filter: 'drop-shadow(0 40px 80px rgba(20,40,60,.32))',
          display: 'block',
          textDecoration: 'none',
          color: 'inherit',
          cursor: 'pointer',
        }}
      >
        {/* TELA (Instagram) — rola verticalmente como num celular real */}
        <div
          className="igscroll"
          style={{
            position: 'absolute',
            left: '5.38%',
            top: '2.46%',
            width: '88.82%',
            height: '95.17%',
            borderRadius: '8.5% / 4.2%',
            overflowY: 'auto',
            overflowX: 'hidden',
            background: '#000',
            color: '#fff',
            zIndex: 1,
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* status bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 26px 6px',
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '.2px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span>11:12</span>
              <svg width="17" height="14" viewBox="0 0 22 16" fill="#fff">
                <path d="M2 9h18a0 0 0 0 1 0 0v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" opacity=".95" />
                <path
                  d="M3 9V7a2 2 0 0 1 2-2h2l1.4-1.6A2 2 0 0 1 11 2.7L12.5 5H17a2 2 0 0 1 2 2v2"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="18" height="12" viewBox="0 0 18 12" fill="#fff">
                <rect x="0" y="8" width="3" height="4" rx="1" />
                <rect x="5" y="5" width="3" height="7" rx="1" />
                <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
                <rect x="15" y="0" width="3" height="12" rx="1" />
              </svg>
              <svg width="17" height="12" viewBox="0 0 17 12" fill="#fff">
                <path d="M8.5 11.2 1 4.2A10.8 10.8 0 0 1 16 4.2L8.5 11.2z" opacity=".25" />
                <path d="M8.5 11.2 3.6 6.6a7.2 7.2 0 0 1 9.8 0L8.5 11.2z" />
              </svg>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <div
                  style={{
                    position: 'relative',
                    width: 24,
                    height: 12,
                    border: '1.6px solid rgba(255,255,255,.5)',
                    borderRadius: 3,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 1.5,
                      top: 1.5,
                      bottom: 1.5,
                      width: '78%',
                      background: '#fff',
                      borderRadius: 1.5,
                    }}
                  />
                </div>
                <div
                  style={{
                    width: 1.6,
                    height: 5,
                    background: 'rgba(255,255,255,.5)',
                    borderRadius: '0 1px 1px 0',
                  }}
                />
                <span style={{ fontSize: 11, marginLeft: 1 }}>87</span>
              </div>
            </div>
          </div>

          {/* header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 18px 12px' }}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
            <div style={{ fontSize: 21, fontWeight: 700, flex: 1 }}>acassiofrota</div>
            <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{ width: 4.5, height: 4.5, borderRadius: '50%', background: '#fff' }}
                />
              ))}
            </div>
          </div>

          {/* avatar + stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 18px 0' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/instagram/ig_avatar.png"
              alt=""
              style={{ width: 88, height: 88, borderRadius: '50%', flexShrink: 0 }}
            />
            <div
              style={{
                flex: 1,
                display: 'flex',
                justifyContent: 'space-around',
                textAlign: 'center',
                paddingLeft: 8,
              }}
            >
              {STATS.map((s) => (
                <div key={s.l}>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{s.n}</div>
                  <div style={{ fontSize: 14, color: '#dbdbdb', marginTop: 2 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* name + bio */}
          <div style={{ padding: '12px 18px 0', fontSize: 15, lineHeight: 1.42 }}>
            <div style={{ fontWeight: 700 }}>Acássio Frota | Lançamentos imobiliários</div>
            <div style={{ marginTop: 4 }}>🔑 | CRECI-SC 62193-F</div>
            <div>🚀 | Lançamentos imobiliários e rentabilidade Short Stay</div>
            <div>
              ⭐ | Anfitrião: <span style={{ color: '#5b9bd5' }}>@easy.shortstay</span>{' '}
              <span style={{ color: '#8e8e8e' }}>...mais</span>
            </div>
            <div
              style={{
                marginTop: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#5b9bd5',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5b9bd5" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
                <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
              </svg>
              <span>
                <span style={{ color: '#fff' }}>airbnb.com/h/studio-b2b</span> e 1 outro link
              </span>
            </div>
          </div>

          {/* whatsapp chips */}
          <div style={{ display: 'flex', gap: 8, padding: '14px 18px 0' }}>
            <WhatsAppChip />
            <WhatsAppChip />
          </div>

          {/* action buttons */}
          <div style={{ display: 'flex', gap: 7, padding: '12px 18px 0' }}>
            <div
              style={{
                flex: 1,
                background: '#4a5cf2',
                color: '#fff',
                textAlign: 'center',
                fontSize: 15,
                fontWeight: 600,
                padding: '9px 0',
                borderRadius: 9,
              }}
            >
              Seguir
            </div>
            <div
              style={{
                flex: 1,
                background: '#363636',
                color: '#fff',
                textAlign: 'center',
                fontSize: 15,
                fontWeight: 600,
                padding: '9px 0',
                borderRadius: 9,
              }}
            >
              Mensagem
            </div>
            <div
              style={{
                width: 46,
                background: '#363636',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 9,
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
                <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
                <path d="M19 8v6M22 11h-6" />
              </svg>
            </div>
          </div>

          {/* highlights */}
          <div style={{ overflow: 'hidden', padding: '16px 0 4px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/instagram/ig_highlights.png" alt="" style={{ display: 'block', width: '100%' }} />
          </div>

          {/* tab bar */}
          <div style={{ display: 'flex', borderTop: '.5px solid #262626', marginTop: 6 }}>
            <div
              style={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                padding: '11px 0 9px',
                borderBottom: '1.6px solid #fff',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="1.5" />
                <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
              </svg>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '11px 0 9px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8e8e8e" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <path d="M10 8.5v7l6-3.5-6-3.5z" fill="#8e8e8e" stroke="none" />
              </svg>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '11px 0 9px' }}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#8e8e8e"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 2l4 4-4 4" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <path d="M7 22l-4-4 4-4" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '11px 0 9px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8e8e8e" strokeWidth="2">
                <path d="M7 9a5 5 0 1 1 10 0c0 4-5 5-5 12-0-7-5-8-5-12z" />
                <circle cx="12" cy="9" r="1.6" />
              </svg>
            </div>
          </div>

          {/* feed (grid de fotos) — imagem alta, revelada pelo scroll */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/instagram/feed-instagram.png" alt="" style={{ display: 'block', width: '100%' }} />
        </div>

        {/* FRAME FÍSICO */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/instagram/Blue.png"
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            pointerEvents: 'none',
          }}
        />
      </Link>
    </div>
  )
}
