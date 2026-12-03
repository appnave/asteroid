// @vitest-environment node

import { describe, it, expect } from 'vitest'
import { required } from './rules.js'

describe('required', () => {
  it('string não vazia retorna truthy', () => {
    expect(required('João')).toBeTruthy()
  })

  it.each(['', null, undefined])('valor "%s" retorna a mensagem de erro', value => {
    expect(required(value)).toBe('Campo obrigatório.')
  })

  it('número zero é aceito (string "0" tem length 1)', () => {
    expect(required(0)).toBeTruthy()
  })

  it('aceita mensagem de erro customizada', () => {
    expect(required('', 'Preenchimento obrigatório.')).toBe('Preenchimento obrigatório.')
  })
})
