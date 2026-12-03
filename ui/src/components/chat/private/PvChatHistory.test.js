import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import { Quasar, QBtn, QIcon, QInput, QItem, QItemSection, QList, QMenu, QSkeleton, QSpinner } from 'quasar'
import { h } from 'vue'

import PvChatHistory from './PvChatHistory.vue'

// Stub por nome: só substitui o QasDialog se o componente o importar de fato.
const QasDialogStub = {
  props: {
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: '' },
    description: { type: String, default: '' }
  },

  emits: ['ok', 'update:modelValue'],

  setup (props, { emit, slots }) {
    return () => props.modelValue
      ? h('div', { 'data-test': 'dialog', 'data-title': props.title }, [
        h('p', { 'data-test': 'dialog-description' }, props.description),
        slots.description?.(),
        h('button', { 'data-test': 'dialog-ok', onClick: () => emit('ok') })
      ])
      : null
  }
}

const chats = [
  { id: 'a', title: 'Antiga', updatedAt: '2026-01-01T10:00:00' },
  { id: 'b', title: 'Recente', updatedAt: '2026-03-05T14:30:00' },
  { id: 'c', title: 'Meio', updatedAt: '2026-02-01T09:05:00' }
]

const wrappers = []

afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
})

function createWrapper (props = {}) {
  const wrapper = mount(PvChatHistory, {
    props: { chats, ...props },
    attachTo: document.body,
    global: {
      plugins: [[Quasar, { components: { QBtn, QIcon, QInput, QItem, QItemSection, QList, QMenu, QSkeleton, QSpinner } }]],
      stubs: { QasDialog: QasDialogStub }
    }
  })

  wrappers.push(wrapper)

  return wrapper
}

const items = wrapper => wrapper.findAll('[data-test="chat-history-item"]')
const body = () => document.body

async function openMenuAction (wrapper, index, label) {
  await wrapper.findAll('[data-test="chat-history-item-menu"]')[index].trigger('click')
  await new Promise(resolve => setTimeout(resolve, 0))

  const action = [...body().querySelectorAll('.q-menu .q-item')].find(el => el.textContent.trim() === label)

  action.click()
  await wrapper.vm.$nextTick()
}

describe('PvChatHistory', () => {
  test('ordena da mais recente e mostra a data', () => {
    const wrapper = createWrapper()

    expect(items(wrapper).map(item => item.text())).toEqual([
      expect.stringContaining('Recente'),
      expect.stringContaining('Meio'),
      expect.stringContaining('Antiga')
    ])
    expect(wrapper.findAll('[data-test="chat-history-item-date"]')[0].text()).toBe('05/03/2026 14:30')
  })

  test('título vazio vira Conversa sem título e data inválida some', () => {
    const wrapper = createWrapper({ chats: [{ id: 'x', title: '', updatedAt: 'invalida' }] })

    expect(items(wrapper)[0].text()).toContain('Conversa sem título')
    expect(wrapper.find('[data-test="chat-history-item-date"]').exists()).toBe(false)
  })

  test('título só com espaços vira Conversa sem título e renomear abre vazio', async () => {
    const wrapper = createWrapper({ chats: [{ id: 'x', title: '   ', updatedAt: '2026-01-01T10:00:00' }] })

    expect(items(wrapper)[0].text()).toContain('Conversa sem título')

    await openMenuAction(wrapper, 0, 'Renomear')

    expect(wrapper.get('[data-test="chat-history-rename-input"]').element.value).toBe('')
  })

  test('marca a conversa ativa', () => {
    const wrapper = createWrapper({ activeChatId: 'c' })
    const list = items(wrapper)

    expect(list[1].attributes('aria-current')).toBe('true')
    expect(list[0].attributes('aria-current')).toBeUndefined()
  })

  test('clicar seleciona', async () => {
    const wrapper = createWrapper()

    await items(wrapper)[0].trigger('click')

    expect(wrapper.emitted('select-chat')[0]).toEqual(['b'])
  })

  test('Nova conversa emite new-chat', async () => {
    const wrapper = createWrapper()

    await wrapper.get('[data-test="chat-history-new"]').trigger('click')

    expect(wrapper.emitted('new-chat')).toHaveLength(1)
  })

  test('vazia mostra Nenhuma conversa ainda', () => {
    const wrapper = createWrapper({ chats: [] })

    expect(wrapper.get('[data-test="chat-history-empty"]').text()).toBe('Nenhuma conversa ainda')
  })

  test('loading mostra skeleton', () => {
    const wrapper = createWrapper({ loading: true })

    expect(wrapper.find('[data-test="chat-history-loading"] .q-skeleton').exists()).toBe(true)
    expect(items(wrapper)).toHaveLength(0)
    expect(wrapper.find('[data-test="chat-history-empty"]').exists()).toBe(false)
  })

  test('clicar no menu não seleciona a conversa', async () => {
    const wrapper = createWrapper()

    await wrapper.findAll('[data-test="chat-history-item-menu"]')[0].trigger('click')

    expect(wrapper.emitted('select-chat')).toBeUndefined()
  })

  test('renomear: abre com o título atual, salva com trim, ignora vazio ou igual', async () => {
    const wrapper = createWrapper()

    await openMenuAction(wrapper, 0, 'Renomear')

    expect(wrapper.get('[data-test="dialog"]').attributes('data-title')).toBe('Renomear conversa')

    const input = wrapper.get('[data-test="chat-history-rename-input"]')

    expect(input.element.value).toBe('Recente')

    // igual ao atual: ignora (e fecha o diálogo)
    await wrapper.get('[data-test="dialog-ok"]').trigger('click')
    expect(wrapper.emitted('rename-chat')).toBeUndefined()

    // vazio: ignora
    await openMenuAction(wrapper, 0, 'Renomear')
    await wrapper.get('[data-test="chat-history-rename-input"]').setValue('   ')
    await wrapper.get('[data-test="dialog-ok"]').trigger('click')
    expect(wrapper.emitted('rename-chat')).toBeUndefined()

    // novo título: salva com trim
    await openMenuAction(wrapper, 0, 'Renomear')
    await wrapper.get('[data-test="chat-history-rename-input"]').setValue('  Novo nome  ')
    await wrapper.get('[data-test="dialog-ok"]').trigger('click')
    expect(wrapper.emitted('rename-chat')[0]).toEqual([{ id: 'b', title: 'Novo nome' }])
  })

  test('excluir: confirma com os textos do spec', async () => {
    const wrapper = createWrapper()

    await openMenuAction(wrapper, 1, 'Excluir')

    expect(wrapper.get('[data-test="dialog"]').attributes('data-title')).toBe('Excluir conversa?')
    expect(wrapper.get('[data-test="dialog-description"]').text()).toBe('Esta conversa será excluída e não poderá ser recuperada.')

    await wrapper.get('[data-test="dialog-ok"]').trigger('click')

    expect(wrapper.emitted('delete-chat')[0]).toEqual(['c'])
  })
})
