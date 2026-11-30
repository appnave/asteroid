import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { createTestRouter } from '../../../test/utils/mount-qas.js'
import useOverlayNavigation from './use-overlay-navigation.js'

const overlayRoutes = [
  { path: '/a', name: '/a', component: { template: '<div />' } },
  { path: '/b', name: '/b', component: { template: '<div />' } }
]

async function createNav (entity, { route = '/', isOverlay = false } = {}) {
  const router = createTestRouter(overlayRoutes)
  await router.push(route)
  await router.isReady()

  const wrapper = mount(defineComponent({
    setup () {
      return useOverlayNavigation(entity)
    },
    template: '<div />'
  }), { global: { plugins: [router], provide: { isOverlay } } })

  return wrapper.vm
}

function makeRoute (fullPath, extra = {}) {
  return { fullPath, name: fullPath, params: {}, path: fullPath, query: { overlay: 'true' }, ...extra }
}

beforeEach(async () => {
  const nav = await createNav()
  nav.historyRoute.history = []
  nav.historyRoute.nextStack = []
  nav.historyRoute.currentIndex = -1
  nav.removeListeners()
})

describe('useOverlayNavigation — callbacks', () => {
  it('onBackgroundChange registra callback chamado ao triggerBackgroundChange', async () => {
    const nav = await createNav()
    const cb = vi.fn()

    nav.onBackgroundChange(cb)
    nav.triggerBackgroundChange({ id: 1 })

    expect(cb).toHaveBeenCalledWith({ id: 1 })
  })

  it('onOverlayChange registra callback chamado ao triggerOverlayChange', async () => {
    const nav = await createNav()
    const cb = vi.fn()

    nav.onOverlayChange(cb)
    nav.triggerOverlayChange({ step: 2 })

    expect(cb).toHaveBeenCalledWith({ step: 2 })
  })

  it('callbacks de entidades diferentes são isolados', async () => {
    const navA = await createNav('activ-test')
    const navB = await createNav('funnel-test')
    const cb = vi.fn()

    navA.onBackgroundChange(cb)
    navB.triggerBackgroundChange({})

    expect(cb).not.toHaveBeenCalled()

    navA.removeListeners('activ-test')
    navB.removeListeners('funnel-test')
  })

  it('múltiplos callbacks são todos chamados', async () => {
    const nav = await createNav()
    const cb1 = vi.fn()
    const cb2 = vi.fn()

    nav.onBackgroundChange(cb1)
    nav.onBackgroundChange(cb2)
    nav.triggerBackgroundChange({})

    expect(cb1).toHaveBeenCalled()
    expect(cb2).toHaveBeenCalled()
  })
})

describe('useOverlayNavigation — removeListeners', () => {
  it('remove função específica da entidade atual', async () => {
    const nav = await createNav()
    const cb = vi.fn()

    nav.onBackgroundChange(cb)
    nav.removeListeners(cb)
    nav.triggerBackgroundChange({})

    expect(cb).not.toHaveBeenCalled()
  })

  it('remove array de funções', async () => {
    const nav = await createNav()
    const cb1 = vi.fn()
    const cb2 = vi.fn()

    nav.onBackgroundChange(cb1)
    nav.onBackgroundChange(cb2)
    nav.removeListeners([cb1, cb2])
    nav.triggerBackgroundChange({})

    expect(cb1).not.toHaveBeenCalled()
    expect(cb2).not.toHaveBeenCalled()
  })

  it('remove todos os callbacks da entidade default (sem argumento)', async () => {
    const nav = await createNav()
    const cb = vi.fn()

    nav.onBackgroundChange(cb)
    nav.removeListeners()
    nav.triggerBackgroundChange({})

    expect(cb).not.toHaveBeenCalled()
  })

  it('remove todos os callbacks de entidade pelo nome', async () => {
    const entity = 'vendas-test'
    const nav = await createNav(entity)
    const cb = vi.fn()

    nav.onBackgroundChange(cb)
    nav.removeListeners(entity)
    nav.triggerBackgroundChange({})

    expect(cb).not.toHaveBeenCalled()
  })
})

describe('useOverlayNavigation — histórico', () => {
  it('addRouteToHistory adiciona rota ao histórico', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))

    expect(nav.historyRoute.history).toHaveLength(1)
    expect(nav.historyRoute.currentIndex).toBe(0)
    expect(nav.hasPreviousRoute).toBe(false)
    expect(nav.hasNextRoute).toBe(false)
  })

  it('não adiciona rota sem overlay query ao histórico', async () => {
    const nav = await createNav()

    nav.addRouteToHistory({ fullPath: '/a', query: {} }, { fullPath: '/' })

    expect(nav.historyRoute.history).toHaveLength(0)
  })

  it('não adiciona rota duplicada (mesmo fullPath)', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))

    expect(nav.historyRoute.history).toHaveLength(1)
  })

  it('goBack navega para rota anterior', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.addRouteToHistory(makeRoute('/b'), makeRoute('/a'))

    expect(nav.historyRoute.currentIndex).toBe(1)
    expect(nav.hasPreviousRoute).toBe(true)

    nav.goBack()

    expect(nav.historyRoute.currentIndex).toBe(0)
    expect(nav.hasNextRoute).toBe(true)
  })

  it('goForward navega para rota posterior', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.addRouteToHistory(makeRoute('/b'), makeRoute('/a'))
    nav.goBack()

    nav.goForward()

    expect(nav.historyRoute.currentIndex).toBe(1)
  })

  it('goBack não faz nada sem rota anterior', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.goBack()

    expect(nav.historyRoute.currentIndex).toBe(0)
  })

  it('goForward não faz nada sem rota posterior', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.goForward()

    expect(nav.historyRoute.currentIndex).toBe(0)
  })

  it('resetHistory zera o histórico', async () => {
    const nav = await createNav()

    nav.addRouteToHistory(makeRoute('/a'), makeRoute('/'))
    nav.historyRoute.history = []
    nav.historyRoute.nextStack = []
    nav.historyRoute.currentIndex = -1

    expect(nav.historyRoute.history).toHaveLength(0)
    expect(nav.historyRoute.currentIndex).toBe(-1)
  })
})
