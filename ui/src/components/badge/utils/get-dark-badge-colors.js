import { colors } from 'quasar'

// consts
const { getPaletteColor, luminosity, textToRgb, rgbToHex } = colors

/*
 * Cinzas, preto e branco não têm matiz para manter e usam as cores neutras do tema. Os tons claros (grey-1 a
 * grey-5 e branco) viram um cinza escuro, e os tons escuros (grey-6 a grey-10 e preto) viram um cinza claro com
 * texto escuro, para "Vendido" (grey-10) e "Cancelado" (grey-4), por exemplo, continuarem diferentes.
 */
const NEUTRAL_COLOR_PREFIXES = ['grey', 'black', 'white', 'dark']
const STRONG_NEUTRAL_NAMES = ['black', 'dark']
const STRONG_NEUTRAL_MIN_STEP = 6
const NEUTRAL_SATURATION = 0.12

const NEUTRAL_COLORS = {
  backgroundColor: 'var(--qas-badge-neutral-background-color)',
  boxShadow: 'inset 0 0 0 1px var(--qas-badge-neutral-border)',
  color: 'var(--qas-text-strong)'
}

const STRONG_NEUTRAL_COLORS = {
  backgroundColor: 'var(--qas-badge-neutral-strong-background-color)',
  boxShadow: 'inset 0 0 0 1px var(--qas-badge-neutral-strong-border)',
  color: 'var(--qas-badge-neutral-strong-text)'
}

/*
 * Tom da família usado como referência de saturação. As cores claras da paleta (ex.: indigo-1) têm pouca
 * saturação e ficariam cinza ao escurecer, então a saturação vem do tom médio da família.
 */
const FAMILY_REFERENCE_STEP = 6

// claridade do fundo e da borda no modo escuro.
const BACKGROUND_LIGHTNESS = 0.2
const BACKGROUND_LIGHTNESS_RANGE = 0.04
const BORDER_LIGHTNESS = 0.34

// claridade inicial do texto, que aumenta até atingir o contraste mínimo.
const TEXT_LIGHTNESS = 0.82
const TEXT_LIGHTNESS_STEP = 0.02
const MAX_TEXT_LIGHTNESS = 0.98

// contraste mínimo do texto (WCAG AAA para texto normal).
const MIN_CONTRAST = 7

/*
 * cores já convertidas. O "getPaletteColor" lê a cor do DOM e força o navegador a recalcular o estilo da
 * página, então cada cor é calculada uma única vez.
 */
const cache = new Map()

/**
 * Converte uma cor do badge para a versão do modo escuro, mantendo o matiz da cor informada:
 * - o fundo e a borda são tons escuros da mesma cor, com a saturação da família (ex.: "indigo-1" usa a saturação
 *   do "indigo-6"), para as cores claras da paleta não virarem cinza;
 * - quanto mais forte a cor no tema claro, mais saturado o fundo, assim "red-2" e "red-14" continuam diferentes;
 * - o texto é um tom claro da mesma cor, com contraste mínimo de 7:1 (WCAG AAA).
 *
 * O "textColor" do badge não é usado no modo escuro, porque foi escolhido para o fundo do tema claro.
 *
 * @param {string} color - cor do badge, da paleta do Quasar (ex.: "red-14", "positive") ou hexadecimal.
 * @returns {{ backgroundColor: string, boxShadow: string, color: string }}
 *
 * @example
 * getDarkBadgeColors('indigo-1') // { backgroundColor: '#333648', boxShadow: 'inset 0 0 0 1px #464b67', color: '#c4cae8' }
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
  if (hasNeutralName(color)) return getNeutralColors(color)

  const rgb = textToRgb(getHex(color))
  const [hue, saturation, lightness] = rgbToHsl(rgb)

  if (saturation < NEUTRAL_SATURATION) {
    return lightness < 0.5 ? STRONG_NEUTRAL_COLORS : NEUTRAL_COLORS
  }

  const familySaturation = getFamilySaturation(color) ?? saturation

  // 0 para as cores mais claras da paleta (ex.: "red-1") e 1 para as mais fortes (ex.: "red-8").
  const strength = Math.min(Math.max((0.92 - lightness) / 0.45, 0), 1)

  const background = hslToRgb([
    hue,
    familySaturation * (0.35 + 0.25 * strength),
    BACKGROUND_LIGHTNESS + BACKGROUND_LIGHTNESS_RANGE * (1 - strength)
  ])

  const border = hslToRgb([hue, familySaturation * (0.4 + 0.3 * strength), BORDER_LIGHTNESS])

  const backgroundColor = rgbToHex(background)
  const textSaturation = Math.min(familySaturation * 0.9, 1)

  let textLightness = TEXT_LIGHTNESS
  let textColor = rgbToHex(hslToRgb([hue, textSaturation, textLightness]))

  // aproxima o texto do branco até atingir o contraste mínimo.
  while (getContrast(textColor, backgroundColor) < MIN_CONTRAST && textLightness < MAX_TEXT_LIGHTNESS) {
    textLightness = Math.min(textLightness + TEXT_LIGHTNESS_STEP, MAX_TEXT_LIGHTNESS)
    textColor = rgbToHex(hslToRgb([hue, textSaturation, textLightness]))
  }

  return {
    backgroundColor,
    boxShadow: `inset 0 0 0 1px ${rgbToHex(border)}`,
    color: textColor
  }
}

/**
 * @param {string} color
 */
function getHex (color) {
  return color.startsWith('#') ? color : getPaletteColor(color)
}

/**
 * Saturação do tom de referência da família da cor (ex.: "indigo-6" para "indigo-1"). Cores sem número, como
 * "primary" e as hexadecimais, não têm família.
 *
 * @param {string} color
 * @returns {number|undefined}
 */
function getFamilySaturation (color) {
  const [, family] = color.match(/^([a-z-]+)-\d+$/) || []

  if (!family) return

  return rgbToHsl(textToRgb(getPaletteColor(`${family}-${FAMILY_REFERENCE_STEP}`)))[1]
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
 * @param {string} color
 */
function getNeutralColors (color) {
  const [, step] = color.match(/^grey-(\d+)$/) || []
  const isStrong = STRONG_NEUTRAL_NAMES.includes(color) || Number(step) >= STRONG_NEUTRAL_MIN_STEP

  return isStrong ? STRONG_NEUTRAL_COLORS : NEUTRAL_COLORS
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
 * Converte RGB (0 a 255) para HSL, com matiz, saturação e claridade de 0 a 1.
 *
 * @param {{ r: number, g: number, b: number }} rgb
 * @returns {[number, number, number]}
 */
function rgbToHsl ({ r, g, b }) {
  const [red, green, blue] = [r / 255, g / 255, b / 255]
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2

  if (max === min) return [0, 0, lightness]

  const delta = max - min
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let hue = (red - green) / delta + 4

  if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0)
  if (max === green) hue = (blue - red) / delta + 2

  return [hue / 6, saturation, lightness]
}

/**
 * Converte HSL (valores de 0 a 1) para RGB (0 a 255).
 *
 * @param {[number, number, number]} hsl
 * @returns {{ r: number, g: number, b: number }}
 */
function hslToRgb ([hue, saturation, lightness]) {
  const amount = saturation * Math.min(lightness, 1 - lightness)

  function getChannel (offset) {
    const position = (offset + hue * 12) % 12

    return Math.round(255 * (lightness - amount * Math.max(-1, Math.min(position - 3, 9 - position, 1))))
  }

  return {
    r: getChannel(0),
    g: getChannel(8),
    b: getChannel(4)
  }
}
