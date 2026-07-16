'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageSquareText, Send, X } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

type ChatMessage = { role: 'user' | 'model'; text: string }

const QUICK_QUESTIONS = [
  'Quero conhecer os lançamentos',
  'Quero investir em short stay',
  'Procuro um imóvel para morar',
  'Como funciona a alavancagem patrimonial?',
]

const GREETING: ChatMessage = {
  role: 'model',
  text: 'Olá! Sou o assistente do Acássio Frota. Posso te ajudar com lançamentos, investimento ou o imóvel ideal para morar em Florianópolis. Como posso ajudar?',
}

/** Bubble flutuante de pré-atendimento (Gemini via /api/chat) com handoff pro WhatsApp. */
export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading, open])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    const next: ChatMessage[] = [...messages, { role: 'user', text: trimmed }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // o greeting é só visual; a API só aceita histórico começando no usuário
        body: JSON.stringify({ messages: next.slice(1) }),
      })
      const data = (await res.json()) as { reply?: string; error?: string }
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text:
            data.reply ??
            data.error ??
            'Não consegui responder agora. Me chama no WhatsApp pelo botão abaixo!',
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Estou fora do ar no momento. Me chama no WhatsApp pelo botão abaixo!' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const showQuick = messages.length === 1

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat de pré-atendimento"
          style={{
            position: 'fixed',
            bottom: 156,
            right: 20,
            zIndex: 60,
            width: 'min(370px, calc(100vw - 32px))',
            height: 'min(540px, calc(100vh - 190px))',
            display: 'flex',
            flexDirection: 'column',
            background: '#fff',
            borderRadius: 14,
            border: '1px solid var(--line)',
            boxShadow: '0 18px 48px rgba(16,25,30,0.28)',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '14px 16px',
              background: 'var(--ink)',
              color: '#fff',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-cormorant)', fontSize: 19, fontWeight: 600 }}>
                Frota Imóveis
              </div>
              <div style={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.65)' }}>
                Pré-atendimento · responde na hora
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Fechar chat"
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.8)',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Mensagens */}
          <div ref={listRef} style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    padding: '10px 13px',
                    borderRadius: m.role === 'user' ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
                    background: m.role === 'user' ? 'var(--ink)' : 'var(--surface-2, #F4F6F6)',
                    border: m.role === 'user' ? 'none' : '1px solid var(--line)',
                    color: m.role === 'user' ? '#fff' : 'var(--ink)',
                    font: "400 14px/1.55 'Hanken Grotesk', sans-serif",
                    whiteSpace: 'pre-line',
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {showQuick && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 999,
                      border: '1px solid var(--gold)',
                      background: '#fff',
                      color: 'var(--gold)',
                      font: "600 12.5px 'Hanken Grotesk', sans-serif",
                      cursor: 'pointer',
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div
                style={{
                  font: "400 13px 'Hanken Grotesk', sans-serif",
                  color: 'var(--muted-2, #76828A)',
                }}
              >
                Digitando…
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            style={{
              display: 'flex',
              gap: 8,
              padding: '10px 12px',
              borderTop: '1px solid var(--line)',
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escreva sua mensagem…"
              aria-label="Sua mensagem"
              maxLength={1000}
              style={{
                flex: 1,
                border: '1px solid var(--line)',
                borderRadius: 999,
                padding: '10px 15px',
                font: "400 14px 'Hanken Grotesk', sans-serif",
                outline: 'none',
                color: 'var(--ink)',
              }}
            />
            <button
              type="submit"
              disabled={loading || input.trim() === ''}
              aria-label="Enviar mensagem"
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                border: 'none',
                background: 'var(--gold)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                opacity: loading || input.trim() === '' ? 0.5 : 1,
              }}
            >
              <Send size={17} />
            </button>
          </form>

          {/* Handoff WhatsApp */}
          <a
            href={ACASSIO.whatsappUrl('Olá Acássio! Estava no chat do site e quero continuar o atendimento.')}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '12px 16px',
              background: '#25D366',
              color: '#fff',
              font: "600 13.5px 'Hanken Grotesk', sans-serif",
              textDecoration: 'none',
            }}
          >
            Falar no WhatsApp com o Acássio
          </a>
        </div>
      )}

      {/* Bubble (fica acima do botão verde do WhatsApp) */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Fechar chat de pré-atendimento' : 'Abrir chat de pré-atendimento'}
        style={{
          position: 'fixed',
          bottom: 88,
          right: 20,
          zIndex: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: 'none',
          background: 'var(--ink)',
          color: 'var(--gold-on-dark, #C79A52)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          cursor: 'pointer',
        }}
      >
        {open ? <X size={26} strokeWidth={2} /> : <MessageSquareText size={26} strokeWidth={2} />}
      </button>
    </>
  )
}
