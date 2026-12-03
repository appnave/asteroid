<template>
  <div class="pv-interactions-list">
    <qas-infinite-scroll ref="infiniteScroll" v-model:list="list" v-bind="infiniteScrollProps">
      <div class="q-pr-sm">
        <pv-interactions-item v-for="item in list" :key="item.uuid" :action-labels="props.actionLabels" :item="item" />
      </div>
    </qas-infinite-scroll>
  </div>
</template>

<script setup>
import PvInteractionsItem from './PvInteractionsItem.vue'
import QasInfiniteScroll from '../../infinite-scroll/QasInfiniteScroll.vue'

import { computed, nextTick, ref, useTemplateRef } from 'vue'

defineOptions({ name: 'PvInteractionsList' })

const props = defineProps({
  actionLabels: {
    type: Object,
    default: () => ({})
  },

  limitPerPage: {
    type: Number,
    default: 12
  },

  maxHeight: {
    type: String,
    default: ''
  },

  params: {
    type: Object,
    default: () => ({})
  },

  url: {
    type: String,
    required: true
  }
})

// emits
const emit = defineEmits(['fetch-success', 'fetch-error'])

// expose
defineExpose({ refresh })

// template refs
const infiniteScrollRef = useTemplateRef('infiniteScroll')

// refs
const list = ref([])

let shouldScrollToBottom = false

// computeds
const infiniteScrollProps = computed(() => {
  return {
    limitPerPage: props.limitPerPage,
    maxHeight: props.maxHeight,
    params: props.params,
    reverse: true,
    url: props.url,

    // events
    onFetchError,
    onFetchSuccess
  }
})

// functions
function refresh () {
  shouldScrollToBottom = true

  infiniteScrollRef.value.refresh()
}

function onFetchSuccess (payload) {
  emit('fetch-success', payload)

  if (!shouldScrollToBottom) return

  shouldScrollToBottom = false

  nextTick(scrollToBottom)
}

/**
 * Se o refresh falhar, o scroll para o fim não pode ficar pendente, senão a próxima
 * carga de mensagens antigas levaria o usuário para o fim da lista.
 */
function onFetchError (error) {
  shouldScrollToBottom = false

  emit('fetch-error', error)
}

function scrollToBottom () {
  const scrollElement = infiniteScrollRef.value?.$el

  if (!scrollElement) return

  scrollElement.scrollTop = scrollElement.scrollHeight
}
</script>
