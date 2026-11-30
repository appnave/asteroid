import { describe, it, expect } from 'vitest'
import { required } from './rules.js'

describe('required', () => {
  it('string não vazia retorna truthy', () => {
    expect(required('João')).toBeTruthy()
  })

  it('string vazia retorna a mensagem de erro', () => {
    expect(required('')).toBe('Campo obrigatório.')
  })

  it('sem valor (default) retorna a mensagem de erro', () => {
    expect(required()).toBe('Campo obrigatório.')
  })

  it('null retorna a mensagem de erro', () => {
    expect(required(null)).toBe('Campo obrigatório.')
  })

  it('undefined retorna a mensagem de erro', () => {
    expect(required(undefined)).toBe('Campo obrigatório.')
  })

  it('número zero é aceito (string "0" tem length 1)', () => {
    expect(required(0)).toBeTruthy()
  })

  it('aceita mensagem de erro customizada', () => {
    expect(required('', 'Preenchimento obrigatório.')).toBe('Preenchimento obrigatório.')
  })
})
