'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { SearchBar } from './SearchBar'

const ROTATING_WORDS = [
  'em Jurerê Internacional.',
  'em Balneário Camboriú.',
  'com vista para o mar.',
  'com 14 anos de confiança.',
]

export function HeroSection() {
  const [currentWord, setCurrentWord] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % ROTATING_WORDS.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative w-full h-screen min-h-[680px] overflow-hidden">
      {/* Layer 0: Sky/landscape background */}
      <Image
        src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80"
        alt=""
        fill
        priority
        className="object-cover object-center"
        style={{ zIndex: 0 }}
      />

      {/* Layer 1: Dark overlay for contrast */}
      <div
        className="absolute inset-0 bg-[var(--color-smolka-primary)]/40"
        style={{ zIndex: 1 }}
      />

      {/* Layer 2: Text content */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6"
        style={{ zIndex: 2 }}
      >
        {/* SMOLKA — background-clip text effect */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold text-[clamp(72px,16vw,200px)] leading-none tracking-[-0.04em] select-none"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextStroke: '1px rgba(255,255,255,0.15)',
          }}
        >
          SMOLKA
        </motion.h1>

        {/* Subtitle — outline effect */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-light text-[clamp(18px,3.5vw,44px)] tracking-[0.2em] uppercase"
          style={{
            WebkitTextStroke: '1px rgba(255,255,255,0.5)',
            color: 'rgba(255,255,255,0.15)',
          }}
        >
          Imóveis
        </motion.p>

        {/* Rotating tagline */}
        <div className="mt-6 h-7 overflow-hidden md:mt-8">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentWord}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-body text-xs tracking-[0.15em] uppercase text-white/60 text-center md:text-sm"
            >
              O imóvel que você quer viver{' '}
              <span className="text-white/80">{ROTATING_WORDS[currentWord]}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 w-full max-w-3xl md:mt-14"
        >
          <SearchBar />
        </motion.div>
      </div>

      {/* Layer 3: Bottom gradient fade to secondary */}
      <div
        className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[var(--color-smolka-secondary)] to-transparent"
        style={{ zIndex: 3 }}
      />

      {/* Mist left — CSS radial gradient */}
      <div
        className="absolute bottom-0 left-0 h-64 w-96 pointer-events-none opacity-60"
        style={{
          zIndex: 4,
          background:
            'radial-gradient(ellipse at bottom left, rgba(245,240,232,0.5) 0%, transparent 70%)',
        }}
      />

      {/* Mist right — mirrored */}
      <div
        className="absolute bottom-0 right-0 h-64 w-96 pointer-events-none opacity-60"
        style={{
          zIndex: 4,
          background:
            'radial-gradient(ellipse at bottom right, rgba(245,240,232,0.5) 0%, transparent 70%)',
        }}
      />
    </section>
  )
}
