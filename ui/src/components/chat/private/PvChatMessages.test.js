import { mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import { Quasar, QIcon, QBtn, QSpinner, QSkeleton } from 'quasar'
import { nextTick, reactive } from 'vue'

import PvChatMessages from './PvChatMessages.vue'
import QasSkeleton from '../../skeleton/QasSkeleton.vue'
import PvChatMessage from './PvChatMessage.vue'

function createWrapper (props = {}) {
  return mount(PvChatMessages, {
    props,
    global: {
      plugins: [[Quasar, { components: { QIcon, QBtn, QSpinner, QSkeleton } }]]
    }
  })
}

const user = (id, text = 'oi') => ({ id, role: 'user', parts: [{ type: 'text', text }] })
const assistant = (id, text = 'olá', extra = {}) => ({ id, role: 'assistant', parts: [{ type: 'text', text }], ...extra })

function setGeometry (el, { scrollHeight = 1000, clientHeight = 400, scrollTop }) {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: scrollHeight })
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: clientHeight })
  el.scrollTop = scrollTop
}

describe('PvChatMessages', () => {
  test('mostra uma PvChatMessage por mensagem, com isLast só na última', () => {
    const wrapper = createWrapper({ messages: [user('1'), assistant('2')] })
    const items = wrapper.findAllComponents(PvChatMessage)

    expect(items).toHaveLength(2)
    expect(items[0].props('isLast')).toBe(false)
    expect(items[1].props('isLast')).toBe(true)
  })

  test('pensando segue isThinking', () => {
    const messages = [user('1')]

    expect(createWrapper({ messages, status: 'submitted' }).find('[data-cy="chat-thinking"]').exists()).toBe(true)
    expect(createWrapper({ messages, status: 'ready' }).find('[data-cy="chat-thinking"]').exists()).toBe(false)
  })

  test('loading mostra skeleton e esconde as mensagens', () => {
    const wrapper = createWrapper({ messages: [user('1')], loading: true })

    expect(wrapper.find('[data-cy="chat-messages-loading"]').exists()).toBe(true)
    expect(wrapper.findAllComponents(PvChatMessage)).toHaveLength(0)
  })

  test('carregando usa QasSkeleton', () => {
    const wrapper = createWrapper({ messages: [], loading: true })

    expect(wrapper.findAllComponents(QasSkeleton).length).toBeGreaterThan(0)
    expect(wrapper.findAllComponents(QSkeleton).every(item => item.classes().includes('qas-skeleton'))).toBe(true)
  })

  test('repassa retry e canRetry', async () => {
    const messages = [user('1'), assistant('2', 'parcial', { metadata: { finishReason: 'error' } })]
    const wrapper = createWrapper({ messages, status: 'error' })
    const item = wrapper.findAllComponents(PvChatMessage)[1]

    expect(item.props('canRetry')).toBe(true)

    item.vm.$emit('retry', '2')

    expect(wrapper.emitted('retry')[0]).toEqual(['2'])

    await wrapper.setProps({ canRetry: false })

    expect(wrapper.findAllComponents(PvChatMessage)[1].props('canRetry')).toBe(false)
  })

  test('rola sozinho quando está perto do fim', async () => {
    const wrapper = createWrapper({ messages: [user('1')] })
    const el = wrapper.element

    await nextTick() // deixa passar a rolagem da montagem

    setGeometry(el, { scrollTop: 560 })
    await wrapper.setProps({ messages: [user('1'), assistant('2')] })
    await nextTick()

    expect(el.scrollTop).toBe(1000)
  })

  test('rola quando o texto cresce em streaming', async () => {
    const messages = reactive([user('1'), assistant('2', 'a')])
    const wrapper = createWrapper({ messages })
    const el = wrapper.element

    await nextTick() // deixa passar a rolagem da montagem

    setGeometry(el, { scrollTop: 560 })
    messages[1].parts[0].text = 'abc'
    await nextTick()
    await nextTick()

    expect(el.scrollTop).toBe(1000)
  })

  test('rola para o fim ao montar com mensagens', async () => {
    const spy = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(1000)
    const wrapper = createWrapper({ messages: [user('1'), assistant('2')] })

    await nextTick()

    expect(wrapper.element.scrollTop).toBe(1000)

    spy.mockRestore()
  })

  test('rola para o fim quando o loading termina', async () => {
    const spy = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(1000)
    const wrapper = createWrapper({ messages: [user('1'), assistant('2')], loading: true })

    await nextTick()
    wrapper.element.scrollTop = 0
    await wrapper.setProps({ loading: false })
    await nextTick()

    expect(wrapper.element.scrollTop).toBe(1000)

    spy.mockRestore()
  })

  test('não rola quando a pessoa subiu', async () => {
    const wrapper = createWrapper({ messages: [user('1')] })
    const el = wrapper.element

    await nextTick() // deixa passar a rolagem da montagem

    setGeometry(el, { scrollTop: 100 })
    await wrapper.setProps({ messages: [user('1'), assistant('2')] })
    await nextTick()

    expect(el.scrollTop).toBe(100)
  })

  test('é uma região de log para o leitor de tela anunciar as respostas', () => {
    const wrapper = createWrapper({ messages: [user('1')] })
    const el = wrapper.get('[data-cy="chat-messages"]')

    expect(el.attributes('role')).toBe('log')
    expect(el.attributes('aria-live')).toBe('polite')
    expect(el.attributes('aria-label')).toBe('Mensagens da conversa')
  })

  test('aria-busy só durante o streaming e o loading', async () => {
    const wrapper = createWrapper({ messages: [user('1')], status: 'submitted' })
    const busy = () => wrapper.get('[data-cy="chat-messages"]').attributes('aria-busy')

    expect(busy()).toBe('false')

    await wrapper.setProps({ status: 'streaming' })
    expect(busy()).toBe('true')

    await wrapper.setProps({ status: 'ready' })
    expect(busy()).toBe('false')

    await wrapper.setProps({ loading: true })
    expect(busy()).toBe('true')
  })

  test('rola quando a última resposta ganha aviso de interrupção', async () => {
    const messages = reactive([user('1'), assistant('2', 'parcial')])
    const wrapper = createWrapper({ messages })
    const el = wrapper.element

    await nextTick() // deixa passar a rolagem da montagem

    setGeometry(el, { scrollTop: 560 })
    messages[1].metadata = { aborted: true }
    await nextTick()
    await nextTick()

    expect(el.scrollTop).toBe(1000)
  })

  test('não reage a mudanças em mensagens antigas (sem watch deep)', async () => {
    const tool = { type: 'tool-buscar', state: 'output-available', output: { rows: [1] } }
    const messages = reactive([user('1'), { id: '2', role: 'assistant', parts: [tool] }, user('3')])
    const wrapper = createWrapper({ messages })
    const el = wrapper.element

    await nextTick() // deixa passar a rolagem da montagem

    setGeometry(el, { scrollTop: 560 })
    messages[1].parts[0].output.rows.push(2)
    await nextTick()
    await nextTick()

    expect(el.scrollTop).toBe(560)
  })

  test('scrollToBottom() sempre rola', () => {
    const wrapper = createWrapper({ messages: [user('1')] })
    const el = wrapper.element

    setGeometry(el, { scrollTop: 100 })
    wrapper.vm.scrollToBottom()

    expect(el.scrollTop).toBe(1000)
  })
})
