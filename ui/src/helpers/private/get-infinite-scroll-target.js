/**
 * Retorna o alvo do scroll do QInfiniteScroll.
 *
 * Precedência:
 * 1. Se maxHeight estiver definido, o próprio container do componente tem scroll, então ele é o alvo
 *    (inclusive dentro de overlay, já que o scroll acontece no container e não no drawer).
 *    É usado um seletor único (e não o elemento via ref) para que o alvo já exista na montagem do
 *    QInfiniteScroll, senão no modo reverse a janela seria rolada até o fim.
 * 2. Dentro de overlay, o alvo é o container do conteúdo do drawer.
 * 3. Caso contrário, undefined (o QInfiniteScroll escuta o scroll da janela).
 *
 * @param {Object} options
 * @param {string} options.selector seletor único do container do componente.
 * @param {boolean} options.isOverlay se está dentro de um overlay.
 * @param {string} options.maxHeight altura máxima do container.
 * @returns {string|undefined}
 */
export default function getInfiniteScrollTarget ({ selector, isOverlay, maxHeight }) {
  if (maxHeight) return selector

  if (isOverlay) return '.pv-layout-overlay-drawer__content'

  return undefined
}
