import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { Quasar, QInput, QIcon, QBtn, QSpinner } from 'quasar'

import PvChatPrompt from './PvChatPrompt.vue'

function createWrapper (props = {}, options = {}) {
  return mount(PvChatPrompt, {
    props,
    ...options,
    global: {
      plugins: [[Quasar, { components: { QInput, QIcon, QBtn, QSpinner } }]]
    }
  })
}

const getTextarea = wrapper => wrapper.get('[data-test="chat-prompt-input"]')
const getSubmit = wrapper => wrapper.get('[data-test="chat-prompt-submit"]')

describe('PvChatPrompt', () => {
  test('Enter envia o texto sem espaços nas pontas e limpa o campo', async () => {
    const wrapper = createWrapper({ modelValue: '  oi  ' })

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')[0]).toEqual(['oi'])
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([''])
  })

  test('Shift+Enter não envia', async () => {
    const wrapper = createWrapper({ modelValue: 'oi' })

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter', shiftKey: true })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  test('Enter durante composição (isComposing) não envia', async () => {
    const wrapper = createWrapper({ modelValue: 'oi' })

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter', isComposing: true })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  test('Enter durante composição no Safari (keyCode 229) não envia', async () => {
    const wrapper = createWrapper({ modelValue: 'oi' })

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter', keyCode: 229 })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  test('o campo tem nome acessível igual ao placeholder', () => {
    expect(getTextarea(createWrapper()).attributes('aria-label')).toBe('Pergunte alguma coisa…')
    expect(getTextarea(createWrapper({ placeholder: 'Sua dúvida' })).attributes('aria-label')).toBe('Sua dúvida')
    expect(getTextarea(createWrapper({ placeholder: '' })).attributes('aria-label')).toBe('Pergunta')
  })

  test('campo vazio ou só espaços não envia', async () => {
    const wrapper = createWrapper({ modelValue: '   ' })

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')).toBeUndefined()
    expect(getSubmit(wrapper).attributes('disabled')).toBeDefined()
  })

  test('botão Enviar emite send com o texto', async () => {
    const wrapper = createWrapper({ modelValue: ' olá ' })

    expect(getSubmit(wrapper).attributes('aria-label')).toBe('Enviar')

    await getSubmit(wrapper).trigger('click')

    expect(wrapper.emitted('send')[0]).toEqual(['olá'])
  })

  test.each(['submitted', 'streaming'])('durante %s o botão é Parar e emite stop', async status => {
    const wrapper = createWrapper({ modelValue: 'oi', status })

    const button = getSubmit(wrapper)

    expect(button.attributes('aria-label')).toBe('Parar')
    expect(button.attributes('disabled')).toBeUndefined()

    await button.trigger('click')

    expect(wrapper.emitted('stop')).toHaveLength(1)

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  test('bloqueio: aviso acima do campo, campo desativado', async () => {
    const wrapper = createWrapper({
      modelValue: 'oi',
      notice: { type: 'blocked', title: 'Limite diário atingido', message: 'Você usou todas as perguntas de hoje.' }
    })

    const notice = wrapper.get('[data-test="chat-notice"]')

    expect(notice.attributes('data-type')).toBe('blocked')
    expect(notice.attributes('role')).toBe('alert')
    expect(notice.text()).toContain('Limite diário atingido')
    expect(notice.text()).toContain('Você usou todas as perguntas de hoje.')
    expect(getTextarea(wrapper).attributes('disabled')).toBeDefined()
    expect(getSubmit(wrapper).attributes('disabled')).toBeDefined()

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  test('bloqueio durante a resposta: Parar continua funcionando', async () => {
    const wrapper = createWrapper({
      status: 'streaming',
      notice: { type: 'blocked', message: 'Bloqueado.' }
    })

    expect(getSubmit(wrapper).attributes('disabled')).toBeUndefined()

    await getSubmit(wrapper).trigger('click')

    expect(wrapper.emitted('stop')).toHaveLength(1)
  })

  test('alerta: aviso acima do campo, campo ativo', async () => {
    const wrapper = createWrapper({
      modelValue: 'oi',
      notice: { type: 'warning', message: 'Restam 3 perguntas hoje.' }
    })

    const notice = wrapper.get('[data-test="chat-notice"]')

    expect(notice.attributes('data-type')).toBe('warning')
    expect(notice.attributes('role')).toBe('status')
    expect(notice.text()).toContain('Restam 3 perguntas hoje.')
    expect(notice.find('.text-bold').exists()).toBe(false)
    expect(getTextarea(wrapper).attributes('disabled')).toBeUndefined()

    await getTextarea(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('send')[0]).toEqual(['oi'])
  })

  test('sem notice não mostra aviso', () => {
    const wrapper = createWrapper()

    expect(wrapper.find('[data-test="chat-notice"]').exists()).toBe(false)
  })

  test('o rodapé sempre mostra o disclaimer', () => {
    const wrapper = createWrapper()

    expect(wrapper.get('[data-test="chat-prompt-footer"]').text())
      .toBe('O assistente pode errar. Confira as informações importantes.')
  })

  test('focus() foca o campo', () => {
    const wrapper = createWrapper({}, { attachTo: document.body })

    wrapper.vm.focus()

    expect(document.activeElement).toBe(getTextarea(wrapper).element)

    wrapper.unmount()
  })
})
