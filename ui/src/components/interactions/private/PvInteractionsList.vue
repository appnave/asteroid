<template>
  <div ref="root" class="pv-interactions-list">
    <qas-infinite-scroll ref="infiniteScroll" v-model:list="list" :limit-per-page="props.limitPerPage" :max-height="props.maxHeight" :params="props.params" reverse :url="props.url" @fetch-error="emit('fetch-error', $event)" @fetch-success="onFetchSuccess">
      <div class="q-pr-sm">
        <pv-interactions-item v-for="(item, index) in list" :key="item.uuid || index" :action-labels="props.actionLabels" :item="item" />
      </div>
    </qas-infinite-scroll>
  </div>
</template>

<script setup>
import PvInteractionsItem from './PvInteractionsItem.vue'
import QasInfiniteScroll from '../../infinite-scroll/QasInfiniteScroll.vue'

import { nextTick, ref } from 'vue'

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

defineExpose({ refresh })

// emits
const emit = defineEmits(['fetch-success', 'fetch-error'])

// refs
const root = ref(null)
const infiniteScroll = ref(null)
const list = ref([])

let shouldScrollToBottom = false

// functions
function refresh () {
  shouldScrollToBottom = true

  infiniteScroll.value.refresh()
}

function onFetchSuccess (payload) {
  emit('fetch-success', payload)

  if (!shouldScrollToBottom) return

  shouldScrollToBottom = false

  nextTick(scrollToBottom)
}

function scrollToBottom () {
  const scrollElement = root.value?.querySelector('.qas-infinite-scroll')

  if (!scrollElement) return

  scrollElement.scrollTop = scrollElement.scrollHeight
}
</script>
