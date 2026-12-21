// Tags removidas junto com todo o conteúdo.
const blockedTagsList = [
  'base',
  'button',
  'embed',
  'form',
  'frame',
  'frameset',
  'iframe',
  'input',
  'link',
  'math',
  'meta',
  'noscript',
  'object',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea'
]

// Tags mantidas. As que não estão aqui nem em blockedTagsList são removidas, mas o conteúdo é preservado.
const allowedTagsList = [
  'a',
  'article',
  'b',
  'blockquote',
  'br',
  'code',
  'div',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'i',
  'img',
  'li',
  'ol',
  'p',
  'pre',
  's',
  'section',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'u',
  'ul'
]

// Únicos atributos mantidos por tag (style, class, id e eventos sempre são removidos).
const allowedAttributesMap = {
  a: ['href', 'title'],
  img: ['alt', 'src', 'title'],
  ol: ['start'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan']
}

// Classes utilitárias do DS aplicadas em cada tag.
const tagClassesMap = {
  a: ['text-primary', 'text-underline'],
  b: ['text-grey-10', 'text-weight-bold'],
  blockquote: ['border-grey', 'border-left', 'q-pl-md', 'text-grey-7'],
  code: ['bg-grey-2', 'q-px-xs', 'rounded-borders-sm', 'text-grey-10'],
  h1: ['text-grey-10', 'text-h4'],
  h2: ['text-grey-10', 'text-h5'],
  h3: ['text-grey-10', 'text-h6'],
  h4: ['text-grey-10', 'text-subtitle1'],
  h5: ['text-grey-10', 'text-subtitle2'],
  h6: ['text-grey-10', 'text-subtitle2'],
  pre: ['bg-grey-2', 'q-pa-md', 'rounded-borders', 'text-grey-10'],
  strong: ['text-grey-10', 'text-weight-bold'],
  th: ['text-grey-10', 'text-left', 'text-weight-bold']
}

const urlAttributesList = ['href', 'src']
const safeUrlRegex = /^(https?:|mailto:|tel:|\/(?!\/)|#)/i
const externalUrlRegex = /^https?:/i

/**
 * Sanitiza o HTML recebido (ex: vindo da API) e aplica as classes do Design System.
 *
 * Remove scripts, estilos inline, classes, eventos e URLs inseguras, mantendo
 * somente as tags e atributos permitidos.
 *
 * @param {string} html HTML a ser normalizado.
 * @returns {string} HTML seguro para ser usado com `v-html`.
 */
export default function getNormalizedHtml (html = '') {
  if (!html || typeof DOMParser === 'undefined') return ''

  const { body } = new DOMParser().parseFromString(html, 'text/html')

  sanitizeChildren(body)

  return body.innerHTML.trim()
}

function sanitizeChildren (parent) {
  for (const node of [...parent.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) continue

    // comentários e outros tipos de nó
    if (node.nodeType !== Node.ELEMENT_NODE) {
      node.remove()
      continue
    }

    const tag = node.tagName.toLowerCase()

    if (blockedTagsList.includes(tag)) {
      node.remove()
      continue
    }

    sanitizeChildren(node)

    if (!allowedTagsList.includes(tag)) {
      node.replaceWith(...node.childNodes)
      continue
    }

    sanitizeAttributes(node, tag)
    setClasses(node, tag)
  }
}

function sanitizeAttributes (element, tag) {
  const allowedAttributes = allowedAttributesMap[tag] || []

  for (const { name, value } of [...element.attributes]) {
    const isAllowed = allowedAttributes.includes(name)
    const isUnsafeUrl = urlAttributesList.includes(name) && !safeUrlRegex.test(value.trim())

    if (!isAllowed || isUnsafeUrl) {
      element.removeAttribute(name)
    }
  }

  if (tag === 'a' && externalUrlRegex.test(element.getAttribute('href') || '')) {
    element.setAttribute('target', '_blank')
    element.setAttribute('rel', 'noopener noreferrer')
  }

  if (tag === 'img' && !element.hasAttribute('src')) {
    element.remove()
  }
}

function setClasses (element, tag) {
  // código dentro de <pre> herda o visual do bloco
  const isCodeBlock = tag === 'code' && element.parentElement?.tagName === 'PRE'

  if (isCodeBlock || !tagClassesMap[tag]) return

  element.classList.add(...tagClassesMap[tag])
}
