/* eslint-disable vue/one-component-per-file, vue/require-default-prop -- stubs de teste */
import { describe, it, expect, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'

const uploaderAttrs = {}

vi.mock('../../uploader/QasUploader.vue', () => ({
  default: defineComponent({
    inheritAttrs: false,
    setup (_, { slots, attrs, expose }) {
      expose({ reset: vi.fn() })

      return () => {
        Object.assign(uploaderAttrs, attrs)

        return h('div', slots['bottom-list']?.({ context: { dispatchUpload: vi.fn() } }))
      }
    }
  })
}))

vi.mock('../../btn/QasBtn.vue', () => ({
  default: defineComponent({
    props: { disable: Boolean, label: String },
    setup: props => () => h('button', { disabled: props.disable, 'data-label': props.label })
  })
}))

vi.mock('../../form-generator/QasFormGenerator.vue', () => ({
  default: { render: () => null }
}))

const { default: PvInteractionsForm } = await import('./PvInteractionsForm.vue')

/*
 * Monta com o createApp do "vue" (alias da doc) em vez do @vue/test-utils, que resolve
 * outra cópia do Vue.
 */
function mountForm () {
  const element = document.createElement('div')

  createApp({
    render: () => h(PvInteractionsForm, { entity: 'interactions', tabs: [{ value: 'sent', label: 'Responder' }], tab: 'sent' })
  }).mount(element)

  return () => element.querySelector('[data-label="Adicionar interação"]')
}

describe('PvInteractionsForm', () => {
  it('disables submit from the start until the finish of all uploads', async () => {
    const getSubmitButton = mountForm()

    expect(getSubmitButton().disabled).toBe(false)

    uploaderAttrs.onStart()
    await nextTick()

    expect(getSubmitButton().disabled).toBe(true)

    uploaderAttrs.onFinish()
    await nextTick()

    expect(getSubmitButton().disabled).toBe(false)
  })
})
