<template>
  <div class="items-center no-wrap pv-chat-tool-part row text-body2 text-grey-8" data-cy="chat-tool-part" :data-state="state">
    <q-spinner v-if="state === 'running'" class="pv-chat-tool-part__icon" size="xs" />
    <q-icon v-else class="pv-chat-tool-part__icon" :color="iconColor" :name="icon" size="xs" />

    <span>{{ label }}</span>
  </div>
</template>

<script setup>
import { getToolState } from '../helpers/chat-state.js'

import { computed } from 'vue'

defineOptions({ name: 'PvChatToolPart' })

const props = defineProps({
  part: {
    type: Object,
    required: true
  }
})

// consts
const Labels = {
  running: 'Consultando…',
  done: 'Consulta concluída',
  error: 'Não foi possível concluir a consulta'
}

// computeds
const state = computed(() => {
  return getToolState(props.part)
})

const label = computed(() => Labels[state.value])
const icon = computed(() => state.value === 'done' ? 'sym_r_check_circle' : 'sym_r_error')
const iconColor = computed(() => state.value === 'done' ? 'positive' : 'negative')
</script>

<style lang="scss">
.pv-chat-tool-part {
  gap: var(--qas-spacing-xs);

  &__icon {
    flex-shrink: 0;
  }
}
</style>
