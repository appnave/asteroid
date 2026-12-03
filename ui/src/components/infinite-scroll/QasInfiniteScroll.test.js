/* eslint-disable vue/one-component-per-file, vue/require-default-prop -- stubs de teste */
import { describe, it, expect, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }),
  useRouter: () => ({ push: vi.fn(), resolve: vi.fn() }),
  onBeforeRouteLeave: vi.fn()
}))

vi.mock('../../composables', () => ({
  useOverlayNavigation: () => ({ isOverlay: false })
}))

vi.mock('../../plugins/notify-error/NotifyError.js', () => ({ default: vi.fn() }))

const { default: QasInfiniteScroll } = await import('./QasInfiniteScroll.vue')

const flushPromises = () => new Promise(resolve => setTimeout(resolve))

/*
 * Monta com o createApp do "vue" (alias da doc) em vez do @vue/test-utils, que resolve
 * outra cópia do Vue e quebra a renderização de slots.
 */
function mountComponent (axios) {
  const infiniteScroll = ref(null)
  const loadHandlers = []

  const QInfiniteScrollStub = defineComponent({
    props: { onLoad: Function },
    setup (props, { slots, expose }) {
      loadHandlers.push(props.onLoad)
      expose({ stop: vi.fn(), resume: vi.fn(), reset: vi.fn() })

      return () => h('div', slots.default?.())
    }
  })

  const app = createApp({
    render: () => h(QasInfiniteScroll, { ref: infiniteScroll, url: 'items', list: [] })
  })

  app.provide('axios', axios)
  app.component('QInfiniteScroll', QInfiniteScrollStub)
  app.component('QSpinnerDots', { render: () => null })
  app.mount(document.createElement('div'))

  return {
    vm: infiniteScroll,
    load: () => new Promise(resolve => loadHandlers.at(-1)(1, resolve))
  }
}

describe('QasInfiniteScroll', () => {
  it('fetches again after refresh when a previous fetch failed', async () => {
    const axios = {
      get: vi.fn()
        .mockRejectedValueOnce(new Error('network'))
        .mockResolvedValue({ data: { count: 1, results: [{ id: 1 }] } })
    }

    const { vm, load } = mountComponent(axios)

    await load()
    expect(axios.get).toHaveBeenCalledTimes(1)

    vm.value.refresh()
    await nextTick()

    await load()
    await flushPromises()

    expect(axios.get).toHaveBeenCalledTimes(2)
  })
})
