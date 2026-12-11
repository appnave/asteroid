import { describe, it, expect, vi } from 'vitest'

vi.mock('quasar', async () => {
  const actual = await vi.importActual('quasar')
  return {
    ...actual,
    Notify: {
      registerType: vi.fn(),
      create: vi.fn()
    }
  }
})

const { Notify } = await import('quasar')
const { default: NotifyError } = await import('./NotifyError.js')

describe('NotifyError', () => {
  it('chama Notify.create com a mensagem e classe de erro', () => {
    NotifyError('Erro ao salvar.')

    expect(Notify.create).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Erro ao salvar.',
      classes: expect.stringContaining('error')
    }))
  })

  it('repassa caption quando fornecido', () => {
    NotifyError('Erro', 'Detalhe do erro')

    expect(Notify.create).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Erro',
      caption: 'Detalhe do erro'
    }))
  })
})
