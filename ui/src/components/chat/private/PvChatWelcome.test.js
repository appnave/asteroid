import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import { Quasar } from 'quasar'

import PvChatWelcome from './PvChatWelcome.vue'

const wrappers = []

afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
})

const shortcuts = [
  { title: 'Resumir vendas', description: 'Resumo do mês', prompt: 'Resuma as vendas do mês' },
  { title: 'Listar clientes', prompt: 'Liste os clientes' }
]

function createWrapper (props = {}, slots = {}) {
  const wrapper = mount(PvChatWelcome, {
    props: { title: 'Olá', subtitle: 'Como posso ajudar?', shortcuts, ...props },
    slots,
    global: { plugins: [Quasar] }
  })

  wrappers.push(wrapper)

  return wrapper
}

describe('PvChatWelcome', () => {
  test('mostra título, subtítulo e o slot', () => {
    const wrapper = createWrapper({}, { default: '<div data-test="slot-content">prompt</div>' })

    expect(wrapper.find('[data-test="chat-welcome"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="chat-welcome-title"]').text()).toBe('Olá')
    expect(wrapper.text()).toContain('Como posso ajudar?')
    expect(wrapper.find('[data-test="slot-content"]').exists()).toBe(true)
  })

  test('um botão por atalho, com título e descrição', () => {
    const wrapper = createWrapper()
    const buttons = wrapper.findAll('[data-test="chat-shortcut"]')

    expect(buttons).toHaveLength(2)
    expect(buttons[0].element.tagName).toBe('BUTTON')
    expect(buttons[0].attributes('type')).toBe('button')
    expect(buttons[0].text()).toContain('Resumir vendas')
    expect(buttons[0].text()).toContain('Resumo do mês')
    expect(buttons[1].text()).toBe('Listar clientes')
  })

  test('clicar no atalho emite pick com o prompt', async () => {
    const wrapper = createWrapper()

    await wrapper.findAll('[data-test="chat-shortcut"]')[1].trigger('click')

    expect(wrapper.emitted('pick')).toEqual([['Liste os clientes']])
  })

  test('sem atalhos não mostra a área de atalhos', () => {
    const wrapper = createWrapper({ shortcuts: [] })

    expect(wrapper.find('[data-test="chat-shortcut"]').exists()).toBe(false)
    expect(wrapper.find('.pv-chat-shortcuts').exists()).toBe(false)
  })

  test('a tela inicial rola quando o conteúdo passa da altura', () => {
    const wrapper = createWrapper()
    const source = readFileSync('ui/src/components/chat/private/PvChatWelcome.vue', 'utf8')

    expect(wrapper.find('[data-test="chat-welcome"]').classes()).toContain('pv-chat-welcome')
    expect(source).toMatch(/\.pv-chat-welcome\s*\{[^}]*overflow-y:\s*auto/)
  })
})
