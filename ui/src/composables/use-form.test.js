import { describe, it, expect } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { createTestRouter } from '../../../test/utils/mount-qas.js'
import useForm from './use-form.js'

async function mountForm ({ routeName = 'HomeEdit', editMode } = {}) {
  const router = createTestRouter([
    { path: '/edit', name: 'HomeEdit', component: { template: '<div />' } },
    { path: '/create', name: 'HomeCreate', component: { template: '<div />' } }
  ])

  await router.push({ name: routeName })
  await router.isReady()

  const wrapper = mount(defineComponent({
    setup () {
      return useForm(editMode !== undefined ? { editMode } : {})
    },
    template: '<div />'
  }), { global: { plugins: [router] } })

  return wrapper.vm
}

describe('useForm', () => {
  describe('mode', () => {
    it('rota terminando em "Edit" retorna mode "replace" por padrão', async () => {
      const vm = await mountForm({ routeName: 'HomeEdit' })
      expect(vm.mode).toBe('replace')
    })

    it('rota sem "Edit" retorna mode "create"', async () => {
      const vm = await mountForm({ routeName: 'HomeCreate' })
      expect(vm.mode).toBe('create')
    })

    it('editMode "update" é respeitado em rota de edição', async () => {
      const vm = await mountForm({ routeName: 'HomeEdit', editMode: 'update' })
      expect(vm.mode).toBe('update')
    })
  })

  describe('isEditMode', () => {
    it('true quando rota termina em "Edit"', async () => {
      const vm = await mountForm({ routeName: 'HomeEdit' })
      expect(vm.isEditMode).toBe(true)
    })

    it('false quando rota não termina em "Edit"', async () => {
      const vm = await mountForm({ routeName: 'HomeCreate' })
      expect(vm.isEditMode).toBe(false)
    })
  })
})
