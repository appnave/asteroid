import getDarkBadgeColors from './get-dark-badge-colors.js'

import { colors } from 'quasar'
import { describe, expect, it } from 'vitest'

const { luminosity, textToRgb } = colors

function getContrast (colorA, colorB) {
  const [lighter, darker] = [luminosity(colorA), luminosity(colorB)].sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

function getHue (hex) {
  const { r, g, b } = textToRgb(hex)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)

  if (max === r) return ((((g - b) / (max - min)) % 6) + 6) % 6 * 60
  if (max === g) return ((b - r) / (max - min) + 2) * 60

  return ((r - g) / (max - min) + 4) * 60
}

// cores usadas em badges de status nas aplicações: red-14, yellow-4, green-11, light-blue-2, purple-8
const statusColors = ['#d50000', '#fff176', '#b9f6ca', '#b3e5fc', '#7b1fa2']

describe('getDarkBadgeColors', () => {
  it.each(statusColors)('garante contraste mínimo de 7:1 (AAA) para %s', color => {
    const { backgroundColor, color: textColor } = getDarkBadgeColors(color)

    expect(getContrast(textColor, backgroundColor)).toBeGreaterThanOrEqual(7)
  })

  it.each(statusColors)('mantém o matiz de %s no fundo e no texto', color => {
    const { backgroundColor, color: textColor } = getDarkBadgeColors(color)
    const hue = getHue(color)

    expect(Math.abs(getHue(backgroundColor) - hue)).toBeLessThan(6)
    expect(Math.abs(getHue(textColor) - hue)).toBeLessThan(6)
  })

  it('usa o cinza neutro do tema para cinzas claros e branco', () => {
    const neutralColors = {
      backgroundColor: 'var(--qas-badge-neutral-background-color)',
      boxShadow: 'inset 0 0 0 1px var(--qas-badge-neutral-border)',
      color: 'var(--qas-text-strong)'
    }

    expect(getDarkBadgeColors('grey-4')).toEqual(neutralColors)
    expect(getDarkBadgeColors('white')).toEqual(neutralColors)
    expect(getDarkBadgeColors('#9e9e9e')).toEqual(neutralColors)
  })

  it('usa o cinza claro com texto escuro para cinzas escuros e preto', () => {
    const strongNeutralColors = {
      backgroundColor: 'var(--qas-badge-neutral-strong-background-color)',
      boxShadow: 'inset 0 0 0 1px var(--qas-badge-neutral-strong-border)',
      color: 'var(--qas-badge-neutral-strong-text)'
    }

    expect(getDarkBadgeColors('grey-10')).toEqual(strongNeutralColors)
    expect(getDarkBadgeColors('grey-6')).toEqual(strongNeutralColors)
    expect(getDarkBadgeColors('black')).toEqual(strongNeutralColors)
    expect(getDarkBadgeColors('#424242')).toEqual(strongNeutralColors)
  })

  it('mantém cor nas cores claras da paleta, sem virar cinza', () => {
    // indigo-1 e cyan-1, que antes ficavam com a saturação abaixo de 10% no fundo escuro.
    for (const color of ['#e8eaf6', '#e0f7fa']) {
      const { r, g, b } = textToRgb(getDarkBadgeColors(color).backgroundColor)

      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeGreaterThan(14)
    }
  })

  it('diferencia tons fortes e claros da mesma cor', () => {
    // red-2 (claro) e red-14 (forte)
    const light = textToRgb(getDarkBadgeColors('#ffcdd2').backgroundColor)
    const strong = textToRgb(getDarkBadgeColors('#d50000').backgroundColor)

    expect(light).not.toEqual(strong)
  })

  it('calcula cada cor uma única vez', () => {
    expect(getDarkBadgeColors('purple-6')).toBe(getDarkBadgeColors('purple-6'))
  })
})
