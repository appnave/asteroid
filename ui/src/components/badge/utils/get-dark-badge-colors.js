import { colors } from 'quasar'

// consts
const { getPaletteColor, luminosity, textToRgb, rgbToHex } = colors

// cores neutras (cinzas, preto e branco) usam as cores do tema escuro.
const NEUTRAL_COLOR_PREFIXES = ['grey', 'black', 'white', 'dark']
const NEUTRAL_SATURATION = 0.12

const NEUTRAL_COLORS = {
  backgroundColor: 'var(--qas-disabled-background)',
  color: 'var(--qas-text-strong)'
}

// contraste mínimo do texto (WCAG AA para texto normal).
const MIN_CONTRAST = 4.5

// luminosidade do fundo e do texto, em HSL.
const BACKGROUND_LIGHTNESS = 0.2
const TEXT_LIGHTNESS = 0.74
const MAX_TEXT_LIGHTNESS = 0.95

// limites de saturação, para o fundo não ficar berrante e o texto não perder legibilidade.
const MAX_BACKGROUND_SATURATION = 0.5
const MAX_TEXT_SATURATION = 0.85

// cores já convertidas. O "getPaletteColor" lê a cor do DOM e força o navegador a recalcular o estilo da
// página, então cada cor é calculada uma única vez.
const cache = new Map()

/**
 * Converte uma cor do badge para a versão do modo escuro, mantendo o matiz: o fundo vira um tom escuro da
 * mesma cor e o texto um tom claro, sempre com contraste mínimo de 4,5:1 (WCAG AA).
 * Assim um badge amarelo continua amarelo no modo escuro, sem precisar de uma prop de cor específica.
 *
 * @param {string} color - cor do badge, da paleta do Quasar (ex.: "red-14", "positive") ou hexadecimal.
 * @returns {{ backgroundColor: string, color: string }}
 *
 * @example
 * getDarkBadgeColors('red-14') // { backgroundColor: '#4d1a1a', color: '#f58484' }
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
 * @returns {{ backgroundColor: string, color: string }}
 */
function convertColor (color) {
  if (hasNeutralName(color)) return NEUTRAL_COLORS

  const hex = color.startsWith('#') ? color : getPaletteColor(color)
  const { hue, saturation } = rgbToHsl(textToRgb(hex))

  if (saturation < NEUTRAL_SATURATION) return NEUTRAL_COLORS

  const textSaturation = Math.min(saturation, MAX_TEXT_SATURATION)
  const backgroundColor = hslToHex(hue, Math.min(saturation, MAX_BACKGROUND_SATURATION), BACKGROUND_LIGHTNESS)

  let textLightness = TEXT_LIGHTNESS
  let textColor = hslToHex(hue, textSaturation, textLightness)

  // clareia o texto até atingir o contraste mínimo.
  while (getContrast(textColor, backgroundColor) < MIN_CONTRAST && textLightness < MAX_TEXT_LIGHTNESS) {
    textLightness += 0.02
    textColor = hslToHex(hue, textSaturation, textLightness)
  }

  return {
    backgroundColor,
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
 * @param {{ r: number, g: number, b: number }} rgb
 * @returns {{ hue: number, saturation: number }} matiz em graus (0 a 360) e saturação de 0 a 1.
 */
function rgbToHsl ({ r, g, b }) {
  const [red, green, blue] = [r, g, b].map(value => value / 255)

  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const delta = max - min
  const lightness = (max + min) / 2

  if (!delta) return { hue: 0, saturation: 0 }

  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let hue = (red - green) / delta + 4

  if (max === red) {
    hue = (green - blue) / delta + (green < blue ? 6 : 0)
  } else if (max === green) {
    hue = (blue - red) / delta + 2
  }

  return {
    hue: hue * 60,
    saturation
  }
}

/**
 * @param {number} hue - matiz em graus (0 a 360).
 * @param {number} saturation - de 0 a 1.
 * @param {number} lightness - de 0 a 1.
 */
function hslToHex (hue, saturation, lightness) {
  const chroma = saturation * Math.min(lightness, 1 - lightness)

  const getChannel = offset => {
    const position = (offset + hue / 30) % 12
    const value = lightness - chroma * Math.max(-1, Math.min(position - 3, 9 - position, 1))

    return Math.round(value * 255)
  }

  return rgbToHex({ r: getChannel(0), g: getChannel(8), b: getChannel(4) })
}
