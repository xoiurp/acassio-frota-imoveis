# CLAUDE.md — Smolka Imóveis Website
## Instruções operacionais para Claude Code (Opus)

> Este arquivo é o documento de referência absoluto para a construção do site da Smolka Imóveis.
> Leia-o inteiro antes de executar qualquer comando. Não pule seções.

---

## 0. PROMPT INICIAL — cole isso no console do Claude Code

```
Você é um engenheiro frontend sênior e especialista em design de luxo. Seu trabalho é construir o site da Smolka Imóveis — imobiliária de alto padrão de Florianópolis/SC, 4× eleita melhor da cidade, com atuação em Jurerê Internacional e Balneário Camboriú.

Leia o arquivo CLAUDE.md na raiz do projeto. Ele contém todas as instruções de arquitetura, design system, componentes, animações e comportamentos esperados. Siga-o com precisão absoluta.

Comece pelo setup do projeto: Next.js 15 App Router + Tailwind CSS v4 + shadcn/ui + Framer Motion + GSAP. Depois implemente o design system (tokens CSS). Depois, página por página, seção por seção — nunca pule etapas.

Regra de ouro: cada componente deve parecer que foi desenhado por um designer de luxo europeu e desenvolvido por um engenheiro da Vercel. Sem atalhos, sem UI genérica, sem componentes "suficientes". Apenas excelência.

Antes de cada etapa, anuncie o que vai fazer. Após cada etapa, liste o que foi entregue e o que vem a seguir.
```

---

## 1. CONTEXTO DO CLIENTE

### Quem é a Smolka Imóveis

- Imobiliária de alto padrão sediada em Florianópolis, SC, Brasil
- **4× eleita melhor imobiliária de Florianópolis** (prêmio recorrente)
- **14 anos de mercado**
- Especialização em Jurerê Internacional, Balneário Camboriú, Sambaqui, Canasvieiras
- Atua no mercado com o **metro quadrado mais caro do Brasil** (Balneário Camboriú)
- Dois escritórios: Matriz (Centro, Florianópolis) e Smolka Jurerê
- **Founder/CEO:** Endrie Smolka — deve se tornar o rosto da marca (founder-led growth)
- Stack atual de backend: Nhost (PostgreSQL + storage S3 na AWS sa-east-1)
- Portfólio atual: imóveis de R$500.000 a R$7.500.000+

### O problema a resolver

O site atual (`smolkaimoveis.com.br`) não comunica o posicionamento de luxo da marca. Tem ~1.350 seguidores no Instagram contra 102K+ do principal concorrente (Guilherme Pilger/BC). O redesign deve fechar esse gap de percepção: a Smolka tem reputação offline de elite; o digital precisa refletir isso.

### Tom de voz e posicionamento

- **Conceito:** "Quiet Luxury Catarinense" — sofisticação internacional com enraizamento local
- **Não é:** Dubai exuberante, nem imobiliária genérica brasileira
- **É:** Marbella elegante + conhecimento local de quem vive em Florianópolis há décadas
- Headlines sempre conceituais, nunca funcionais. "Viver bem começa pela escolha certa." não "Encontre seu imóvel".

---

## 2. STACK TÉCNICO — OBRIGATÓRIO

### Setup inicial (execute nesta ordem exata)

```bash
# 1. Criar projeto Next.js 15 com App Router
npx create-next-app@latest smolka-imoveis \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd smolka-imoveis

# 2. Instalar shadcn/ui
npx shadcn@latest init
# Responder: Default style → Zinc → CSS variables → yes

# 3. Instalar componentes shadcn necessários
npx shadcn@latest add button input select dialog drawer badge separator

# 4. Instalar bibliotecas de animação
npm install framer-motion gsap @gsap/react

# 5. Instalar bibliotecas de UI
npm install embla-carousel-react embla-carousel-autoplay
npm install yet-another-react-lightbox
npm install react-leaflet leaflet
npm install @types/leaflet

# 6. Instalar utilitários
npm install nuqs clsx tailwind-merge
npm install @tanstack/react-query
npm install lucide-react

# 7. Fontes (next/font)
# Configurar no layout.tsx — não usar @import no CSS
```

### Versões mínimas exigidas

| Pacote | Versão mínima |
|--------|---------------|
| next | 15.x |
| react | 19.x |
| typescript | 5.x |
| tailwindcss | 4.x |
| framer-motion | 11.x |
| gsap | 3.12.x |
| shadcn/ui | latest |

### Estrutura de diretórios obrigatória

```
src/
├── app/
│   ├── layout.tsx              ← root layout com fontes e providers
│   ├── page.tsx                ← homepage
│   ├── busca/
│   │   └── page.tsx            ← página de busca com filtros
│   ├── imovel/
│   │   └── [slug]/
│   │       └── page.tsx        ← página de detalhe do imóvel
│   ├── sobre/
│   │   └── page.tsx            ← sobre a Smolka + Endrie Smolka
│   ├── regioes/
│   │   ├── jurere/page.tsx
│   │   ├── balneario-camboriu/page.tsx
│   │   └── florianopolis/page.tsx
│   └── contato/
│       └── page.tsx
├── components/
│   ├── ui/                     ← shadcn/ui components (não editar)
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── MobileMenu.tsx
│   ├── hero/
│   │   ├── HeroSection.tsx     ← efeito layered + texto rotativo
│   │   ├── HeroLayers.tsx      ← camadas de imagem (céu, imóvel, névoa)
│   │   └── SearchBar.tsx       ← barra de busca do hero
│   ├── property/
│   │   ├── PropertyCard.tsx    ← card com hover reveal
│   │   ├── PropertyGrid.tsx    ← grid responsivo
│   │   ├── PropertyGallery.tsx ← lightbox fullscreen
│   │   ├── PropertyMap.tsx     ← mapa Leaflet
│   │   └── PropertyFilters.tsx ← filtros com nuqs
│   ├── sections/
│   │   ├── FeaturedListings.tsx
│   │   ├── RegionsSection.tsx
│   │   ├── FounderSection.tsx
│   │   ├── TestimonialsSection.tsx
│   │   ├── AwardsSection.tsx
│   │   └── ContactSection.tsx
│   └── shared/
│       ├── AnimatedText.tsx    ← texto com scroll reveal
│       ├── ScrollReveal.tsx    ← wrapper GSAP ScrollTrigger
│       ├── WhatsAppButton.tsx
│       └── SectionLabel.tsx    ← label estilo "/ Florianópolis"
├── lib/
│   ├── utils.ts                ← cn() e helpers
│   ├── fonts.ts                ← configuração next/font
│   ├── gsap.ts                 ← setup GSAP + ScrollTrigger
│   └── properties.ts           ← tipos e dados mock de imóveis
├── styles/
│   └── globals.css             ← tokens CSS + Tailwind base
└── types/
    └── property.ts             ← TypeScript types
```

---

## 3. DESIGN SYSTEM — IMPLEMENTAR ANTES DE QUALQUER COMPONENTE

### 3.1 Tokens CSS — cole em `src/styles/globals.css`

```css
@import "tailwindcss";

@layer base {
  :root {
    /* Paleta principal */
    --color-primary:       #1A1A18;   /* carvão quente */
    --color-secondary:     #F5F0E8;   /* areia off-white */
    --color-accent:        #8B7355;   /* dourado terroso */
    --color-accent-light:  #C4A882;   /* dourado suave */
    --color-accent-dark:   #5C4A30;   /* dourado escuro */

    /* Texto */
    --color-text:          #2C2C2A;
    --color-text-muted:    #7A7A74;
    --color-text-light:    #A8A89F;

    /* Superfícies */
    --color-surface:       #FAFAF7;
    --color-surface-2:     #F0EBE1;
    --color-border:        #E2DDD4;
    --color-border-light:  #EDE9E0;

    /* Tipografia */
    --font-display:        var(--font-cormorant), Georgia, serif;
    --font-body:           var(--font-dm-sans), system-ui, sans-serif;

    /* Espaçamento base */
    --section-padding-y:   7.5rem;    /* 120px desktop */
    --section-padding-x:   2rem;

    /* Animações */
    --ease-luxury:         cubic-bezier(0.25, 0.1, 0.25, 1);
    --ease-reveal:         cubic-bezier(0.16, 1, 0.3, 1);
    --duration-fast:       200ms;
    --duration-base:       400ms;
    --duration-slow:       700ms;
    --duration-xslow:      1100ms;

    /* Bordas */
    --radius-sm:           2px;
    --radius-md:           4px;       /* padrão para cards de luxo */
    --radius-lg:           8px;
  }

  @media (max-width: 768px) {
    :root {
      --section-padding-y: 4rem;      /* 64px mobile */
      --section-padding-x: 1.25rem;
    }
  }

  html {
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    background-color: var(--color-secondary);
    color: var(--color-text);
    font-family: var(--font-body);
    font-size: 16px;
    line-height: 1.6;
  }

  /* Cursor personalizado (opcional, adicionar se não impactar performance) */
  ::selection {
    background: var(--color-accent);
    color: white;
  }
}

@layer utilities {
  .text-display { font-family: var(--font-display); }
  .ease-luxury  { transition-timing-function: var(--ease-luxury); }
  .ease-reveal  { transition-timing-function: var(--ease-reveal); }

  /* Animação sweep button */
  .btn-sweep {
    position: relative;
    overflow: hidden;
    z-index: 0;
  }
  .btn-sweep::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--color-accent-dark);
    transform: translateX(-101%);
    transition: transform 0.4s var(--ease-luxury);
    z-index: -1;
  }
  .btn-sweep:hover::before {
    transform: translateX(0);
  }
}
```

### 3.2 Fontes — `src/lib/fonts.ts`

```typescript
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'

export const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: true,
})

export const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
  preload: true,
})
```

### 3.3 Tailwind config — `tailwind.config.ts`

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary:      'var(--color-primary)',
        secondary:    'var(--color-secondary)',
        accent:       'var(--color-accent)',
        'accent-light': 'var(--color-accent-light)',
        surface:      'var(--color-surface)',
        border:       'var(--color-border)',
        muted:        'var(--color-text-muted)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        body:    'var(--font-body)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      transitionTimingFunction: {
        luxury: 'var(--ease-luxury)',
        reveal: 'var(--ease-reveal)',
      },
      transitionDuration: {
        fast:  '200ms',
        base:  '400ms',
        slow:  '700ms',
        xslow: '1100ms',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## 4. COMPONENTES — ESPECIFICAÇÕES DETALHADAS

### 4.1 HeroSection — O COMPONENTE MAIS IMPORTANTE

Referência visual: `findrealestate.com` hero com camadas de profundidade.

**Arquitetura de camadas (z-index de baixo para cima):**

```
z-0  → imagem de fundo (céu/paisagem de Florianópolis)
z-1  → imagem do imóvel principal (PNG com transparência ou foto editorial)
z-2  → container do texto (headline rotativa + subtítulo)
z-3  → gradiente de neblina inferior (branco → transparente, bottom 0)
z-10 → névoa esquerda (PNG ou CSS blur)
z-10 → névoa direita (espelho, transform: scaleX(-1))
z-20 → navbar
```

**Efeito de texto — `background-clip: text`:**

```tsx
// HeroLayers.tsx — implementação do efeito
'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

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
      setCurrentWord(prev => (prev + 1) % ROTATING_WORDS.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative w-full h-screen min-h-[680px] overflow-hidden">

      {/* Camada 0: fundo */}
      <Image
        src="/hero/sky-floripa.jpg"
        alt=""
        fill
        priority
        className="object-cover object-center"
        style={{ zIndex: 0 }}
      />

      {/* Camada 1: imóvel (PNG ou foto recortada) */}
      <Image
        src="/hero/imovel-jurere.png"
        alt=""
        fill
        priority
        className="object-contain object-bottom"
        style={{ zIndex: 1 }}
      />

      {/* Camada 2: texto com clip */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ zIndex: 2 }}
      >
        {/* SMOLKA — texto com imagem do imóvel como fill */}
        <h1
          className="font-display font-black text-[clamp(80px,18vw,220px)]
                     leading-none tracking-[-0.04em] select-none"
          style={{
            backgroundImage: 'url(/hero/imovel-jurere.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center 30%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          SMOLKA
        </h1>

        {/* Subtítulo outline */}
        <p
          className="font-display font-light text-[clamp(20px,4vw,52px)]
                     tracking-[0.2em] uppercase"
          style={{
            WebkitTextStroke: '1px rgba(255,255,255,0.5)',
            color: 'rgba(44,44,42,0.35)',
          }}
        >
          Imóveis
        </p>

        {/* Linha rotativa */}
        <div className="mt-8 h-8 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentWord}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0,  opacity: 1 }}
              exit={{   y: -20, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-body text-sm tracking-[0.15em] uppercase
                         text-white/70 text-center"
            >
              {ROTATING_WORDS[currentWord]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Search bar */}
        <HeroSearchBar className="mt-12" />
      </div>

      {/* Camada 3: gradiente de neblina inferior */}
      <div
        className="absolute bottom-0 left-0 right-0 h-48
                   bg-gradient-to-t from-[var(--color-secondary)] to-transparent"
        style={{ zIndex: 3 }}
      />

      {/* Camada névoa esquerda */}
      <Image
        src="/hero/mist-left.png"
        alt=""
        width={600}
        height={400}
        className="absolute bottom-0 left-0 pointer-events-none opacity-80"
        style={{ zIndex: 10 }}
      />

      {/* Camada névoa direita (espelhada) */}
      <Image
        src="/hero/mist-left.png"
        alt=""
        width={600}
        height={400}
        className="absolute bottom-0 right-0 pointer-events-none opacity-80"
        style={{ zIndex: 10, transform: 'scaleX(-1)' }}
      />

    </section>
  )
}
```

**IMPORTANTE sobre os assets do hero:**
- Se não houver PNG real com transparência, simular com `mix-blend-mode: multiply` em imagem JPG sobre fundo claro
- A névoa pode ser criada com CSS puro: `backdrop-filter: blur()` em div com `background: radial-gradient()`
- Nunca usar placeholder genérico no hero. Use foto real de Jurerê ou BC como background.

### 4.2 Navbar

```tsx
// Comportamento obrigatório:
// - transparent + texto branco quando no topo (sobre o hero)
// - background blur + texto escuro ao fazer scroll (threshold: 80px)
// - Sticky, não fixed — para não criar problemas de z-index
// - Logo: "SMOLKA" em DM Sans 600 + "IMÓVEIS" em DM Sans 300 tracking-widest

const navLinks = [
  { label: 'Imóveis',  href: '/busca' },
  { label: 'Regiões', href: '#regioes', submenu: [
    { label: 'Jurerê Internacional', href: '/regioes/jurere' },
    { label: 'Balneário Camboriú',   href: '/regioes/balneario-camboriu' },
    { label: 'Florianópolis',        href: '/regioes/florianopolis' },
  ]},
  { label: 'Sobre',    href: '/sobre' },
  { label: 'Contato',  href: '/contato' },
]

// CTA fixo no canto direito: botão WhatsApp
// "(48) 99940-9000" com ícone do WhatsApp
```

### 4.3 PropertyCard — hover reveal obrigatório

```tsx
// Estados visuais:
// DEFAULT: foto 3:2, badge de categoria (canto superior esquerdo),
//          localização abaixo da foto, preço em Cormorant SC

// HOVER (desktop):
// - foto faz zoom 1.04× (transform: scale(1.04), overflow: hidden no container)
// - overlay escuro semi-transparente aparece (opacity 0 → 0.4, bg black)
// - botão "Ver imóvel" aparece centralizado (y: 8px → 0, opacity 0 → 1)
// - preço migra para dentro do overlay em branco

// Atributos obrigatórios exibidos:
// dormitórios · banheiros · m² privativa · m² total (se diferente)

// Aspect ratio da imagem: sempre 3:2 (landscape) ou 4:5 (portrait)
// Border radius do card: var(--radius-md) = 4px
// Sombra: nenhuma no default, sutil no hover (não usar box-shadow pesado)

interface PropertyCardProps {
  id:          string
  slug:        string
  title:       string
  location:    string    // "Jurerê Internacional, Florianópolis - SC"
  price:       number    // em reais, sem formatação
  category:    string    // "Apartamento Garden" | "Cobertura" | "Casa" | ...
  bedrooms:    number
  bathrooms:   number
  areaPrivate: number    // m²
  images:      string[]  // array de URLs
  featured?:   boolean
}
```

### 4.4 RegionsSection — texto rotacionado 90°

Referência: Range Developments Group — divisão por região com texto lateral.

```tsx
// Layout: 2 cards lado a lado (desktop) / stack (mobile)
// Cada card ocupa 50vw no desktop, altura de 70vh
// Imagem full-bleed com overlay gradiente escuro no bottom
// Texto do bairro rotacionado 90° no lado esquerdo do card
// (style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }})

const regions = [
  {
    name:        'Jurerê Internacional',
    shortName:   'JURERÊ',
    description: 'O bairro mais exclusivo de Florianópolis. Mansões, lifestyle praiano e o endereço preferido de quem chegou.',
    href:        '/regioes/jurere',
    image:       '/regions/jurere.jpg',
    stats:       { minPrice: 'R$ 2M', avgM2: 'R$ 28.000/m²' },
  },
  {
    name:        'Balneário Camboriú',
    shortName:   'BALNEÁRIO',
    description: 'O metro quadrado mais caro do Brasil. Arranha-céus recordistas, praias urbanas, destino de Neymar e Ronaldo.',
    href:        '/regioes/balneario-camboriu',
    image:       '/regions/bc.jpg',
    stats:       { minPrice: 'R$ 1.5M', avgM2: 'R$ 35.000/m²' },
  },
]
```

### 4.5 FounderSection — Endrie Smolka

```tsx
// Layout: foto editorial à esquerda (40%) + texto à direita (60%)
// Foto: P&B ou com cor suave, formato portrait 3:4
// Texto: headline em Cormorant Italic + corpo em DM Sans
// Incluir: 14 anos de mercado, 4× melhor de Floripa, filosofia pessoal

// Copy sugerido (ajustar com aprovação):
const founderContent = {
  label:     '/ Sobre Endrie Smolka',
  headline:  'Florianópolis não é apenas onde trabalho. É onde escolho viver.',
  body: `Há 14 anos acompanho famílias encontrando o lugar certo nesta ilha. 
         Aprendi que imóvel de luxo não se vende: se apresenta, se cuida, 
         se entrega com responsabilidade. Cada chave que entrego carrega 
         a reputação de quem a Smolka se tornou.`,
  stats: [
    { value: '14',  label: 'anos de mercado' },
    { value: '4×',  label: 'melhor de Floripa' },
    { value: '350+', label: 'imóveis entregues' },
  ],
}
```

### 4.6 AwardsSection

```tsx
// Visual: selo/badge grande centralizado + linha do tempo de premiações
// Não usar estrelas genéricas. Usar ícone de troféu ou medalha customizado em SVG.
// Cor do selo: dourado (#8B7355) sobre fundo areia (#F5F0E8)

const awards = [
  { year: '2024', title: '4× Melhor Imobiliária de Florianópolis' },
  { year: '2023', title: 'Melhor Imobiliária de Florianópolis' },
  { year: '2022', title: 'Melhor Imobiliária de Florianópolis' },
  { year: '2021', title: 'Melhor Imobiliária de Florianópolis' },
]
```

### 4.7 ContactSection

```tsx
// WhatsApp como CTA primário — número: (48) 99940-9000
// Link: https://wa.me/5548999409000?text=Olá,%20tenho%20interesse%20em%20um%20imóvel.

// Dois escritórios:
const offices = [
  {
    name:    'Smolka Matriz',
    address: 'Avenida Prefeito Osmar Cunha, 505, Centro, Florianópolis - SC',
    cep:     '88015-100',
    phone:   '(48) 3307-9001',
    whatsapp:'(48) 99940-9000',
    email:   'contato@smolkaimoveis.com.br',
  },
  {
    name:    'Smolka Jurerê',
    address: 'Rua dos Polvos, 92, Jurerê, Florianópolis - SC',
    cep:     '88053-565',
    phone:   '(48) 3500-0244',
    whatsapp:'(48) 99940-9000',
    email:   'contatojurere@smolkaimoveis.com.br',
  },
]
```

---

## 5. ANIMAÇÕES — IMPLEMENTAÇÃO GSAP + FRAMER MOTION

### 5.1 Setup GSAP — `src/lib/gsap.ts`

```typescript
'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export { gsap, ScrollTrigger }
```

### 5.2 ScrollReveal wrapper — `src/components/shared/ScrollReveal.tsx`

```tsx
'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { gsap } from '@/lib/gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

interface ScrollRevealProps {
  children:  ReactNode
  delay?:    number     // em segundos, default 0
  y?:        number     // pixels de deslocamento, default 32
  duration?: number     // em segundos, default 0.8
  className?: string
}

export function ScrollReveal({
  children,
  delay    = 0,
  y        = 32,
  duration = 0.8,
  className,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity:  1,
          y:        0,
          duration,
          delay,
          ease:     'power3.out',
          scrollTrigger: {
            trigger: el,
            start:   'top 85%',
            toggleActions: 'play none none none',
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [delay, y, duration])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
```

### 5.3 Stagger em grids de cards

```typescript
// Para animar PropertyGrid: cada card aparece com delay escalonado
// Usar em FeaturedListings.tsx

useEffect(() => {
  const cards = gsap.utils.toArray('.property-card')
  gsap.fromTo(
    cards,
    { opacity: 0, y: 40 },
    {
      opacity:  1,
      y:        0,
      duration: 0.7,
      stagger:  0.12,
      ease:     'power3.out',
      scrollTrigger: {
        trigger: '.property-grid',
        start:   'top 80%',
      },
    }
  )
}, [])
```

### 5.4 Navbar scroll behavior — Framer Motion

```tsx
// Detectar scroll para mudar aparência da navbar
const { scrollY } = useScroll()
const isScrolled = useTransform(scrollY, [0, 80], [false, true])

// Aplicar na navbar:
// scrolled=false → background: transparent, text: white
// scrolled=true  → background: rgba(245,240,232,0.92) + blur(12px), text: primary
```

---

## 6. PÁGINA DE BUSCA — FILTROS COM nuqs

```tsx
// src/app/busca/page.tsx
// Filtros persistem na URL para SEO e compartilhamento

import { useQueryState } from 'nuqs'

// Parâmetros de URL:
// ?tipo=Apartamento+Garden&regiao=jurere&preco_min=1000000&preco_max=5000000&quartos=3&ordem=recente

const [tipo,      setTipo]     = useQueryState('tipo')
const [regiao,    setRegiao]   = useQueryState('regiao')
const [precoMin,  setPrecoMin] = useQueryState('preco_min', { defaultValue: '' })
const [precoMax,  setPrecoMax] = useQueryState('preco_max', { defaultValue: '' })
const [quartos,   setQuartos]  = useQueryState('quartos')
const [ordem,     setOrdem]    = useQueryState('ordem', { defaultValue: 'recente' })

// Regiões disponíveis:
const regioes = [
  'Jurerê Internacional',
  'Balneário Camboriú',
  'Sambaqui',
  'Canasvieiras',
  'João Paulo',
  'Centro',
  'Outros',
]

// Tipos disponíveis:
const tipos = [
  'Apartamento',
  'Apartamento Garden',
  'Cobertura',
  'Casa',
  'Casa em Condomínio',
  'Terreno',
  'Hotel',
  'Pousada',
]
```

---

## 7. MOCK DATA — usar enquanto não há API real

```typescript
// src/lib/properties.ts

export type Property = {
  id:          string
  slug:        string
  title:       string
  description: string
  price:       number
  category:    string
  location:    string
  region:      string
  bedrooms:    number
  bathrooms:   number
  areaPrivate: number
  areaTotal?:  number
  images:      string[]
  featured:    boolean
  code:        string    // código Smolka ex: "7558"
  whatsappMsg: string    // mensagem pré-preenchida
}

export const MOCK_PROPERTIES: Property[] = [
  {
    id:          '1',
    slug:        'casa-jurere-internacional-4-suites',
    title:       'Casa em Jurerê Internacional — 4 suítes, mobiliada',
    description: 'Casa residencial à venda em Jurerê Internacional, área construída 436m², área do terreno 612m². 4 dormitórios sendo 4 suítes, mobiliada e equipada.',
    price:       5500000,
    category:    'Casa',
    location:    'Jurerê Internacional, Florianópolis - SC',
    region:      'jurere',
    bedrooms:    4,
    bathrooms:   5,
    areaPrivate: 436,
    areaTotal:   612,
    images:      ['/mock/jurere-1.jpg', '/mock/jurere-2.jpg'],
    featured:    true,
    code:        '3747',
    whatsappMsg: 'Olá! Tenho interesse na casa em Jurerê Internacional (código 3747). Podemos conversar?',
  },
  // adicionar mais 5-8 imóveis baseados nos dados reais do site atual
]
```

---

## 8. SEO E METADATA

```typescript
// src/app/layout.tsx — metadata global

export const metadata: Metadata = {
  title: {
    default:  'Smolka Imóveis — Imóveis de Luxo em Florianópolis e Balneário Camboriú',
    template: '%s | Smolka Imóveis',
  },
  description: '4× eleita melhor imobiliária de Florianópolis. Especialistas em Jurerê Internacional, Balneário Camboriú e imóveis de alto padrão em Santa Catarina.',
  keywords:    ['imóveis florianópolis', 'imóveis jurerê internacional', 'imóveis balneário camboriú', 'apartamento jurerê', 'casa jurerê', 'imobiliária florianópolis luxo'],
  openGraph: {
    type:   'website',
    locale: 'pt_BR',
    url:    'https://smolkaimoveis.com.br',
    siteName: 'Smolka Imóveis',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
  robots: {
    index:  true,
    follow: true,
  },
}

// Cada página de imóvel deve ter metadata dinâmica:
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const property = getPropertyBySlug(params.slug)
  return {
    title:       `${property.title} — R$ ${formatPrice(property.price)}`,
    description: property.description.slice(0, 155),
    openGraph: {
      images: [{ url: property.images[0] }],
    },
  }
}
```

---

## 9. REGRAS DE QUALIDADE — NÃO NEGOCIÁVEIS

### Código

1. **TypeScript strict** — zero `any`, zero `@ts-ignore`
2. **Nenhum `console.log`** no código entregue
3. **Comentários apenas quando necessário** — código deve se auto-documentar
4. **Server Components por padrão** — `'use client'` apenas quando estritamente necessário (event listeners, hooks de estado, animações)
5. **next/image** para todas as imagens — nunca `<img>` raw
6. **next/link** para todos os links internos — nunca `<a href>` para rotas internas

### Design

1. **Zero UI genérica** — cada componente deve ter caráter visual distinto
2. **Luxury não é quantidade** — mais espaço em branco, menos elementos
3. **Tipografia como design** — variar peso, tamanho e estilo cria hierarquia sem precisar de elementos decorativos
4. **Bordas radius máximo = 8px** — exceto para elementos circulares (avatar)
5. **Nunca centralizar tudo** — alinhamento à esquerda transmite sofisticação editorial
6. **Hover states sempre** — qualquer elemento clicável deve ter micro-interação
7. **Mobile first no CSS** — escrever para 375px, expandir com `md:` `lg:`

### Performance

1. **LCP < 2.5s** — hero image com `priority` no next/image
2. **Fontes com `display: swap`** — sem flash de texto invisível
3. **Animações apenas com `transform` e `opacity`** — nunca animar `width`, `height`, `top`, `left`
4. **will-change com moderação** — apenas em elementos com animação contínua
5. **Bundle size**: verificar com `next build` e `@next/bundle-analyzer`

### Acessibilidade

1. **Alt text em todas as imagens** — imagens decorativas: `alt=""`
2. **Foco visível** — nunca `outline: none` sem substituto
3. **Contraste mínimo 4.5:1** para texto normal, 3:1 para texto grande
4. **ARIA labels** em botões sem texto (ícones)
5. **Skip to content** link oculto no topo

---

## 10. CHECKLIST DE ENTREGA POR FASE

### Fase 1 — Setup e Design System (dia 1)
- [ ] Projeto criado com todas as dependências
- [ ] Tokens CSS implementados em globals.css
- [ ] Fontes Cormorant Garamond + DM Sans configuradas
- [ ] Tailwind config com tokens mapeados
- [ ] Estrutura de pastas criada
- [ ] Componentes shadcn/ui instalados e customizados
- [ ] Layout raiz (layout.tsx) com metadata global

### Fase 2 — Homepage (dias 2-3)
- [ ] HeroSection com efeito background-clip + texto rotativo
- [ ] Navbar com comportamento de scroll
- [ ] FeaturedListings com PropertyCard e hover reveal
- [ ] RegionsSection com texto 90° rotacionado
- [ ] FounderSection (Endrie Smolka)
- [ ] AwardsSection (4× melhor de Floripa)
- [ ] TestimonialsSection
- [ ] ContactSection com WhatsApp
- [ ] Footer completo com 2 endereços
- [ ] Scroll animations com GSAP em todas as seções

### Fase 3 — Busca e Filtros (dia 4)
- [ ] Página /busca com filtros via nuqs
- [ ] PropertyGrid responsivo
- [ ] Filtros de tipo, região, preço, quartos
- [ ] Ordenação (recente, preço asc/desc, m²)
- [ ] Página vazia e loading state

### Fase 4 — Detalhe do imóvel (dia 5)
- [ ] Página /imovel/[slug]
- [ ] Galeria com yet-another-react-lightbox
- [ ] Specs do imóvel (dormitórios, área, andar, etc.)
- [ ] Mapa com Leaflet (localização do bairro)
- [ ] CTA WhatsApp com mensagem pré-preenchida
- [ ] Imóveis similares (carrossel)

### Fase 5 — Páginas secundárias (dia 6)
- [ ] /sobre — história da Smolka + Endrie + equipe
- [ ] /regioes/jurere — Jurerê Internacional
- [ ] /regioes/balneario-camboriu — BC
- [ ] /contato — formulário + mapa + escritórios

### Fase 6 — QA e Otimização (dia 7)
- [ ] Lighthouse score ≥ 90 em todas as páginas
- [ ] Teste em 375px, 768px, 1280px, 1920px
- [ ] Teste de teclado (navegação por Tab)
- [ ] Meta tags Open Graph validadas
- [ ] Sitemap.xml gerado
- [ ] Robots.txt configurado
- [ ] next build sem erros ou warnings

---

## 11. ASSETS NECESSÁRIOS (solicitar ao cliente)

Antes de iniciar, confirmar com a Smolka:

```
/public/
├── hero/
│   ├── sky-floripa.jpg         ← foto aérea do céu/paisagem de Floripa
│   ├── imovel-jurere.png       ← foto editorial de imóvel (PNG ou JPG)
│   └── mist.png                ← névoa/fumaça com transparência (opcional)
├── regions/
│   ├── jurere.jpg              ← foto aérea de Jurerê Internacional
│   └── bc.jpg                  ← foto de Balneário Camboriú
├── founder/
│   └── endrie-smolka.jpg       ← foto editorial do Endrie (portrait)
├── logo/
│   ├── smolka-logo.svg         ← logo vetorial
│   └── smolka-logo-white.svg   ← versão branca para hero
├── og-image.jpg                ← 1200×630 para Open Graph
└── favicon.ico
```

**Se os assets não estiverem disponíveis:** usar imagens placeholder de alta qualidade de Florianópolis/Jurerê do Unsplash com query específica:
- Hero: `https://images.unsplash.com/photo-1464822759023-fed622ff2c3b` (vista aérea praias)
- Jurere: buscar "Jurerê Internacional" no Unsplash ou Pexels

---

## 12. REFERÊNCIAS VISUAIS RÁPIDAS

| Referência | URL | O que usar |
|---|---|---|
| FIND Real Estate | findrealestate.com | Hero em camadas, efeito background-clip:text |
| Range Developments | rangedevelopmentsgroup.com | Headline rotativa, texto 90°, mega menu, scroll anim |
| Drumelia Real Estate | drumelia.com | Modelo de imobiliária como empresa de conteúdo |
| Sotheby's Int. Realty | sothebysrealty.com | Elegância editorial, paleta navy + dourado |
| The Agency | theagencyre.com | Busca avançada, conversão de moeda, editorial |

---

## 13. CONTATOS E DADOS REAIS

```typescript
// Usar estes dados em todos os componentes

export const SMOLKA_DATA = {
  brand: {
    name:     'Smolka Imóveis',
    slogan:   '4× eleita melhor imobiliária de Florianópolis',
    creci:    'CRECI 7090 J',
    founded:  2010,   // aprox — confirmar com cliente
    awards:   4,
  },
  matriz: {
    name:    'Smolka Matriz',
    address: 'Avenida Prefeito Osmar Cunha, 505, Centro',
    city:    'Florianópolis - SC',
    cep:     '88015-100',
    phone:   '(48) 3307-9001',
    email:   'contato@smolkaimoveis.com.br',
  },
  jurere: {
    name:    'Smolka Jurerê',
    address: 'Rua dos Polvos, 92, Jurerê',
    city:    'Florianópolis - SC',
    cep:     '88053-565',
    phone:   '(48) 3500-0244',
    email:   'contatojurere@smolkaimoveis.com.br',
  },
  whatsapp: {
    number:  '5548999409000',
    default: 'Olá! Tenho interesse em imóveis da Smolka. Podemos conversar?',
    url:     (msg: string) =>
      `https://wa.me/5548999409000?text=${encodeURIComponent(msg)}`,
  },
  social: {
    instagram: 'https://instagram.com/smolkaimoveis',   // confirmar handle
    youtube:   '',   // confirmar se existe
    linkedin:  '',   // confirmar se existe
  },
}
```

---

## LEMBRE-SE — FILOSOFIA DO PROJETO

> Este não é um site de imobiliária comum. É o reposicionamento digital de uma marca que tem reputação de décadas e está prestes a se tornar referência nacional em conteúdo imobiliário de luxo.
>
> Cada decisão de design deve responder: **"Isso parece Jurerê Internacional ou parece OLX?"**
>
> Se a resposta for a segunda opção, refaça.
>
> O benchmark não é o mercado brasileiro. É Drumelia (Marbella), Range Developments (Dubai/Caribe) e FIND Real Estate (Nova York).
>
> Construa como se o Endrie Smolka fosse mostrar ao Ryan Serhant.
