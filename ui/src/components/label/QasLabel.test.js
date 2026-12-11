import { describe, it, expect } from 'vitest'

import QasLabel from './QasLabel.vue'

import { mountQas } from '../../../../test/utils/mount-qas.js'

async function mountLabel (options) {
  const { wrapper } = await mountQas(QasLabel, options)

  return wrapper
}

describe('QasLabel', () => {
  describe('texto', () => {
    it('usa h4 como raiz', async () => {
      const wrapper = await mountLabel({ props: { label: 'Dados pessoais' } })

      expect(wrapper.element.tagName).toBe('H4')
    })

    it.each([
      ['Dados pessoais', { label: 'Dados pessoais' }],
      ['Nome*', { label: 'Nome', required: true }],
      ['Arquivos (3)', { label: 'Arquivos', count: 3 }],
      ['Arquivos', { label: 'Arquivos', count: 0 }],
      ['Arquivos (2)*', { label: 'Arquivos', count: 2, required: true }],
    ])('exibe "%s"', async (expected, props) => {
      const wrapper = await mountLabel({ props })

      expect(wrapper.text()).toBe(expected)
    })
  })
})
