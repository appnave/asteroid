import { describe, it, expect } from 'vitest'

import getNormalizedHtml from './get-normalized-html.js'

function parse (html) {
  const element = document.createElement('div')

  element.innerHTML = getNormalizedHtml(html)

  return element
}

describe('getNormalizedHtml', () => {
  it('retorna string vazia quando não há HTML', () => {
    expect(getNormalizedHtml()).toBe('')
    expect(getNormalizedHtml('')).toBe('')
  })

  it('remove tags bloqueadas junto com o conteúdo', () => {
    const html = getNormalizedHtml('<p>texto</p><script>alert(1)</script><style>p{}</style><iframe src="x"></iframe>')

    expect(html).toBe('<p>texto</p>')
  })

  it('remove tags desconhecidas mantendo o conteúdo', () => {
    const element = parse('<p><font color="blue">azul</font></p>')

    expect(element.querySelector('font')).toBeNull()
    expect(element.textContent).toBe('azul')
  })

  it('remove comentários', () => {
    expect(getNormalizedHtml('<p>a<!-- comentário --></p>')).toBe('<p>a</p>')
  })

  it('remove style, class, id e eventos', () => {
    const paragraph = parse('<p id="x" class="y" style="color: red" onclick="alert(1)">texto</p>').querySelector('p')

    expect(paragraph.attributes).toHaveLength(0)
  })

  it('aplica as classes do DS nos títulos', () => {
    const element = parse('<h1>a</h1><h2>b</h2><h4>c</h4>')

    expect(element.querySelector('h1').className).toBe('text-grey-10 text-h4')
    expect(element.querySelector('h2').className).toBe('text-grey-10 text-h5')
    expect(element.querySelector('h4').className).toBe('text-grey-10 text-subtitle1')
  })

  it('não aplica o estilo de código inline em código dentro de <pre>', () => {
    const element = parse('<pre><code>bloco</code></pre><p><code>inline</code></p>')

    expect(element.querySelector('pre code').className).toBe('')
    expect(element.querySelector('p code').classList).toContain('bg-grey-2')
  })

  it('remove URLs inseguras dos links', () => {
    const link = parse('<a href="javascript:alert(1)">x</a>').querySelector('a')

    expect(link.hasAttribute('href')).toBe(false)
  })

  it('remove URLs relativas ao protocolo (//dominio.com) dos links', () => {
    const link = parse('<a href="//dominio.com">x</a>').querySelector('a')

    expect(link.hasAttribute('href')).toBe(false)
  })

  it('abre links externos em uma nova aba', () => {
    const link = parse('<a href="https://nave.com.br">x</a>').querySelector('a')

    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('mantém links internos na mesma aba', () => {
    const link = parse('<a href="/configuracoes">x</a>').querySelector('a')

    expect(link.getAttribute('href')).toBe('/configuracoes')
    expect(link.hasAttribute('target')).toBe(false)
  })

  it('remove imagens sem src seguro', () => {
    expect(getNormalizedHtml('<img src="javascript:alert(1)" onerror="alert(1)">')).toBe('')
  })
})
