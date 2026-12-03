import isSafeUrl from './is-safe-url.js'

const previewableExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']

/**
 * Verifica se o arquivo pode ser visualizado no QasDialogFilePreview (imagens e PDF).
 * Ignora a query string (ex: URLs assinadas do S3) e só aceita URLs seguras (http/https).
 *
 * @param {string} url URL do arquivo.
 * @returns {boolean}
 */
export default function isPreviewableFile (url = '') {
  if (!isSafeUrl(url)) return false

  const path = url.split('?')[0]
  const extension = path.includes('.') ? path.split('.').pop().toLowerCase() : ''

  return previewableExtensions.includes(extension)
}
