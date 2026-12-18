import { describe, expect, it } from 'vitest'
import {
  chooseTopGalleryImages,
  extractLandingGalleryImages,
  extractLandingImages,
  hasUsableLandingGallery,
} from './gallery-images'
import type { PuckData } from './types'

const landingSemGaleria: PuckData = {
  content: [
    {
      type: 'HeroLancamento',
      props: { titulo: 'RISE', subtitulo: '', imageUrl: 'hero.jpg' },
    },
    { type: 'SobreEmpreendimento', props: { texto: 'x', bgImage: 'fundo.jpg' } },
    {
      type: 'Plantas',
      props: { titulo: 'Plantas', plantas: [{ url: 'planta.jpg', nome: 'Studio' }] },
    },
  ],
  root: {},
}

const landingComGaleria: PuckData = {
  content: [
    {
      type: 'HeroLancamento',
      props: { titulo: 'Upside', subtitulo: '', imageUrl: 'hero.jpg' },
    },
    {
      type: 'GaleriaRenders',
      props: {
        titulo: 'Galeria',
        imagens: [{ url: 'hero.jpg' }, { url: 'render.jpg' }, { url: '' }],
      },
    },
  ],
  root: {},
}

describe('extractLandingImages', () => {
  it('coleta hero, fundos e plantas sem duplicar', () => {
    expect(extractLandingImages(landingSemGaleria)).toEqual([
      'hero.jpg',
      'fundo.jpg',
      'planta.jpg',
    ])
    expect(extractLandingImages(landingComGaleria)).toEqual([
      'hero.jpg',
      'render.jpg',
    ])
  })

  it('tolera landing ausente ou vazia', () => {
    expect(extractLandingImages(null)).toEqual([])
    expect(extractLandingImages(undefined)).toEqual([])
    expect(extractLandingImages({ content: [], root: {} })).toEqual([])
  })
})

describe('chooseTopGalleryImages', () => {
  it('complementa o topo com a landing quando ela tem mais fotos, sem duplicar', () => {
    // caso RISE/Regency/Ibiza/Upside: 1 foto no cadastro, várias na landing
    expect(
      chooseTopGalleryImages(['capa.jpg'], extractLandingGalleryImages(landingComGaleria)),
    ).toEqual(['capa.jpg', 'hero.jpg', 'render.jpg'])
    expect(chooseTopGalleryImages(['hero.jpg'], ['hero.jpg', 'render.jpg'])).toEqual([
      'hero.jpg',
      'render.jpg',
    ])
  })

  it('mantém o cadastro quando ele já tem mais fotos que a landing', () => {
    const detalhe = ['1.jpg', '2.jpg', '3.jpg']
    expect(chooseTopGalleryImages(detalhe, ['1.jpg', '2.jpg'])).toEqual(detalhe)
    expect(chooseTopGalleryImages(detalhe, [])).toEqual(detalhe)
  })
})

describe('hasUsableLandingGallery', () => {
  it('detecta bloco de galeria com imagem', () => {
    expect(hasUsableLandingGallery(landingComGaleria)).toBe(true)
  })

  it('landing sem bloco ou com bloco vazio não tem galeria própria', () => {
    expect(hasUsableLandingGallery(landingSemGaleria)).toBe(false)
    expect(
      hasUsableLandingGallery({
        content: [
          { type: 'GaleriaRenders', props: { titulo: 'G', imagens: [{ url: '' }] } },
        ],
        root: {},
      }),
    ).toBe(false)
    expect(hasUsableLandingGallery(null)).toBe(false)
  })
})
