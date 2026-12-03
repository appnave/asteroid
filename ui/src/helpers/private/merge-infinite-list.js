/**
 * Junta a lista atual com a nova página retornada pela API.
 *
 * No modo reverse (estilo chat), a API retorna os itens do mais recente para o mais antigo,
 * então a página é invertida e inserida no início, mantendo a lista em ordem de exibição
 * (mais antigo no topo, mais recente no fim).
 *
 * @param {Object} options
 * @param {Array} options.list lista atual.
 * @param {Array} options.results nova página.
 * @param {boolean} options.reverse modo invertido.
 * @returns {Array}
 */
export default function mergeInfiniteList ({ list = [], results = [], reverse = false }) {
  if (!reverse) return [...list, ...results]

  return [...[...results].reverse(), ...list]
}
