const safeProtocols = ['http:', 'https:']

/**
 * Verifica se a URL de um anexo é segura para ser usada em iframe, img ou link de download,
 * aceitando apenas http/https (ou caminhos relativos), evitando por exemplo "javascript:" e "data:".
 *
 * @param {string} url URL do arquivo.
 * @returns {boolean}
 */
export default function isSafeUrl (url = '') {
  if (!url) return false

  try {
    const { protocol } = new URL(url, window.location.origin)

    return safeProtocols.includes(protocol)
  } catch {
    return false
  }
}
