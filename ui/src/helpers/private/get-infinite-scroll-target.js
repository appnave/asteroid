/**
 * Retorna o alvo do scroll do QInfiniteScroll.
 *
 * Precedência:
 * 1. Se maxHeight estiver definido, o próprio container do componente tem scroll, então ele é o alvo
 *    (inclusive dentro de overlay, já que o scroll acontece no container e não no drawer).
 * 2. Dentro de overlay, o alvo é o container do conteúdo do drawer.
 * 3. Caso contrário, undefined (o QInfiniteScroll escuta o scroll da janela).
 *
 * @param {Object} options
 * @param {HTMLElement|null} options.element container do componente.
 * @param {boolean} options.isOverlay se está dentro de um overlay.
 * @param {string} options.maxHeight altura máxima do container.
 * @returns {HTMLElement|string|undefined}
 */
export default function getInfiniteScrollTarget ({ element, isOverlay, maxHeight }) {
  if (maxHeight) return element

  if (isOverlay) return '.pv-layout-overlay-drawer__content'

  return undefined
}
