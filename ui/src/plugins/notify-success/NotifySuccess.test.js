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
const { default: NotifySuccess } = await import('./NotifySuccess.js')

describe('NotifySuccess', () => {
  it('chama Notify.create com a mensagem e classe de sucesso', () => {
    NotifySuccess('Salvo com sucesso!')

    expect(Notify.create).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Salvo com sucesso!',
      classes: expect.stringContaining('success')
    }))
  })

  it('repassa caption quando fornecido', () => {
    NotifySuccess('Salvo', 'Registro atualizado')

    expect(Notify.create).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Salvo',
      caption: 'Registro atualizado'
    }))
  })
})
