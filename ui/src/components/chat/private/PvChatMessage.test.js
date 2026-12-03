import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { Quasar, QIcon, QBtn, QSpinner } from 'quasar'

import PvChatMessage from './PvChatMessage.vue'
import PvChatThinkingState from './PvChatThinkingState.vue'

function createWrapper (props = {}) {
  return mount(PvChatMessage, {
    props,
    global: {
      plugins: [[Quasar, { components: { QIcon, QBtn, QSpinner } }]]
    }
  })
}

const textMessage = (text, extra = {}) => ({
  id: 'm1',
  role: 'assistant',
  parts: [{ type: 'text', text }],
  ...extra
})

const toolMessage = part => ({ id: 'm2', role: 'assistant', parts: [part] })

describe('PvChatMessage', () => {
  test('pergunta mostra o texto à direita, sem markdown', () => {
    const wrapper = createWrapper({ message: { id: 'u1', role: 'user', parts: [{ type: 'text', text: '**oi**' }] } })

    const user = wrapper.get('[data-cy="chat-message-user"]')

    expect(user.text()).toContain('**oi**')
    expect(user.find('strong').exists()).toBe(false)
  })

  test('pergunta em balão bg-grey-2 com text-body1 text-grey-8', () => {
    const wrapper = createWrapper({ message: { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'oi' }] } })

    expect(wrapper.get('[data-cy="chat-message-user"]').classes()).toEqual(expect.arrayContaining(['bg-grey-2', 'rounded-borders', 'text-body1', 'text-grey-8']))
  })

  test('resposta com text-body1 text-grey-8', () => {
    const wrapper = createWrapper({ message: textMessage('oi') })

    expect(wrapper.get('[data-cy="chat-message-assistant"]').classes()).toEqual(expect.arrayContaining(['text-body1', 'text-grey-8']))
  })

  test('aviso da resposta usa text-body2 text-grey-8', () => {
    const wrapper = createWrapper({ message: textMessage('oi', { metadata: { finishReason: 'length' } }), isLast: true })

    expect(wrapper.get('[data-cy="chat-message-notice"]').classes()).toEqual(expect.arrayContaining(['text-body2', 'text-grey-8']))
  })

  test('linha de consulta: spinner xs, ícone positive ao concluir e negative ao falhar, texto text-body2 text-grey-8', () => {
    const running = createWrapper({ message: toolMessage({ type: 'tool-x', state: 'input-available' }) })
    const done = createWrapper({ message: toolMessage({ type: 'tool-x', state: 'output-available' }) })
    const failed = createWrapper({ message: toolMessage({ type: 'tool-x', state: 'output-error' }) })

    expect(running.getComponent(QSpinner).props('size')).toBe('xs')
    expect(done.getComponent(QIcon).props()).toMatchObject({ name: 'sym_r_check_circle', color: 'positive' })
    expect(failed.getComponent(QIcon).props()).toMatchObject({ name: 'sym_r_error', color: 'negative' })

    const tool = done.get('[data-cy="chat-tool-part"]')

    expect(tool.classes()).toEqual(expect.arrayContaining(['text-body2', 'text-grey-8']))
  })

  test('resposta renderiza markdown', () => {
    const wrapper = createWrapper({ message: textMessage('**oi**') })

    expect(wrapper.get('[data-cy="chat-message-assistant"]').findAll('strong')).toHaveLength(1)
  })

  test('ferramenta mostra o estado', () => {
    const cases = [
      [{ type: 'dynamic-tool', state: 'output-available' }, 'done', 'Consulta concluída'],
      [{ type: 'tool-x', state: 'input-available' }, 'running', 'Consultando…'],
      [{ type: 'tool-x', state: 'output-denied' }, 'error', 'Não foi possível concluir a consulta']
    ]

    for (const [part, state, text] of cases) {
      const tool = createWrapper({ message: toolMessage(part) }).get('[data-cy="chat-tool-part"]')

      expect(tool.attributes('data-state')).toBe(state)
      expect(tool.text()).toContain(text)
    }
  })

  test('sem parts, parts vazio ou tipo desconhecido não quebra', () => {
    const messages = [
      { id: 'a', role: 'assistant' },
      { id: 'b', role: 'assistant', parts: [] },
      { id: 'c', role: 'assistant', parts: [{ type: 'reasoning' }] }
    ]

    for (const message of messages) {
      const wrapper = createWrapper({ message })

      expect(wrapper.find('[data-cy="chat-text-part"]').exists()).toBe(false)
      expect(wrapper.find('[data-cy="chat-tool-part"]').exists()).toBe(false)
    }
  })

  test('avisos com os textos do spec', () => {
    const cases = [
      [{ metadata: { aborted: true } }, 'Esta resposta foi interrompida.', true],
      [{ metadata: { finishReason: 'error' } }, 'Não foi possível responder.', true],
      [{ metadata: { finishReason: 'length' } }, 'A resposta atingiu o limite de tamanho.', false]
    ]

    for (const [extra, text, hasRetry] of cases) {
      const wrapper = createWrapper({ message: textMessage('oi', extra), isLast: true })

      expect(wrapper.get('[data-cy="chat-message-notice"]').text()).toContain(text)
      expect(wrapper.find('[data-cy="chat-message-retry"]').exists()).toBe(hasRetry)
    }
  })

  test('Tentar novamente emite o id da mensagem', async () => {
    const wrapper = createWrapper({ message: textMessage('oi', { metadata: { aborted: true } }), isLast: true })

    const retry = wrapper.get('[data-cy="chat-message-retry"]')

    expect(retry.text()).toContain('Tentar novamente')

    await retry.trigger('click')

    expect(wrapper.emitted('retry')[0]).toEqual(['m1'])
  })

  test('canRetry falso: o aviso aparece, o botão não', () => {
    const wrapper = createWrapper({
      message: textMessage('oi', { metadata: { finishReason: 'error' } }),
      isLast: true,
      canRetry: false
    })

    expect(wrapper.get('[data-cy="chat-message-notice"]').text()).toContain('Não foi possível responder.')
    expect(wrapper.find('[data-cy="chat-message-retry"]').exists()).toBe(false)
  })

  test('mensagem antiga interrompida: o aviso aparece, o botão não', () => {
    const wrapper = createWrapper({ message: textMessage('oi', { metadata: { aborted: true } }), isLast: false })

    expect(wrapper.get('[data-cy="chat-message-notice"]').text()).toContain('Esta resposta foi interrompida.')
    expect(wrapper.find('[data-cy="chat-message-retry"]').exists()).toBe(false)
  })

  test.each(['submitted', 'streaming'])('última mensagem durante %s: o aviso aparece, o botão não', status => {
    const wrapper = createWrapper({ message: textMessage('oi', { metadata: { finishReason: 'error' } }), isLast: true, status })

    expect(wrapper.get('[data-cy="chat-message-notice"]').text()).toContain('Não foi possível responder.')
    expect(wrapper.find('[data-cy="chat-message-retry"]').exists()).toBe(false)
  })

  test('última mensagem com status ready mostra Tentar novamente', () => {
    const wrapper = createWrapper({ message: textMessage('oi', { metadata: { aborted: true } }), isLast: true, status: 'ready' })

    expect(wrapper.find('[data-cy="chat-message-retry"]').exists()).toBe(true)
  })

  test('erro antes da resposta aparece abaixo da pergunta', async () => {
    const wrapper = createWrapper({
      message: { id: 'u9', role: 'user', parts: [{ type: 'text', text: 'oi' }] },
      isLast: true,
      status: 'error'
    })

    expect(wrapper.get('[data-cy="chat-message-notice"]').text()).toContain('Não foi possível responder.')

    await wrapper.get('[data-cy="chat-message-retry"]').trigger('click')

    expect(wrapper.emitted('retry')[0]).toEqual(['u9'])
  })

  test('texto longo quebra dentro do balão', () => {
    const wrapper = createWrapper({ message: textMessage('a'.repeat(300)) })

    expect(wrapper.get('[data-cy="chat-text-part"]').classes()).toContain('pv-chat-text-part')
  })

  test('títulos do markdown usam o mixin de tipografia do DS, sem tamanhos soltos', () => {
    const source = readFileSync('ui/src/components/chat/private/PvChatTextPart.vue', 'utf8')

    expect(source).toMatch(/h1,\s*h2\s*\{[^}]*set-typography\(\$h4\)/)
    expect(source).toMatch(/h3\s*\{[^}]*set-typography\(\$h5\)/)
    expect(source).toMatch(/h4,\s*h5,\s*h6\s*\{[^}]*set-typography\(\$h6\)/)
    expect(source).toMatch(/blockquote\s*\{[^}]*border-left:[^;]*\$border-grey/)
    // só a linha fina de 1px das bordas é permitida
    expect(source).not.toMatch(/font-size|(?<![\d.])(?!1px)\d+px/)
  })

  test('Pensando usa text-magic-ai e continua com role status', () => {
    const thinking = mount(PvChatThinkingState)

    expect(thinking.get('[data-cy="chat-thinking"]').attributes('role')).toBe('status')
    expect(thinking.get('.pv-chat-thinking-state__text').classes()).toEqual(expect.arrayContaining(['text-body2', 'text-magic-ai']))
  })

  test('Pensando… continua visível em modo de alto contraste (forced-colors)', () => {
    const source = readFileSync('ui/src/components/chat/private/PvChatThinkingState.vue', 'utf8')

    expect(source).toMatch(/@media \(forced-colors: active\)\s*\{[^}]*color:\s*CanvasText/)
    expect(source).toMatch(/@media \(forced-colors: active\)\s*\{[^}]*-webkit-text-fill-color:\s*currentColor/)
  })
})
