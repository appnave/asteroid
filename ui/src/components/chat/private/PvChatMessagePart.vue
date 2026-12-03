<template>
  <component :is="component" v-if="component" v-bind="componentProps" />
</template>

<script setup>
import { computed } from 'vue'

import PvChatTextPart from './PvChatTextPart.vue'
import PvChatToolPart from './PvChatToolPart.vue'
import { isToolPart } from '../helpers/chat-state'

defineOptions({ name: 'PvChatMessagePart' })

const props = defineProps({
  part: {
    type: Object,
    required: true
  }
})

// Ponto de extensão: novos tipos de part (tabelas, fichas) entram neste mapa.
const PART_COMPONENTS = {
  text: PvChatTextPart,
  tool: PvChatToolPart
}

const kind = computed(() => isToolPart(props.part) ? 'tool' : props.part?.type)
const component = computed(() => PART_COMPONENTS[kind.value] || null)

const componentProps = computed(() => {
  return kind.value === 'text' ? { text: props.part.text } : { part: props.part }
})
</script>
