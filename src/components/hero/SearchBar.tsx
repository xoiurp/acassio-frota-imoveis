'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ChevronDown } from 'lucide-react'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'

const PROPERTY_TYPES = listPropertyCategories().filter((category) =>
  ['apartamento', 'cobertura', 'casa', 'casa-em-condominio', 'terreno'].includes(category.slug),
)
const BEDROOM_OPTIONS = ['Qualquer', '1+', '2+', '3+', '4+', '5+']
const REGION_OPTIONS = listRegions().filter((region) =>
  ['jurere', 'balneario-camboriu', 'florianopolis', 'sambaqui'].includes(region.slug),
)

export function SearchBar() {
  const router = useRouter()
  const [tipo, setTipo] = useState('')
  const [quartos, setQuartos] = useState('Qualquer')
  const [regiao, setRegiao] = useState('')

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (tipo) params.set('tipo', tipo)
    if (quartos !== 'Qualquer') params.set('quartos', quartos.replace('+', ''))
    if (regiao) params.set('regiao', regiao)
    router.push(`/busca?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-md)] bg-white/10 p-3 backdrop-blur-md md:flex-row md:items-center md:gap-0 md:p-2">
      {/* Property Type */}
      <div className="relative flex-1 md:border-r md:border-white/10">
        <label className="block px-4 pb-1 font-body text-[10px] font-medium uppercase tracking-[0.15em] text-white/40">
          Tipo
        </label>
        <div className="relative">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full appearance-none bg-transparent px-4 py-1 font-body text-sm text-white outline-none cursor-pointer"
          >
            <option value="" className="text-[var(--color-smolka-text)]">
              Todos
            </option>
            {PROPERTY_TYPES.map((category) => (
              <option key={category.slug} value={category.slug} className="text-[var(--color-smolka-text)]">
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40 pointer-events-none" />
        </div>
      </div>

      {/* Bedrooms */}
      <div className="relative flex-1 md:border-r md:border-white/10">
        <label className="block px-4 pb-1 font-body text-[10px] font-medium uppercase tracking-[0.15em] text-white/40">
          Quartos
        </label>
        <div className="relative">
          <select
            value={quartos}
            onChange={(e) => setQuartos(e.target.value)}
            className="w-full appearance-none bg-transparent px-4 py-1 font-body text-sm text-white outline-none cursor-pointer"
          >
            {BEDROOM_OPTIONS.map((q) => (
              <option key={q} value={q} className="text-[var(--color-smolka-text)]">
                {q}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40 pointer-events-none" />
        </div>
      </div>

      {/* Region */}
      <div className="relative flex-1">
        <label className="block px-4 pb-1 font-body text-[10px] font-medium uppercase tracking-[0.15em] text-white/40">
          Região
        </label>
        <div className="relative">
          <select
            value={regiao}
            onChange={(e) => setRegiao(e.target.value)}
            className="w-full appearance-none bg-transparent px-4 py-1 font-body text-sm text-white outline-none cursor-pointer"
          >
            <option value="" className="text-[var(--color-smolka-text)]">
              Todas
            </option>
            {REGION_OPTIONS.map((region) => (
              <option key={region.slug} value={region.slug} className="text-[var(--color-smolka-text)]">
                {region.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40 pointer-events-none" />
        </div>
      </div>

      {/* Search Button */}
      <button
        onClick={handleSearch}
        className="flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-smolka-accent)] px-6 py-3 font-body text-sm font-medium text-white transition-all hover:bg-[var(--color-smolka-accent-dark)] md:ml-2 md:py-[18px]"
      >
        <Search className="h-4 w-4" />
        <span className="md:hidden">Buscar</span>
      </button>
    </div>
  )
}
