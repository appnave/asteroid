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
  it('rota terminando em "Edit" → mx_mode "replace", mx_isEditMode true', async () => {
    const vm = await mountMixin('HomeEdit')
    expect(vm.mx_mode).toBe('replace')
    expect(vm.mx_isEditMode).toBe(true)
  })

  it('rota sem "Edit" → mx_mode "create", mx_isEditMode false', async () => {
    const vm = await mountMixin('HomeCreate')
    expect(vm.mx_mode).toBe('create')
    expect(vm.mx_isEditMode).toBe(false)
  })
})
