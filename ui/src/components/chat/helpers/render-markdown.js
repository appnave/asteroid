import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

// HTML cru desligado: o conteúdo vem da IA e nunca deve virar HTML executável.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: true })

markdown.disable('image')

// Preserva a regra padrão de link e só acrescenta target/rel.
const defaultLinkOpen = markdown.renderer.rules.link_open || ((tokens, index, options, env, self) => {
  return self.renderToken(tokens, index, options)
})

markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
  tokens[index].attrSet('target', '_blank')
  tokens[index].attrSet('rel', 'noopener noreferrer')

  return defaultLinkOpen(tokens, index, options, env, self)
}

/**
 * Converte markdown em HTML já sanitizado.
 * Retorna '' para entrada vazia, não string ou ambiente sem `window`.
 */
export function renderMarkdown (text) {
  if (!text || typeof text !== 'string') return ''

  if (typeof window === 'undefined' || !DOMPurify.isSupported) return ''

  const html = markdown.render(text)

  return DOMPurify.sanitize(html, {
    ADD_ATTR: ['target', 'rel'],
    FORBID_TAGS: ['img']
  })
}
