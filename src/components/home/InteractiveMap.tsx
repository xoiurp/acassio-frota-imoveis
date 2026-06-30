'use client'

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Link from 'next/link'
import { ACASSIO } from '@/lib/constants'

/**
 * Mapa interativo de empreendimentos (pan + zoom + pins clicáveis).
 * Traduzido do design "Mapa Interativo.dc.html" (Claude Design), paleta clara
 * "Bruma Litorânea". Os pins são posicionados num mapa ilustrativo (coords x/y
 * de design, não geo real) — por isso a curadoria fica no próprio componente.
 */

type Emp = {
  title: string
  loc: string
  x: number
  y: number
  badge: string
  badgeBg: string
  badgeColor: string
  tint: string
  specs: string
  prefix: string
  price: string
  priceShort: string
}

const EMP: Emp[] = [
  { title: 'Aurora Jurerê', loc: 'Jurerê Internacional · SC', x: 845, y: 295, badge: 'LANÇAMENTO', badgeBg: '#182A33', badgeColor: '#fff', tint: 'linear-gradient(135deg,#aebccb,#74859a)', specs: '2–4 dorm · 124–286 m² · entrega 2028', prefix: 'a partir de ', price: 'R$ 2,4 mi', priceShort: 'a partir de R$ 2,4 mi' },
  { title: 'Casa em Jurerê', loc: 'Jurerê Internacional · SC', x: 935, y: 235, badge: 'EXCLUSIVO', badgeBg: '#1F4E5F', badgeColor: '#fff', tint: 'linear-gradient(135deg,#9fb6ad,#6f8f84)', specs: '4 suítes · 6 vagas · 480 m²', prefix: '', price: 'R$ 5,5 mi', priceShort: 'R$ 5,5 mi' },
  { title: 'Upside Beach Studios', loc: 'Ponta das Canas · SC', x: 1035, y: 195, badge: 'LANÇAMENTO', badgeBg: '#182A33', badgeColor: '#fff', tint: 'linear-gradient(135deg,#a8b4bf,#74828f)', specs: 'Studios · 17 m² · entrega 2028', prefix: 'a partir de ', price: 'R$ 216 mil', priceShort: 'a partir de R$ 216 mil' },
  { title: 'Jardim Padre Rohr', loc: 'Santo Antônio de Lisboa · SC', x: 770, y: 500, badge: 'FRENTE-MAR', badgeBg: '#fff', badgeColor: '#182A33', tint: 'linear-gradient(135deg,#b6c2c8,#84969e)', specs: '3 suítes · 2 vagas · 191 m²', prefix: '', price: 'R$ 1,37 mi', priceShort: 'R$ 1,37 mi' },
  { title: 'Reserva Campeche', loc: 'Campeche · SC', x: 1085, y: 800, badge: 'ALTO PADRÃO', badgeBg: '#fff', badgeColor: '#182A33', tint: 'linear-gradient(135deg,#aebfb4,#7f9a8c)', specs: '3 suítes · 2 vagas · 168 m²', prefix: '', price: 'R$ 1,9 mi', priceShort: 'R$ 1,9 mi' },
  { title: 'Jardim Forquilhas', loc: 'São José · SC', x: 430, y: 560, badge: 'CONDOMÍNIO', badgeBg: '#fff', badgeColor: '#182A33', tint: 'linear-gradient(135deg,#bdc4ad,#8f9b76)', specs: '2 suítes · 86–121 m² · lazer', prefix: 'a partir de ', price: 'R$ 430 mil', priceShort: 'a partir de R$ 430 mil' },
]

const LABELS: { x: number; y: number; text: string; size: number; color: string }[] = [
  { x: 1010, y: 150, text: 'PONTA DAS CANAS', size: 11, color: '#7c8790' },
  { x: 1015, y: 225, text: 'CANASVIEIRAS', size: 11, color: '#7c8790' },
  { x: 855, y: 300, text: 'JURERÊ', size: 12, color: '#5b6770' },
  { x: 735, y: 445, text: 'STO. ANTÔNIO', size: 11, color: '#7c8790' },
  { x: 905, y: 565, text: 'CENTRO', size: 12, color: '#5b6770' },
  { x: 1130, y: 645, text: 'LAGOA', size: 11, color: '#7c8790' },
  { x: 1075, y: 830, text: 'CAMPECHE', size: 11, color: '#7c8790' },
  { x: 330, y: 545, text: 'SÃO JOSÉ', size: 12, color: '#5b6770' },
  { x: 300, y: 120, text: 'CONTINENTE', size: 11, color: '#9aa3a6' },
]

const W = 1600
const H = 1100
const VW = 1180 // viewport de referência (desktop); o real é medido em runtime
const VH = 680
const MIN_SCALE = 0.72
const MAX_SCALE = 1.8

export function InteractiveMap() {
  const frameRef = useRef<HTMLDivElement>(null)
  const start = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const moved = useRef(false)
  // dimensões reais do frame (no mobile o frame encolhe via maxWidth:100%);
  // sem isso o clamp usava 1180 fixo e travava o pan p/ a direita no mobile.
  const vp = useRef({ w: VW, h: VH })
  const view = useRef({ tx: -210, ty: -230, scale: 1 })

  const [tx, setTx] = useState(-210)
  const [ty, setTy] = useState(-230)
  const [scale, setScale] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  function clamp(nx: number, ny: number, s: number): [number, number] {
    const { w: vw, h: vh } = vp.current
    const ws = W * s
    const hs = H * s
    const cx = ws <= vw ? (vw - ws) / 2 : Math.min(0, Math.max(vw - ws, nx))
    const cy = hs <= vh ? (vh - hs) / 2 : Math.min(0, Math.max(vh - hs, ny))
    return [cx, cy]
  }

  useEffect(() => {
    view.current = { tx, ty, scale }
  }, [tx, ty, scale])

  // mede o frame e re-encaixa a posição quando o tamanho muda (resize/mobile)
  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const measure = () => {
      vp.current = { w: el.clientWidth, h: el.clientHeight }
      const v = view.current
      const [nx, ny] = clamp(v.tx, v.ty, v.scale)
      setTx(nx)
      setTy(ny)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function zoomAt(ns: number, cx: number, cy: number) {
    const s0 = scale
    const target = Math.min(MAX_SCALE, Math.max(MIN_SCALE, ns))
    let nx = cx - (cx - tx) * (target / s0)
    let ny = cy - (cy - ty) * (target / s0)
    ;[nx, ny] = clamp(nx, ny, target)
    setScale(target)
    setTx(nx)
    setTy(ny)
  }

  // Wheel precisa de preventDefault → listener nativo não-passivo.
  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAt(scale + (e.deltaY < 0 ? 0.12 : -0.12), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    start.current = { x: e.clientX, y: e.clientY, tx, ty }
    moved.current = false
    setDragging(true)
  }
  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return
    const dx = e.clientX - start.current.x
    const dy = e.clientY - start.current.y
    if (Math.hypot(dx, dy) > 4) moved.current = true
    const [nx, ny] = clamp(start.current.tx + dx, start.current.ty + dy, scale)
    setTx(nx)
    setTy(ny)
  }
  function onUp() {
    if (dragging) setDragging(false)
  }

  function selectPin(i: number) {
    if (moved.current) return
    const p = EMP[i]
    const [nx, ny] = clamp(vp.current.w * 0.34 - p.x * scale, vp.current.h * 0.46 - p.y * scale, scale)
    setSelected(i)
    setTx(nx)
    setTy(ny)
  }

  const sel = selected !== null ? EMP[selected] : null

  return (
    <section style={{ padding: '40px clamp(20px, 5vw, 48px)', background: 'var(--bg)', color: 'var(--ink)' }}>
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

      <div
        ref={frameRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        style={{
          position: 'relative',
          width: 1180,
          maxWidth: '100%',
          height: 680,
          margin: '0 auto',
          borderRadius: 18,
          overflow: 'hidden',
          border: '1px solid #D0DADA',
          boxShadow: '0 30px 70px rgba(24,42,51,0.18)',
          background: 'linear-gradient(160deg,#D7E4E4,#C2D3D3)',
          cursor: dragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {/* WORLD */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: W,
            height: H,
            transformOrigin: '0 0',
            transform: `translate(${tx}px,${ty}px) scale(${scale})`,
            transition: dragging ? 'none' : 'transform .5s cubic-bezier(.2,.7,.2,1)',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg,rgba(24,42,51,.05) 0 1px,transparent 1px 46px),repeating-linear-gradient(90deg,rgba(24,42,51,.05) 0 1px,transparent 1px 46px)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 50% at 70% 40%,rgba(255,255,255,.25),transparent 70%)' }} />

          {/* mainland */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: 560, height: 1100, background: 'linear-gradient(120deg,#E9EBE0,#DFE3D6)', clipPath: 'polygon(0 0,520px 0,470px 180px,545px 360px,470px 560px,560px 760px,470px 980px,540px 1100px,0 1100px)', boxShadow: 'inset -2px 0 0 rgba(31,78,95,.12)' }} />
          {/* island */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1320, height: 1050, background: 'linear-gradient(135deg,#ECEEE3,#E0E4D6)', clipPath: 'polygon(760px 150px,1010px 120px,1190px 250px,1250px 520px,1150px 770px,1190px 950px,960px 1010px,775px 865px,720px 600px,700px 360px)', boxShadow: 'inset 0 0 0 1px rgba(31,78,95,.1)' }} />
          {/* bridge */}
          <div style={{ position: 'absolute', left: 520, top: 540, width: 215, height: 10, background: 'repeating-linear-gradient(90deg,#AD8246 0 8px,transparent 8px 14px)', transform: 'rotate(4deg)', borderRadius: 6, opacity: 0.7 }} />

          {/* labels */}
          {LABELS.map((l) => (
            <div key={l.text} style={{ position: 'absolute', left: l.x, top: l.y, font: `600 ${l.size}px monospace`, letterSpacing: '0.15em', color: l.color }}>
              {l.text}
            </div>
          ))}

          {/* pins */}
          {EMP.map((p, i) => {
            const isSel = i === selected
            return (
              <div
                key={p.title}
                onClick={() => selectPin(i)}
                style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%,-100%)', cursor: 'pointer', zIndex: isSel ? 30 : 10 }}
              >
                {isSel ? (
                  <div style={{ position: 'absolute', left: '50%', top: -13, width: 34, height: 34, borderRadius: '50%', background: 'rgba(173,130,70,.5)', animation: 'mapPulse 1.6s ease-out infinite' }} />
                ) : null}
                <div
                  className="map-pin"
                  style={{ position: 'relative', width: 28, height: 28, background: isSel ? '#AD8246' : '#1F4E5F', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 6px 14px rgba(24,42,51,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform .22s cubic-bezier(.2,.7,.2,1)' }}
                >
                  <span style={{ width: 9, height: 9, background: '#fff', borderRadius: '50%', transform: 'rotate(45deg)' }} />
                </div>
                {isSel ? (
                  <div style={{ position: 'absolute', left: '50%', top: 34, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: '#fff', border: '1px solid #DDE2E2', borderRadius: 8, padding: '7px 12px', boxShadow: '0 8px 20px rgba(24,42,51,.18)' }}>
                    <div style={{ font: '700 11px sans-serif', color: '#182A33' }}>{p.title}</div>
                    <div style={{ font: '600 11px sans-serif', color: '#1F4E5F', marginTop: 1 }}>{p.priceShort}</div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>

        {/* HINT */}
        <div style={{ position: 'absolute', left: 18, top: 18, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.85)', backdropFilter: 'blur(6px)', border: '1px solid #DDE2E2', borderRadius: 30, padding: '8px 14px', font: '600 11px sans-serif', color: '#5b6770', pointerEvents: 'none' }}>
          ✥ Arraste para navegar
        </div>

        {/* ZOOM */}
        <div style={{ position: 'absolute', right: 18, bottom: 18, display: 'flex', flexDirection: 'column', gap: 1, borderRadius: 10, overflow: 'hidden', border: '1px solid #DDE2E2', boxShadow: '0 8px 20px rgba(24,42,51,.14)' }}>
          <button type="button" onClick={() => zoomAt(scale + 0.2, VW / 2, VH / 2)} aria-label="Aproximar" style={{ width: 42, height: 42, background: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#1F4E5F', cursor: 'pointer' }}>
            +
          </button>
          <button type="button" onClick={() => zoomAt(scale - 0.2, VW / 2, VH / 2)} aria-label="Afastar" style={{ width: 42, height: 42, background: '#fff', border: 'none', borderTop: '1px solid #E8ECEC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#1F4E5F', cursor: 'pointer' }}>
            –
          </button>
        </div>

        {/* LEGEND */}
        <div style={{ position: 'absolute', left: 18, bottom: 18, display: 'flex', gap: 16, background: 'rgba(255,255,255,.85)', backdropFilter: 'blur(6px)', border: '1px solid #DDE2E2', borderRadius: 12, padding: '11px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, font: '600 11px sans-serif', color: '#5b6770' }}>
            <span style={{ width: 11, height: 11, background: '#1F4E5F', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)' }} />
            Empreendimento
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, font: '600 11px sans-serif', color: '#5b6770' }}>
            <span style={{ width: 11, height: 11, background: '#AD8246', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)' }} />
            Selecionado
          </div>
        </div>

        {/* SUMMARY CARD */}
        {sel ? (
          <div style={{ position: 'absolute', right: 18, top: 18, width: 322, background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 50px rgba(24,42,51,.28)', animation: 'mapCardIn .35s cubic-bezier(.2,.7,.2,1)' }}>
            <div style={{ position: 'relative', aspectRatio: '16/10', background: sel.tint }}>
              <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 2px,transparent 2px 11px)' }} />
              <span style={{ position: 'absolute', top: 12, left: 12, background: sel.badgeBg, color: sel.badgeColor, font: '700 9.5px sans-serif', letterSpacing: '0.1em', padding: '6px 12px', borderRadius: 30, border: sel.badgeBg === '#fff' ? '1px solid #DDE2E2' : 'none' }}>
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
                <span style={{ font: '500 11px sans-serif', color: '#8893a0' }}>{sel.prefix}</span>
                <span style={{ font: '700 22px sans-serif', color: '#1F4E5F' }}>{sel.price}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
                <Link
                  href={ACASSIO.whatsappUrl(`Olá Acássio! Tenho interesse no empreendimento ${sel.title} (${sel.loc}).`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#1F4E5F', color: '#fff', font: '700 13px sans-serif', padding: 13, borderRadius: 8, textDecoration: 'none' }}
                >
                  <span style={{ width: 14, height: 14, borderRadius: '50%', border: '1.5px solid #fff' }} />
                  WhatsApp
                </Link>
                <Link
                  href="/busca"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #DDE2E2', color: '#182A33', font: '600 13px sans-serif', padding: '13px 16px', borderRadius: 8, textDecoration: 'none' }}
                >
                  Detalhes
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
