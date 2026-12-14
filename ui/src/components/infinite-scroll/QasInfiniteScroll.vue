<template>
  <div class="qas-infinite-scroll" :style="containerStyle">
    <q-infinite-scroll
      ref="infiniteScroll"
      v-bind="attributes"
      @load="onLoad"
    >
      <slot />

      <template #loading>
        <div class="justify-center q-my-md row">
          <q-spinner-dots
            color="primary"
            size="3em"
          />
        </div>
      </template>
    </q-infinite-scroll>

    <qas-empty-result-text v-if="hasNoResults" />
  </div>
</template>

<script setup>
import QasEmptyResultText from '../empty-result-text/QasEmptyResultText.vue'

import { ref, computed, inject, nextTick, onMounted } from 'vue'

import NotifyError from '../../plugins/notify-error/NotifyError.js'
import { useOverlayNavigation } from '../../composables'

defineOptions({ name: 'QasInfiniteScroll' })

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },

  fields: {
    type: Object,
    default: () => ({})
  },

  metadata: {
    type: Object,
    default: () => ({})
  },

  limitPerPage: {
    type: Number,
    default: 12
  },

  url: {
    type: String,
    default: ''
  },

  params: {
    type: Object,
    default: () => ({})
  },

  infiniteScrollProps: {
    type: Object,
    default: () => ({})
  },

  maxHeight: {
    type: String,
    default: ''
  }
})

defineExpose({ refresh, remove, fetchList })

// emits
const emit = defineEmits(['fetch-success', 'fetch-error'])

// models
const modelList = defineModel('list', { type: Array, default: () => [] })
const modelFields = defineModel('fields', { type: Object, default: () => ({}) })
const modelMetadata = defineModel('metadata', { type: Object, default: () => ({}) })

// globals
const axios = inject('axios')

// composables
const { isOverlay } = useOverlayNavigation()

// refs
const infiniteScroll = ref(null)

const hasFetchingError = ref(false)
const isFetching = ref(false)
const hasMadeFirstFetch = ref(false)
const count = ref(0)
const offset = ref(0)

// consts
/**
 * Identifica a busca mais recente. Ao chamar o "refresh" com uma busca em andamento (ex: troca de filtro),
 * a resposta antiga é descartada para não misturar os dados anteriores na lista nova.
 */
let lastFetchId = 0

// lifecycle
onMounted(fetchFirstPage)

// computeds
const listLength = computed(() => modelList.value.length)

const attributes = computed(() => {
  /**
   * Quando o componente é utilizado dentro de um overlay, o scroll target deve ser o container do conteúdo do drawer,
   * para que o infinite scroll funcione corretamente. Caso contrário, o scroll target é a própria div do infinite
   * scroll, mas apenas se a prop maxHeight for definida, garantindo que haja um container com scroll.
   * Se maxHeight não for definido, o infinite scroll irá escutar o scroll da janela por padrão.
   */
  const scrollTarget = isOverlay
    ? '.pv-layout-overlay-drawer__content'
    : props.maxHeight ? '.qas-infinite-scroll' : undefined

  return {
    offset: 100,
    debounce: 0,
    scrollTarget,
    ...props.infiniteScrollProps
  }
})

const isEmptyList = computed(() => !listLength.value && !isFetching.value)

const hasNoResults = computed(() => isEmptyList.value && hasMadeFirstFetch.value)

const containerStyle = computed(() => ({
  ...(props.maxHeight && { maxHeight: props.maxHeight, overflow: hasNoResults.value ? 'initial' : 'auto' })
}))

async function onLoad (_, done) {
  const hasMadeFirstFetchAndHasNoData = hasMadeFirstFetch.value && !listLength.value
  const hasFetchAllData = listLength.value && listLength.value >= count.value
  const stop = hasFetchingError.value || isFetching.value || hasMadeFirstFetchAndHasNoData || hasFetchAllData

  if (stop) {
    infiniteScroll.value.stop()
  } else {
    infiniteScroll.value.resume()
    await fetchList()
  }

  done()

  /**
   * Caso a busca tenha sido descartada por um "refresh" no meio dela, a primeira página
   * da nova lista ainda não foi buscada, então busca agora.
   */
  if (!hasMadeFirstFetch.value && !hasFetchingError.value) fetchFirstPage()
}

/**
 * O QInfiniteScroll só dispara o "load" quando o fim do conteúdo está próximo da área visível. Para a primeira
 * página isso não é garantido (ex: conteúdo acima da lista ou skeleton ocupando a tela), então forçamos o "load".
 */
function fetchFirstPage () {
  nextTick(() => infiniteScroll.value?.trigger())
}

async function fetchList () {
  const fetchId = ++lastFetchId

  try {
    isFetching.value = true

    const { data } = await axios.get(props.url, {
      params: { offset: offset.value, limit: props.limitPerPage, ...props.params }
    })

    if (isOutdatedFetch(fetchId)) return

    const newList = [...modelList.value, ...(data.results || [])]

    modelList.value = newList
    offset.value = newList.length
    count.value = data.count
    modelFields.value = data.fields
    modelMetadata.value = data.metadata || {}

    /**
     * Sinalizar que houve já uma busca, para evitar que onLoad entre em looping,
     * após buscar uma vez e retornar uma lista vazia.
    */
    hasMadeFirstFetch.value = true

    emit('fetch-success', {
      list: newList,
      fields: modelFields.value,
      metadata: modelMetadata.value,
      offset: offset.value,
      count: count.value
    })
  } catch (error) {
    if (isOutdatedFetch(fetchId)) return

    NotifyError('Ops… Não conseguimos acessar as informações. Por favor, tente novamente em alguns minutos.')

    hasFetchingError.value = true

    emit('fetch-error', error)
  } finally {
    if (!isOutdatedFetch(fetchId)) isFetching.value = false
  }
}

function isOutdatedFetch (fetchId) {
  return fetchId !== lastFetchId
}

function refresh () {
  // Invalida a busca em andamento, caso exista.
  lastFetchId++

  isFetching.value = false
  count.value = 0
  offset.value = 0
  modelList.value = []

  hasMadeFirstFetch.value = false
  hasFetchingError.value = false

  nextTick(() => {
    infiniteScroll.value.reset()
    infiniteScroll.value.resume()

    fetchFirstPage()
  })
}

function remove (index) {
  modelList.value.splice(index, 1)
  count.value -= 1
  offset.value -= 1
}
</script>
