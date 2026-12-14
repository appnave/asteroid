// @vitest-environment node

import { describe, it, expect } from 'vitest'
import camelizeFieldsName from './camelize-fields-name.js'

describe('camelizeFieldsName', () => {
  it('cameliza o name de cada campo', () => {
    const fields = {
      f1: { name: 'first_name' },
      f2: { name: 'last-name' }
    }

    camelizeFieldsName(fields)

    expect(fields.f1.name).toBe('firstName')
    expect(fields.f2.name).toBe('lastName')
  })

  it('cameliza filhos recursivamente', () => {
    const fields = {
      f1: {
        name: 'some_field',
        children: {
          f2: { name: 'child_field' }
        }
      }
    }

    camelizeFieldsName(fields)

    expect(fields.f1.name).toBe('someField')
    expect(fields.f1.children.f2.name).toBe('childField')
  })

  it('campo sem children ou com children vazio não quebra', () => {
    expect(() => camelizeFieldsName({ f1: { name: 'my_field' } })).not.toThrow()
    expect(() => camelizeFieldsName({ f1: { name: 'my_field', children: {} } })).not.toThrow()
  })

  it('retorna o mesmo objeto mutado', () => {
    const fields = { f1: { name: 'my_field' } }
    const result = camelizeFieldsName(fields)

    expect(result).toBe(fields)
  })
})
