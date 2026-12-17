import { colors } from 'quasar'

// consts
const { getPaletteColor, luminosity, textToRgb, rgbToHex } = colors

// cores neutras (cinzas, preto e branco) usam as cores do tema escuro.
const NEUTRAL_COLOR_PREFIXES = ['grey', 'black', 'white', 'dark']
const NEUTRAL_SATURATION = 0.12

const NEUTRAL_COLORS = {
  backgroundColor: 'var(--qas-badge-neutral-background)',
  boxShadow: 'inset 0 0 0 1px var(--qas-badge-neutral-border)',
  color: 'var(--qas-text-strong)'
}

/*
 * cinza neutro com o mesmo brilho da superfície do modo escuro (--qas-surface: #18181b). É neutro, sem o toque
 * azulado da superfície, para a mistura não desviar o matiz da cor. Branco é a base do texto.
 */
const SURFACE_COLOR = { r: 24, g: 24, b: 24 }
const WHITE_COLOR = { r: 255, g: 255, b: 255 }

// quanto da cor original entra no fundo, na borda e no texto.
const BACKGROUND_WEIGHT = 0.28
const BORDER_WEIGHT = 0.5
const TEXT_WEIGHT = 0.3

// contraste mínimo do texto (WCAG AAA para texto normal).
const MIN_CONTRAST = 7

/*
 * cores já convertidas. O "getPaletteColor" lê a cor do DOM e força o navegador a recalcular o estilo da
 * página, então cada cor é calculada uma única vez.
 */
const cache = new Map()

/**
 * Converte uma cor do badge para a versão do modo escuro, no mesmo padrão do app.nave: o fundo mistura 28% da
 * cor com a superfície, a borda mistura 50% e o texto é um branco tingido da mesma cor, com contraste mínimo
 * de 7:1 (WCAG AAA). Assim um badge amarelo continua amarelo no modo escuro, sem fundo pastel claro.
 *
 * @param {string} color - cor do badge, da paleta do Quasar (ex.: "red-14", "positive") ou hexadecimal.
 * @returns {{ backgroundColor: string, boxShadow: string, color: string }}
 *
 * @example
 * getDarkBadgeColors('red-14') // { backgroundColor: '#4d1111', boxShadow: 'inset 0 0 0 1px #770c0c', color: '#f2b3b3' }
 */
export default function getDarkBadgeColors (color) {
  if (!cache.has(color)) {
    cache.set(color, convertColor(color))
  }

  return cache.get(color)
}

// functions
/**
 * @param {string} color
 * @returns {{ backgroundColor: string, boxShadow: string, color: string }}
 */
function convertColor (color) {
  if (hasNeutralName(color)) return NEUTRAL_COLORS

  const rgb = textToRgb(color.startsWith('#') ? color : getPaletteColor(color))

  if (getSaturation(rgb) < NEUTRAL_SATURATION) return NEUTRAL_COLORS

  const backgroundColor = rgbToHex(mix(rgb, SURFACE_COLOR, BACKGROUND_WEIGHT))

  let textWeight = TEXT_WEIGHT
  let textColor = rgbToHex(mix(rgb, WHITE_COLOR, textWeight))

  // aproxima o texto do branco até atingir o contraste mínimo.
  while (getContrast(textColor, backgroundColor) < MIN_CONTRAST && textWeight > 0) {
    textWeight = Math.max(textWeight - 0.05, 0)
    textColor = rgbToHex(mix(rgb, WHITE_COLOR, textWeight))
  }

  return {
    backgroundColor,
    boxShadow: `inset 0 0 0 1px ${rgbToHex(mix(rgb, SURFACE_COLOR, BORDER_WEIGHT))}`,
    color: textColor
  }
}

/**
 * Cinzas, preto e branco não têm matiz para manter. No modo escuro o Asteroid remapeia as classes de texto
 * cinza, então elas são identificadas pelo nome e não pela cor calculada.
 *
 * @param {string} color
 */
function hasNeutralName (color) {
  return NEUTRAL_COLOR_PREFIXES.some(prefix => color.startsWith(prefix))
}

/**
 * Razão de contraste entre duas cores, conforme o WCAG.
 *
 * @param {string} colorA
 * @param {string} colorB
 */
function getContrast (colorA, colorB) {
  const [lighter, darker] = [luminosity(colorA), luminosity(colorB)].sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Mistura duas cores RGB.
 *
 * @param {{ r: number, g: number, b: number }} color
 * @param {{ r: number, g: number, b: number }} base
 * @param {number} weight - quanto de "color" entra na mistura, de 0 a 1.
 */
function mix (color, base, weight) {
  const getChannel = channel => Math.round(color[channel] * weight + base[channel] * (1 - weight))

  return {
    r: getChannel('r'),
    g: getChannel('g'),
    b: getChannel('b')
  }
}

/**
 * Saturação da cor em HSL, de 0 a 1.
 *
 * @param {{ r: number, g: number, b: number }} rgb
 */
function getSaturation ({ r, g, b }) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  const lightness = (max + min) / 2

  if (max === min) return 0

  return lightness > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min)
}
