import { describe, expect, test } from 'vitest'
import { renderMarkdown } from './render-markdown.js'

function render (text) {
  const el = document.createElement('div')

  el.innerHTML = renderMarkdown(text)

  return el
}

describe('renderMarkdown', () => {
  test('renderiza negrito e lista', () => {
    const el = render('**a**\n\n- b')

    expect(el.querySelector('strong').textContent).toBe('a')
    expect(el.querySelector('li').textContent).toBe('b')
  })

  test('links abrem em nova aba', () => {
    const link = render('[x](https://exemplo.com)').querySelector('a')

    expect(link.target).toBe('_blank')
    expect(link.rel).toBe('noopener noreferrer')
  })

  test('não executa HTML', () => {
    const el = render('<img src=x onerror=alert(1)><script>alert(1)</script>')

    expect(el.querySelector('img')).toBeNull()
    expect(el.querySelector('script')).toBeNull()
    expect(el.querySelector('[onerror]')).toBeNull()
  })

  test('não renderiza imagem markdown', () => {
    expect(render('![a](https://exemplo.com/a.png)').querySelector('img')).toBeNull()
  })

  test('bloqueia javascript: em links', () => {
    expect(render('[x](javascript:alert(1))').querySelector('a[href^="javascript"]')).toBeNull()
  })

  test('markdown incompleto não quebra', () => {
    expect(typeof renderMarkdown('```js\nconst a = ')).toBe('string')
    expect(typeof renderMarkdown('| a | b |\n| -')).toBe('string')
  })

  test('entrada vazia ou inválida', () => {
    expect(renderMarkdown('')).toBe('')
    expect(renderMarkdown(null)).toBe('')
    expect(renderMarkdown(undefined)).toBe('')
    expect(renderMarkdown(42)).toBe('')
  })
})
