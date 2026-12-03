<template>
  <component :is="component" v-if="component" v-bind="componentProps" />
</template>

<script setup>
import PvChatTextPart from './PvChatTextPart.vue'
import PvChatToolPart from './PvChatToolPart.vue'

import { isToolPart } from '../helpers/chat-state.js'

import { computed } from 'vue'

defineOptions({ name: 'PvChatMessagePart' })

const props = defineProps({
  part: {
    type: Object,
    required: true
  }
})

// consts
// Ponto de extensão: novos tipos de part (tabelas, fichas) entram neste mapa.
const PartComponents = {
  text: PvChatTextPart,
  tool: PvChatToolPart
}

// computeds
const kind = computed(() => {
  return isToolPart(props.part) ? 'tool' : props.part?.type
})

const component = computed(() => PartComponents[kind.value] || null)

const componentProps = computed(() => {
  return kind.value === 'text' ? { text: props.part.text } : { part: props.part }
})
</script>
