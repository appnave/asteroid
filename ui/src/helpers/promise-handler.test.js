import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Loading } from 'quasar'
import promiseHandler from './promise-handler.js'
import NotifyError from '../plugins/notify-error/NotifyError.js'
import NotifySuccess from '../plugins/notify-success/NotifySuccess.js'

vi.mock('../plugins/notify-error/NotifyError.js', () => ({ default: vi.fn() }))
vi.mock('../plugins/notify-success/NotifySuccess.js', () => ({ default: vi.fn() }))

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(Loading, 'show').mockImplementation(() => {})
  vi.spyOn(Loading, 'hide').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('promiseHandler', () => {
  describe('data e error', () => {
    it('promise resolvida retorna { data, error: null }', async () => {
      const result = await promiseHandler(Promise.resolve({ id: 1 }))

      expect(result).toEqual({ data: { id: 1 }, error: null })
    })

    it('promise rejeitada retorna { data: null, error }', async () => {
      const err = new Error('falhou')
      const result = await promiseHandler(Promise.reject(err))

      expect(result).toEqual({ data: null, error: err })
    })

    it('aceita function que retorna promise', async () => {
      const result = await promiseHandler(() => Promise.resolve('ok'))

      expect(result.data).toBe('ok')
    })

    it('array de promises usa Promise.all', async () => {
      const promises = [Promise.resolve(1), Promise.resolve(2)]
      const result = await promiseHandler(promises)

      expect(result.data).toEqual([1, 2])
    })
  })

  describe('onLoading', () => {
    it('chama onLoading(true) antes e onLoading(false) depois', async () => {
      const onLoading = vi.fn()

      await promiseHandler(Promise.resolve(), { onLoading })

      expect(onLoading).toHaveBeenNthCalledWith(1, true)
      expect(onLoading).toHaveBeenNthCalledWith(2, false)
    })

    it('chama onLoading(false) mesmo em caso de erro', async () => {
      const onLoading = vi.fn()

      await promiseHandler(Promise.reject(new Error()), { onLoading })

      expect(onLoading).toHaveBeenLastCalledWith(false)
    })
  })

  describe('useLoading', () => {
    it('por padrão chama Loading.show e Loading.hide', async () => {
      await promiseHandler(Promise.resolve())

      expect(Loading.show).toHaveBeenCalled()
      expect(Loading.hide).toHaveBeenCalled()
    })

    it('com useLoading=false não chama Loading', async () => {
      await promiseHandler(Promise.resolve(), { useLoading: false })

      expect(Loading.show).not.toHaveBeenCalled()
      expect(Loading.hide).not.toHaveBeenCalled()
    })
  })

  describe('successMessage e errorMessage', () => {
    it('com successMessage chama NotifySuccess ao resolver', async () => {
      await promiseHandler(Promise.resolve(), { successMessage: 'Salvo!' })

      expect(NotifySuccess).toHaveBeenCalledWith('Salvo!')
    })

    it('sem successMessage não chama NotifySuccess', async () => {
      await promiseHandler(Promise.resolve())

      expect(NotifySuccess).not.toHaveBeenCalled()
    })

    it('com errorMessage chama NotifyError ao rejeitar', async () => {
      await promiseHandler(Promise.reject(new Error()), { errorMessage: 'Erro ao salvar.' })

      expect(NotifyError).toHaveBeenCalledWith('Erro ao salvar.')
    })

    it('sem errorMessage não chama NotifyError', async () => {
      await promiseHandler(Promise.reject(new Error()))

      expect(NotifyError).not.toHaveBeenCalled()
    })
  })
})
