import { colors as quasarColors } from 'quasar'

// consts
const { rgbToHex, textToRgb } = quasarColors

export const colors = [
  '#1976D2',
  '#90CAF9',
  '#2962FF',
  '#004198',
  '#00C853',
  '#651FFF',
  '#26C6DA',
  '#1976D2',
  '#2196F3',
  '#536DFE',
  '#26A69A',
  '#3F51B5',
  '#43A047',
  '#7E57C2',
  '#8BC34A'
]

/*
 * No modo escuro as cores dos gráficos são misturadas com o fundo do conteúdo para ficarem mais suaves, já que as
 * cores cheias brilham demais sobre o fundo escuro. As linhas são finas e perdem mais destaque, então ficam com
 * mais cor do que as barras e as fatias.
 */
export const DARK_COLOR_WEIGHT = 0.55
export const DARK_LINE_COLOR_WEIGHT = 0.7

/**
 * Mistura a cor com o fundo, mantendo o tom.
 *
 * @param {string} color - cor em hexadecimal ou rgb.
 * @param {string} background - cor do fundo, em hexadecimal ou rgb.
 * @param {number} [weight=DARK_COLOR_WEIGHT] - quanto da cor é mantido, de 0 a 1.
 * @returns {string} cor em hexadecimal.
 *
 * @example
 * getSoftColor('#1976D2', '#18181B') // '#194c80'
 */
export function getSoftColor (color, background, weight = DARK_COLOR_WEIGHT) {
  const rgb = textToRgb(color)
  const backgroundRgb = textToRgb(background)

  return rgbToHex({
    r: Math.round(rgb.r * weight + backgroundRgb.r * (1 - weight)),
    g: Math.round(rgb.g * weight + backgroundRgb.g * (1 - weight)),
    b: Math.round(rgb.b * weight + backgroundRgb.b * (1 - weight))
  })
}
