import { describe, it, expect } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { createTestRouter } from '../../../test/utils/mount-qas.js'
import formMixin from './form.js'

async function mountMixin (routeName = 'HomeEdit') {
  const router = createTestRouter([
    { path: '/edit', name: 'HomeEdit', component: { template: '<div />' } },
    { path: '/create', name: 'HomeCreate', component: { template: '<div />' } }
  ])

  await router.push({ name: routeName })
  await router.isReady()

  const wrapper = mount(defineComponent({
    mixins: [formMixin],
    template: '<div />'
  }), { global: { plugins: [router] } })

  return wrapper.vm
}

describe('formMixin', () => {
  describe('mx_mode', () => {
    it('rota terminando em "Edit" retorna "replace"', async () => {
      const vm = await mountMixin('HomeEdit')
      expect(vm.mx_mode).toBe('replace')
    })

    it('rota sem "Edit" retorna "create"', async () => {
      const vm = await mountMixin('HomeCreate')
      expect(vm.mx_mode).toBe('create')
    })
  })

  describe('mx_isEditMode', () => {
    it('true quando rota termina em "Edit"', async () => {
      const vm = await mountMixin('HomeEdit')
      expect(vm.mx_isEditMode).toBe(true)
    })

    it('false quando rota não termina em "Edit"', async () => {
      const vm = await mountMixin('HomeCreate')
      expect(vm.mx_isEditMode).toBe(false)
    })
  })
})
