/**
 * Garante que a aba ativa exista entre as abas disponíveis, caso contrário retorna a primeira.
 * Ex: abas customizadas sem "sent" e sem v-model:tab, o valor padrão "sent" não existe.
 *
 * @param {Object} options
 * @param {Array} options.tabs abas normalizadas.
 * @param {string} options.value valor atual da aba.
 * @returns {string}
 */
export default function getValidTab ({ tabs = [], value }) {
  const hasTab = tabs.some(tab => tab.value === value)

  return hasTab ? value : tabs[0]?.value
}
