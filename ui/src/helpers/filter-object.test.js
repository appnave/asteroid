// @vitest-environment node

import { describe, it, expect } from 'vitest'
import filterObject from './filter-object.js'

describe('filterObject', () => {
  const fields = {
    name: { label: 'Nome', value: 1 },
    email: { label: 'E-mail', value: 2 },
    phone: { label: 'Telefone', value: 3 }
  }

  it('sem models (padrão, undefined ou []) retorna fields intacto', () => {
    expect(filterObject(fields)).toBe(fields)
    expect(filterObject(fields, undefined)).toBe(fields)
    expect(filterObject(fields, [])).toBe(fields)
  })

  it('filtra apenas as chaves listadas em models', () => {
    expect(filterObject(fields, ['name', 'phone'])).toEqual({
      name: fields.name,
      phone: fields.phone
    })
  })

  it('ignora chaves de models que não existem em fields', () => {
    expect(filterObject(fields, ['name', 'nonexistent'])).toEqual({ name: fields.name })
  })

  it('fields vazio retorna {}', () => {
    expect(filterObject({}, ['name'])).toEqual({})
  })
})
