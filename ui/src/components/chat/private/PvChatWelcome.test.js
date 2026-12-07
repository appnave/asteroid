import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import { Quasar, QIcon } from 'quasar'

import PvChatWelcome from './PvChatWelcome.vue'

const wrappers = []

afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
})

const shortcuts = [
  { title: 'Resumir vendas', icon: 'sym_r_bar_chart', description: 'Resumo do mês', prompt: 'Resuma as vendas do mês' },
  { title: 'Listar clientes', prompt: 'Liste os clientes' }
]

function createWrapper (props = {}, slots = {}) {
  const wrapper = mount(PvChatWelcome, {
    props: { title: 'Olá', subtitle: 'Como posso ajudar?', shortcuts, ...props },
    slots,
    global: { plugins: [[Quasar, { components: { QIcon } }]] }
  })

  wrappers.push(wrapper)

  return wrapper
}

describe('PvChatWelcome', () => {
  test('mostra título, subtítulo e o slot', () => {
    const wrapper = createWrapper({}, { default: '<div data-cy="slot-content">prompt</div>' })

    expect(wrapper.find('[data-cy="chat-welcome"]').exists()).toBe(true)
    expect(wrapper.find('[data-cy="chat-welcome-title"]').text()).toBe('Olá')
    expect(wrapper.text()).toContain('Como posso ajudar?')
    expect(wrapper.find('[data-cy="slot-content"]').exists()).toBe(true)
  })

  test('um botão por atalho, com título e descrição', () => {
    const wrapper = createWrapper()
    const buttons = wrapper.findAll('[data-cy="chat-shortcut"]')

    expect(buttons).toHaveLength(2)
    expect(buttons[0].element.tagName).toBe('BUTTON')
    expect(buttons[0].attributes('type')).toBe('button')
    expect(buttons[0].text()).toContain('Resumir vendas')
    expect(buttons[0].text()).toContain('Resumo do mês')
    expect(buttons[1].text()).toBe('Listar clientes')
  })

  test('clicar no atalho emite pick com o prompt', async () => {
    const wrapper = createWrapper()

    await wrapper.findAll('[data-cy="chat-shortcut"]')[1].trigger('click')

    expect(wrapper.emitted('pick')).toEqual([['Liste os clientes']])
  })

  test('sem atalhos não mostra a área de atalhos', () => {
    const wrapper = createWrapper({ shortcuts: [] })

    expect(wrapper.find('[data-cy="chat-shortcut"]').exists()).toBe(false)
    expect(wrapper.find('.pv-chat-shortcuts').exists()).toBe(false)
  })

  test('a tela inicial rola quando o conteúdo passa da altura', () => {
    const wrapper = createWrapper()
    const source = readFileSync('ui/src/components/chat/private/PvChatWelcome.vue', 'utf8')

    expect(wrapper.find('[data-cy="chat-welcome"]').classes()).toContain('pv-chat-welcome')
    expect(source).toMatch(/\.pv-chat-welcome\s*\{[^}]*overflow-y:\s*auto/)
  })

  test('título com text-h3 text-magic-ai e subtítulo com text-body1 text-grey-8', () => {
    const wrapper = createWrapper()
    const title = wrapper.find('[data-cy="chat-welcome-title"]')

    expect(title.element.tagName).toBe('H1')
    expect(title.classes()).toEqual(expect.arrayContaining(['text-h3', 'text-magic-ai']))
    expect(wrapper.find('p').classes()).toEqual(expect.arrayContaining(['text-body1', 'text-grey-8']))
  })

  test('atalho com ícone mostra q-icon text-primary; sem ícone, não mostra', () => {
    const wrapper = createWrapper()
    const buttons = wrapper.findAll('[data-cy="chat-shortcut"]')
    const icon = buttons[0].find('.q-icon')

    expect(icon.exists()).toBe(true)
    expect(icon.classes()).toContain('text-primary')
    expect(buttons[1].find('.q-icon').exists()).toBe(false)
  })

  test('atalho no estilo dos atalhos do QasWelcome', () => {
    const wrapper = createWrapper()
    const button = wrapper.find('[data-cy="chat-shortcut"]')

    expect(button.classes()).toEqual(expect.arrayContaining(['bg-white', 'rounded-borders', 'shadow-2']))
    expect(button.find('.text-subtitle1').text()).toBe('Resumir vendas')
    expect(button.find('.text-body2.text-grey-8').text()).toBe('Resumo do mês')
  })

  test('título legível sob forced-colors', () => {
    const source = readFileSync('ui/src/components/chat/private/PvChatWelcome.vue', 'utf8')

    expect(source).toMatch(/forced-colors:\s*active/)
    expect(source).toMatch(/-webkit-text-fill-color:\s*currentColor/)
    expect(source).toMatch(/color:\s*CanvasText/)
    expect(source).toMatch(/background:\s*none/)
  })

  test('foco visível do atalho mantém um outline distinto do hover', () => {
    const source = readFileSync('ui/src/components/chat/private/PvChatShortcuts.vue', 'utf8')
    const focusBlock = source.match(/&:focus-visible\s*\{([^}]*)\}/)[1]

    expect(source.match(/&:focus-visible/g)).toHaveLength(1)
    expect(focusBlock).toMatch(/outline:\s*2px solid var\(--q-primary\)/)
    expect(focusBlock).toMatch(/outline-offset:\s*2px/)
    expect(focusBlock).not.toMatch(/outline:\s*none/)
  })
})
