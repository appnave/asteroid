import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { Quasar, QBtn, QIcon, QInput, QItem, QItemSection, QList, QMenu, QSkeleton, QSpinner, Screen } from 'quasar'
import { nextTick } from 'vue'

import QasChat from './QasChat.vue'
import PvChatHistory from './private/PvChatHistory.vue'
import PvChatMessages from './private/PvChatMessages.vue'
import PvChatPrompt from './private/PvChatPrompt.vue'
import PvChatWelcome from './private/PvChatWelcome.vue'

const wrappers = []

afterEach(() => {
  Screen.lt.md = false
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
})

const user = (id, text = 'oi') => ({ id, role: 'user', parts: [{ type: 'text', text }] })
const assistant = (id, text = 'olá', metadata) => ({ id, role: 'assistant', parts: [{ type: 'text', text }], metadata })

const chats = [{ id: 'a', title: 'Conversa A', updatedAt: '2026-03-05T14:30:00' }]
const shortcuts = [{ title: 'Resumir', prompt: 'Resuma as vendas' }]

function createWrapper (props = {}) {
  const wrapper = mount(QasChat, {
    props: { chats, shortcuts, ...props },
    attachTo: document.body,
    global: {
      plugins: [[Quasar, { components: { QBtn, QIcon, QInput, QItem, QItemSection, QList, QMenu, QSkeleton, QSpinner } }]],
      stubs: { QasDialog: true }
    }
  })

  wrappers.push(wrapper)

  return wrapper
}

describe('QasChat', () => {
  // O app-extension não registra componentes vindos de node_modules: todo <qas-*> precisa de import explícito.
  test('todos os componentes do Asteroid usados estão importados', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const messages = [user('1'), assistant('2', 'parcial', { finishReason: 'error' })]

    createWrapper({ activeChatId: 'a', messages, status: 'error' })
    createWrapper({ chats: [] })

    const unresolved = warn.mock.calls.filter(([message]) => String(message).includes('Failed to resolve component'))

    expect(unresolved).toEqual([])

    warn.mockRestore()
  })

  test('sem conversa ativa e sem mensagens mostra a tela inicial com o campo', () => {
    const wrapper = createWrapper()

    expect(wrapper.findComponent(PvChatWelcome).exists()).toBe(true)
    expect(wrapper.find('[data-test="chat-conversation"]').exists()).toBe(false)
    expect(wrapper.findComponent(PvChatWelcome).findComponent(PvChatPrompt).exists()).toBe(true)
  })

  test('com conversa ativa e sem mensagens mostra a conversa vazia, não a tela inicial', () => {
    const wrapper = createWrapper({ activeChatId: 'a' })

    expect(wrapper.findComponent(PvChatWelcome).exists()).toBe(false)
    expect(wrapper.find('[data-test="chat-conversation"]').exists()).toBe(true)
    expect(wrapper.findComponent(PvChatPrompt).exists()).toBe(true)
  })

  test('com mensagens mostra a conversa', () => {
    const wrapper = createWrapper({ messages: [user('1')] })

    expect(wrapper.findComponent(PvChatWelcome).exists()).toBe(false)
    expect(wrapper.findComponent(PvChatMessages).props('messages')).toHaveLength(1)
  })

  test('enviar emite send e rola até o fim', async () => {
    const wrapper = createWrapper({ activeChatId: 'a', messages: [user('1')] })
    const container = wrapper.findComponent(PvChatMessages).element

    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 1000 })
    container.scrollTop = 0

    await wrapper.find('[data-test="chat-prompt-input"]').setValue('  olá  ')
    await wrapper.find('[data-test="chat-prompt-submit"]').trigger('click')
    await nextTick()
    await nextTick()

    expect(wrapper.emitted('send')).toEqual([['olá']])
    expect(container.scrollTop).toBe(1000)
  })

  test('atalho preenche o campo, não envia e foca', async () => {
    const wrapper = createWrapper()
    wrapper.findComponent(PvChatWelcome).vm.$emit('pick', 'Resuma as vendas')
    await nextTick()

    expect(wrapper.findComponent(PvChatPrompt).props('modelValue')).toBe('Resuma as vendas')
    expect(wrapper.emitted('send')).toBeUndefined()
    expect(document.activeElement).toBe(wrapper.find('[data-test="chat-prompt-input"]').element)
  })

  test('primeiro envio na tela inicial foca o campo da conversa', async () => {
    const wrapper = createWrapper()

    wrapper.findComponent(PvChatPrompt).vm.$emit('update:modelValue', 'pergunta')
    wrapper.findComponent(PvChatPrompt).vm.$emit('send', 'pergunta')
    await wrapper.setProps({ activeChatId: 'a', messages: [user('1', 'pergunta')] })
    await nextTick()
    await nextTick()

    expect(wrapper.emitted('send')).toEqual([['pergunta']])
    expect(wrapper.findComponent(PvChatWelcome).exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('[data-test="chat-prompt-input"]').element)
  })

  test('repassa stop, retry, new-chat, select-chat, rename-chat e delete-chat', async () => {
    const wrapper = createWrapper({ activeChatId: 'a', messages: [user('1')] })

    wrapper.findComponent(PvChatPrompt).vm.$emit('stop')
    wrapper.findComponent(PvChatMessages).vm.$emit('retry', 'm1')
    const history = wrapper.findComponent(PvChatHistory)

    history.vm.$emit('new-chat')
    history.vm.$emit('select-chat', 'a')
    history.vm.$emit('rename-chat', { id: 'a', title: 'Novo' })
    history.vm.$emit('delete-chat', 'a')

    expect(wrapper.emitted('stop')).toHaveLength(1)
    expect(wrapper.emitted('retry')).toEqual([['m1']])
    expect(wrapper.emitted('new-chat')).toHaveLength(1)
    expect(wrapper.emitted('select-chat')).toEqual([['a']])
    expect(wrapper.emitted('rename-chat')).toEqual([[{ id: 'a', title: 'Novo' }]])
    expect(wrapper.emitted('delete-chat')).toEqual([['a']])
  })

  test('notice chega ao campo na tela inicial e na conversa', async () => {
    const notice = { type: 'warning', message: 'Restam 3 perguntas hoje.' }
    const wrapper = createWrapper({ notice })

    expect(wrapper.findComponent(PvChatPrompt).props('notice')).toEqual(notice)

    await wrapper.setProps({ activeChatId: 'a' })

    expect(wrapper.findComponent(PvChatPrompt).props('notice')).toEqual(notice)
  })

  test('repassa loadingChats ao histórico e loadingMessages às mensagens', () => {
    const wrapper = createWrapper({ activeChatId: 'a', loadingChats: true, loadingMessages: true })

    expect(wrapper.findComponent(PvChatHistory).props('loading')).toBe(true)
    expect(wrapper.findComponent(PvChatMessages).props('loading')).toBe(true)
  })

  test('bloqueio esconde Tentar novamente', async () => {
    const messages = [user('1'), assistant('2', 'parcial', { finishReason: 'error' })]
    const wrapper = createWrapper({ activeChatId: 'a', messages, notice: { type: 'blocked', message: 'Limite' } })

    expect(wrapper.find('[data-test="chat-message-retry"]').exists()).toBe(false)

    await wrapper.setProps({ notice: { type: 'warning', message: 'Restam 3' } })

    expect(wrapper.find('[data-test="chat-message-retry"]').exists()).toBe(true)
  })

  test('notice com type inválido não quebra', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const messages = [user('1'), assistant('2', 'parcial', { finishReason: 'error' })]
    const wrapper = createWrapper({ activeChatId: 'a', messages, notice: { type: 'x', message: 'y' } })

    expect(warn).toHaveBeenCalled()
    expect(wrapper.findComponent(PvChatMessages).props('canRetry')).toBe(true)
    expect(wrapper.find('[data-test="chat-message-retry"]').exists()).toBe(true)

    warn.mockRestore()
  })

  test('celular: histórico escondido, botão Conversas abre e selecionar fecha', async () => {
    Screen.lt.md = true
    const wrapper = createWrapper({ activeChatId: 'a', messages: [user('1')] })

    expect(wrapper.findComponent(PvChatHistory).exists()).toBe(false)

    await wrapper.find('[data-test="chat-mobile-toggle"]').trigger('click')

    expect(wrapper.findComponent(PvChatHistory).exists()).toBe(true)

    wrapper.findComponent(PvChatHistory).vm.$emit('select-chat', 'a')
    await nextTick()

    expect(wrapper.emitted('select-chat')).toEqual([['a']])
    expect(wrapper.findComponent(PvChatHistory).exists()).toBe(false)
  })

  test('celular: clicar no fundo fecha o histórico', async () => {
    Screen.lt.md = true
    const wrapper = createWrapper({ activeChatId: 'a', messages: [user('1')] })

    await wrapper.find('[data-test="chat-mobile-toggle"]').trigger('click')
    await wrapper.find('[data-test="chat-mobile-backdrop"]').trigger('click')

    expect(wrapper.findComponent(PvChatHistory).exists()).toBe(false)
  })

  test('envio na tela inicial com resposta assíncrona do pai ainda foca o campo da conversa', async () => {
    const wrapper = createWrapper()

    wrapper.findComponent(PvChatPrompt).vm.$emit('send', 'pergunta')
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve, 20))

    await wrapper.setProps({ activeChatId: 'a', messages: [user('1', 'pergunta')] })
    await flushPromises()

    expect(document.activeElement).toBe(wrapper.find('[data-test="chat-prompt-input"]').element)
  })

  test('envio rola até o fim mesmo com a mensagem chegando depois e a pessoa rolada para cima', async () => {
    const wrapper = createWrapper({ activeChatId: 'a', messages: [user('1')] })
    const container = wrapper.findComponent(PvChatMessages).element

    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 1000 })
    Object.defineProperty(container, 'clientHeight', { configurable: true, value: 400 })
    container.scrollTop = 0

    wrapper.findComponent(PvChatPrompt).vm.$emit('send', 'outra')
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve, 20))
    container.scrollTop = 0

    await wrapper.setProps({ messages: [user('1'), user('2', 'outra')] })
    await flushPromises()

    expect(container.scrollTop).toBe(1000)
  })
})
