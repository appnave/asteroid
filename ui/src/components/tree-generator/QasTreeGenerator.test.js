import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import axios from 'axios'

import QasTreeGenerator from './QasTreeGenerator.vue'

import NotifyError from '../../plugins/notify-error/NotifyError.js'
import NotifySuccess from '../../plugins/notify-success/NotifySuccess.js'

import { mountQas } from '../../../../test/utils/mount-qas.js'

// o QasTreeGenerator usa o axios direto, e o plugin Notify do Quasar não é instalado nos testes
vi.mock('axios', () => ({ default: { post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))
vi.mock('../../plugins/notify-error/NotifyError.js', () => ({ default: vi.fn() }))
vi.mock('../../plugins/notify-success/NotifySuccess.js', () => ({ default: vi.fn() }))

const makeNodes = () => [
  {
    uuid: 'root',
    label: 'Empresa',
    lazy: true,
    children: [
      { uuid: 'sales', label: 'Vendas', lazy: true, children: [{ uuid: 'team', label: 'Equipe A' }] },
      { uuid: 'finance', label: 'Financeiro' }
    ]
  }
]

async function mountTreeGenerator ({ props = {}, ...options } = {}) {
  const { wrapper } = await mountQas(QasTreeGenerator, { props: { nodes: makeNodes(), resource: 'departments', ...props }, ...options })

  await flushPromises()

  return wrapper
}

const getTree = wrapper => wrapper.findComponent({ name: 'QTree' })
const getNodeHeaders = wrapper => wrapper.findAll('.q-tree__node-header-content')
// o primeiro span de cada nó é o label, o segundo é o menu
const getNodeLabels = wrapper => getNodeHeaders(wrapper).map(header => header.find('span').text())

// o menu e os dialogs do Quasar são renderizados no body, fora do wrapper
const findAllInBody = selector => [...document.body.querySelectorAll(selector)]

async function expandNode (wrapper, uuid) {
  getTree(wrapper).vm.setExpanded(uuid, true)
  await flushPromises()
}

async function openNodeMenu (wrapper, label) {
  const header = getNodeHeaders(wrapper).find(header => header.find('span').text() === label)

  await header.find('button').trigger('click')
  await flushPromises()
}

// cada opção tem o ícone e o texto, aqui pego só o texto do menu aberto por último
const getMenuItems = () => [...findAllInBody('.q-menu').at(-1).querySelectorAll('.q-item')]
const getItemText = item => item.querySelector('.q-item__section:last-child').textContent.trim()
const getMenuOptions = () => getMenuItems().map(getItemText)

async function clickMenuOption (wrapper, label, option) {
  await openNodeMenu(wrapper, label)

  getMenuItems().find(item => getItemText(item) === option).click()
  await flushPromises()
}

async function clickInDialog (dataCy) {
  document.body.querySelector(`.q-dialog [data-cy="${dataCy}"]`).click()
  await flushPromises()
}

async function typeInDialog (value, index = 0) {
  const input = findAllInBody('.q-dialog input')[index]

  input.value = value
  input.dispatchEvent(new Event('input'))
  await flushPromises()
}

describe('QasTreeGenerator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('árvore', () => {
    it('começa só com o primeiro nó e emite os nós exibidos', async () => {
      const wrapper = await mountTreeGenerator()

      expect(getNodeLabels(wrapper)).toEqual(['Empresa'])
      expect(wrapper.emitted('update:lazyNodes').at(-1)[0]).toEqual([{ uuid: 'root', label: 'Empresa', lazy: true }])
    })

    it('carrega os filhos ao expandir um nó', async () => {
      const wrapper = await mountTreeGenerator()

      await expandNode(wrapper, 'root')

      expect(getNodeLabels(wrapper)).toEqual(['Empresa', 'Vendas', 'Financeiro'])
    })
  })

  describe('menu do nó', () => {
    it('com "readonly", não exibe o menu', async () => {
      const wrapper = await mountTreeGenerator({ props: { readonly: true } })

      expect(wrapper.findAll('button')).toHaveLength(0)
    })

    it('não permite excluir o primeiro nó', async () => {
      const wrapper = await mountTreeGenerator()

      await expandNode(wrapper, 'root')

      await openNodeMenu(wrapper, 'Empresa')
      expect(getMenuOptions()).toEqual(['Adicionar subnível', 'Editar'])

      await openNodeMenu(wrapper, 'Vendas')
      expect(getMenuOptions()).toContain('Excluir')
    })

    it('com "use-destroy-on-first-node", permite excluir o primeiro nó', async () => {
      const wrapper = await mountTreeGenerator({ props: { useDestroyOnFirstNode: true } })

      await openNodeMenu(wrapper, 'Empresa')

      expect(getMenuOptions()).toEqual(['Adicionar subnível', 'Editar', 'Excluir'])
    })

    it('sem nenhuma ação, não exibe o menu', async () => {
      const wrapper = await mountTreeGenerator({ props: { useAddButton: false, useEditButton: false, useDestroyButton: false } })

      expect(wrapper.findAll('button')).toHaveLength(0)
    })
  })

  describe('excluir', () => {
    it('ao confirmar, apaga na API e tira o nó da árvore', async () => {
      axios.delete.mockResolvedValue({})

      const wrapper = await mountTreeGenerator()

      await expandNode(wrapper, 'root')
      await clickMenuOption(wrapper, 'Financeiro', 'Excluir')
      await clickInDialog('dialog-ok-btn')

      expect(axios.delete).toHaveBeenCalledWith('departments/finance')
      expect(NotifySuccess).toHaveBeenCalledWith('Item deletado com sucesso!')
      expect(getNodeLabels(wrapper)).toEqual(['Empresa', 'Vendas'])
    })

    it('com erro na API, mantém o nó e avisa o usuário', async () => {
      axios.delete.mockRejectedValue(new Error('falhou'))

      const wrapper = await mountTreeGenerator()

      await expandNode(wrapper, 'root')
      await clickMenuOption(wrapper, 'Financeiro', 'Excluir')
      await clickInDialog('dialog-ok-btn')

      expect(NotifyError).toHaveBeenCalledWith('Ops! Não foi possível deletar o item.')
      expect(getNodeLabels(wrapper)).toEqual(['Empresa', 'Vendas', 'Financeiro'])
    })
  })

  describe('editar e adicionar', () => {
    it('editar abre o dialog com o nome atual', async () => {
      const wrapper = await mountTreeGenerator()

      await clickMenuOption(wrapper, 'Empresa', 'Editar')

      expect(findAllInBody('.q-dialog').map(dialog => dialog.textContent)).toEqual([expect.stringContaining('Editar ramo')])
      expect(findAllInBody('.q-dialog input')[0].value).toBe('Empresa')
    })

    it('ao salvar a edição, envia o nome para a API e atualiza o nó', async () => {
      axios.put.mockResolvedValue({})

      const wrapper = await mountTreeGenerator()

      await clickMenuOption(wrapper, 'Empresa', 'Editar')
      await typeInDialog('Empresa Nova')
      await clickInDialog('dialog-ok-btn')

      expect(axios.put).toHaveBeenCalledWith('departments/root', { name: 'Empresa Nova', uuid: 'root', lazy: true })
      expect(getNodeLabels(wrapper)[0]).toBe('Empresa Nova')
    })

    it('não salva a edição com o nome vazio', async () => {
      const wrapper = await mountTreeGenerator()

      await clickMenuOption(wrapper, 'Empresa', 'Editar')
      await typeInDialog('')
      await clickInDialog('dialog-ok-btn')

      expect(axios.put).not.toHaveBeenCalled()
    })

    it('ao adicionar, cria um item na API para cada linha e coloca no nó', async () => {
      axios.post.mockImplementation(async (_url, { name }) => ({ data: { result: { name, uuid: `uuid-${name}` } } }))

      const wrapper = await mountTreeGenerator()

      await clickMenuOption(wrapper, 'Empresa', 'Adicionar subnível')

      await clickInDialog('nested-fields-add-btn')
      await clickInDialog('nested-fields-add-btn')

      // o primeiro input é o nome do nó (desabilitado), os seguintes são as linhas novas
      await typeInDialog('Jurídico', 1)
      await typeInDialog('RH', 2)
      await clickInDialog('dialog-ok-btn')

      expect(axios.post).toHaveBeenCalledWith('departments', { parent: 'root', name: 'Jurídico', lazy: true })
      expect(axios.post).toHaveBeenCalledWith('departments', { parent: 'root', name: 'RH', lazy: true })
      // abrir o nó carrega os filhos que já existiam, e os novos entram no final
      expect(getNodeLabels(wrapper)).toEqual(['Empresa', 'Vendas', 'Financeiro', 'Jurídico', 'RH'])
    })
  })
})
