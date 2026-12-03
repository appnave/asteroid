import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import {
  Quasar, QBtn, QDialog, QField, QForm, QIcon, QInput, QItem, QItemLabel, QItemSection,
  QList, QMenu, QSeparator, QSkeleton, QSpinner, QTooltip
} from 'quasar'

import PvChatHistory from './PvChatHistory.vue'
import QasBtn from '../../btn/QasBtn.vue'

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
      plugins: [[Quasar, {
        components: {
          QBtn,
          QDialog,
          QField,
          QForm,
          QIcon,
          QInput,
          QItem,
          QItemLabel,
          QItemSection,
          QList,
          QMenu,
          QSeparator,
          QSkeleton,
          QSpinner,
          QTooltip
        }
      }]],
      provide: { qas: {} }
    }
  })

  wrappers.push(wrapper)

  return wrapper
}

const items = wrapper => wrapper.findAll('[data-cy="chat-history-item"]')
const body = () => document.body

const wait = () => new Promise(resolve => setTimeout(resolve, 20))

async function openMenuAction (wrapper, index, label) {
  await wrapper.findAll('[data-cy="chat-history-item-menu"] button')[index].trigger('click')
  await wait()

  const action = [...body().querySelectorAll('[data-cy="actions-menu-list-item"]')].find(el => el.querySelector('.q-item__label').textContent.trim() === label)

  action.click()
  await wait()
}

const dialogEl = () => [...body().querySelectorAll('[data-cy="dialog"]')].at(-1)
const okButton = () => body().querySelector('[data-cy="dialog-ok-btn"]')
const renameInput = () => body().querySelector('[data-cy="chat-history-rename-input"]')

async function setRenameValue (value) {
  const input = renameInput()

  input.value = value
  input.dispatchEvent(new Event('input'))
  await wait()
}

async function submitDialog () {
  okButton().click()
  await wait()
}

describe('PvChatHistory', () => {
  test('ordena da mais recente e mostra a data', () => {
    const wrapper = createWrapper()

    expect(items(wrapper).map(item => item.text())).toEqual([
      expect.stringContaining('Recente'),
      expect.stringContaining('Meio'),
      expect.stringContaining('Antiga')
    ])
    expect(wrapper.findAll('[data-cy="chat-history-item-date"]')[0].text()).toBe('05/03/2026 14:30')
  })

  test('título vazio vira Conversa sem título e data inválida some', () => {
    const wrapper = createWrapper({ chats: [{ id: 'x', title: '', updatedAt: 'invalida' }] })

    expect(items(wrapper)[0].text()).toContain('Conversa sem título')
    expect(wrapper.find('[data-cy="chat-history-item-date"]').exists()).toBe(false)
  })

  test('título só com espaços vira Conversa sem título e renomear abre vazio', async () => {
    const wrapper = createWrapper({ chats: [{ id: 'x', title: '   ', updatedAt: '2026-01-01T10:00:00' }] })

    expect(items(wrapper)[0].text()).toContain('Conversa sem título')

    await openMenuAction(wrapper, 0, 'Renomear')

    expect(renameInput().value).toBe('')
  })

  test('marca a conversa ativa', () => {
    const wrapper = createWrapper({ activeChatId: 'c' })
    const list = items(wrapper)

    expect(list[1].attributes('aria-current')).toBe('true')
    expect(list[0].attributes('aria-current')).toBeUndefined()
  })

  test('item ativo usa q-router-link--active', () => {
    const wrapper = createWrapper({ activeChatId: 'c' })
    const list = items(wrapper)

    expect(list[1].classes()).toContain('q-router-link--active')
    expect(list[1].attributes('aria-current')).toBe('true')
    expect(list[0].classes()).not.toContain('q-router-link--active')
  })

  test('clicar seleciona', async () => {
    const wrapper = createWrapper()

    await items(wrapper)[0].trigger('click')

    expect(wrapper.emitted('select-chat')[0]).toEqual(['b'])
  })

  test('Nova conversa é QasBtn secondary com magic-ai', () => {
    const wrapper = createWrapper()
    const btn = wrapper.findComponent(QasBtn)

    expect(btn.props('variant')).toBe('secondary')
    expect(btn.props('useMagicAiColor')).toBe(true)
  })

  test('Nova conversa emite new-chat', async () => {
    const wrapper = createWrapper()

    await wrapper.get('[data-cy="chat-history-new"]').trigger('click')

    expect(wrapper.emitted('new-chat')).toHaveLength(1)
  })

  test('vazia mostra Nenhuma conversa ainda', () => {
    const wrapper = createWrapper({ chats: [] })

    expect(wrapper.get('[data-cy="chat-history-empty"]').text()).toBe('Nenhuma conversa ainda')
  })

  test('carregando usa QasSkeleton', () => {
    const wrapper = createWrapper({ loading: true })

    expect(wrapper.findAllComponents({ name: 'QasSkeleton' }).length).toBeGreaterThan(0)
    expect(wrapper.find('[data-cy="chat-history-loading"] .q-skeleton').exists()).toBe(true)
    expect(items(wrapper)).toHaveLength(0)
    expect(wrapper.find('[data-cy="chat-history-empty"]').exists()).toBe(false)
  })

  test('ações pelo QasActionsMenu sem selecionar a conversa', async () => {
    const wrapper = createWrapper()

    expect(wrapper.findAllComponents({ name: 'QasActionsMenu' })).toHaveLength(3)
    expect(wrapper.get('[data-cy="chat-history-item-menu"] button').attributes('aria-label')).toBe('Ações da conversa')

    await wrapper.findAll('[data-cy="chat-history-item-menu"] button')[0].trigger('click')
    await wait()

    const labels = [...body().querySelectorAll('[data-cy="actions-menu-list-item"]')].map(el => el.querySelector('.q-item__label').textContent.trim())

    expect(labels).toEqual(['Renomear', 'Excluir'])
    expect(wrapper.emitted('select-chat')).toBeUndefined()

    body().querySelector('[data-cy="actions-menu-list-item"]').click()
    await wait()
    expect(dialogEl().textContent).toContain('Renomear conversa')
    expect(wrapper.emitted('select-chat')).toBeUndefined()

    body().querySelector('[data-cy="dialog-cancel-btn"]').click()
    await wait()

    await openMenuAction(wrapper, 0, 'Excluir')
    expect(dialogEl().textContent).toContain('Excluir conversa?')
    expect(wrapper.emitted('select-chat')).toBeUndefined()
  })

  test('renomear usa QasInput dentro do QasDialog', async () => {
    const wrapper = createWrapper()

    await openMenuAction(wrapper, 0, 'Renomear')

    expect(wrapper.findComponent({ name: 'QasInput' }).exists()).toBe(true)
    expect(dialogEl().contains(renameInput())).toBe(true)
    expect(dialogEl().textContent).toContain('Título')
  })

  test('renomear: abre com o título atual, salva com trim, ignora vazio ou igual', async () => {
    const wrapper = createWrapper()

    await openMenuAction(wrapper, 0, 'Renomear')

    expect(dialogEl().textContent).toContain('Renomear conversa')
    expect(renameInput().value).toBe('Recente')

    // igual ao atual: ignora (e fecha o diálogo)
    await submitDialog()
    expect(wrapper.emitted('rename-chat')).toBeUndefined()

    // vazio: ignora
    await openMenuAction(wrapper, 0, 'Renomear')
    await setRenameValue('   ')
    await submitDialog()
    expect(wrapper.emitted('rename-chat')).toBeUndefined()

    // novo título: salva com trim
    await openMenuAction(wrapper, 0, 'Renomear')
    await setRenameValue('  Novo nome  ')
    await submitDialog()
    expect(wrapper.emitted('rename-chat')[0]).toEqual([{ id: 'b', title: 'Novo nome' }])
  })

  test('excluir: confirma com os textos do spec', async () => {
    const wrapper = createWrapper()

    await openMenuAction(wrapper, 1, 'Excluir')

    expect(dialogEl().textContent).toContain('Excluir conversa?')
    expect(body().querySelector('[data-cy="dialog-description"]').textContent.trim()).toBe('Esta conversa será excluída e não poderá ser recuperada.')

    await submitDialog()

    expect(wrapper.emitted('delete-chat')[0]).toEqual(['c'])
  })
})
